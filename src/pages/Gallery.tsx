import React, { useEffect, useMemo, useRef } from 'react';
import galleryData from '../data/gallery.json';
import { useSeo } from '../content';

export interface GalleryItem {
  title?: string;
  sub?: string;
  desc?: string;
  img: string;
}

export interface GalleryTheme {
  bg?: string;
  surface?: string;
  border?: string;
  primaryText?: string;
  mutedText?: string;
  accent?: string;
  accentText?: string;
  displayFont?: string;
  bodyFont?: string;
}

export interface GalleryProps {
  items?: GalleryItem[];
  bulkImages?: string[];
  hudText?: string;
  theme?: GalleryTheme;
}

// Base desktop geometry (automatically scaled for tablet/mobile so 5 cards stay visible)
const VISIBLE_SLOTS = 13;
const BASE_CARD_HEIGHT = 360;
const BASE_MAX_CARD_WIDTH = 440;
const BASE_CARD_PAD = 15; // 15px frame padding on all 4 sides around the image
const BASE_CARD_GAP = 32; // Edge-to-edge gap between adjacent cards
const BASE_CARD_SPACING = 225; // Reference slot step used for scroll/snap normalization
const BASE_HYPERBOLA_A = 620;
const BASE_HYPERBOLA_B = 500;
const CURVE_STRENGTH = 1.45;
const BASE_PERSPECTIVE = 1100;

const FRICTION = 0.93;
const DRAG_SENSITIVITY = 1.15;
const WHEEL_SENSITIVITY = 0.65;

// Keyboard rotation & snap settings
const HOLD_THRESHOLD_MS = 180;
const HOLD_MAX_SPEED = 14;
const HOLD_ACCEL = 0.08;
const SNAP_EASE = 0.14;

function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeGalleryData(data: {
  items?: Array<GalleryItem | string>;
  bulkImages?: string[];
}): GalleryItem[] {
  const detailed = (data.items ?? [])
    .map((item) =>
      typeof item === 'string'
        ? { img: item, title: '', sub: '', desc: '' }
        : {
            img: item?.img ?? '',
            title: item?.title ?? '',
            sub: item?.sub ?? '',
            desc: item?.desc ?? '',
          }
    )
    .filter((item) => Boolean(item.img?.trim()));

  const bulk = (data.bulkImages ?? [])
    .filter((img): img is string => typeof img === 'string' && Boolean(img.trim()))
    .map((img) => ({ img, title: '', sub: '', desc: '' }));

  return [...detailed, ...bulk];
}

function getLayoutMetrics(stageWidth: number) {
  // Desktop (>= 1100px) uses full base size; smaller viewports scale proportionally
  // so the center card + 2 cards on each side (5 total) always remain visible.
  const targetSpacing = stageWidth / 4.15;
  const scale = Math.min(1, Math.max(0.32, targetSpacing / BASE_CARD_SPACING));

  return {
    scale,
    cardHeight: Math.round(BASE_CARD_HEIGHT * scale),
    maxCardWidth: Math.round(BASE_MAX_CARD_WIDTH * scale),
    cardPad: Math.round(BASE_CARD_PAD * Math.max(0.55, scale)),
    cardGap: Math.round(BASE_CARD_GAP * Math.max(0.55, scale)),
    cardSpacing: BASE_CARD_SPACING * scale,
    hyperbolaA: BASE_HYPERBOLA_A * scale,
    hyperbolaB: BASE_HYPERBOLA_B * scale,
    perspective: Math.round(BASE_PERSPECTIVE * Math.max(0.55, scale)),
  };
}

// Computes exact card outer dimensions from an image's natural aspect ratio + 15px padding on all sides
function getCardSize(ratio: number, m: ReturnType<typeof getLayoutMetrics>) {
  const safeRatio = Number.isFinite(ratio) && ratio > 0 ? ratio : 1;
  const maxInnerW = Math.max(60, m.maxCardWidth - m.cardPad * 2);
  const maxInnerH = Math.max(60, m.cardHeight - m.cardPad * 2);

  let innerW = maxInnerH * safeRatio;
  let innerH = maxInnerH;

  if (innerW > maxInnerW) {
    innerW = maxInnerW;
    innerH = innerW / safeRatio;
  }

  return {
    w: Math.round(innerW + m.cardPad * 2),
    h: Math.round(innerH + m.cardPad * 2),
  };
}

export default function Gallery({
  items: itemsProp,
  bulkImages: bulkImagesProp,
  hudText = galleryData.hudText,
  theme = {},
}: Partial<GalleryProps>) {
  useSeo('gallery');
  const stageRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const rawData = galleryData as {
    items?: Array<GalleryItem | string>;
    bulkImages?: string[];
  };

  const items = useMemo(
    () =>
      normalizeGalleryData({
        items: itemsProp ?? rawData.items,
        bulkImages: bulkImagesProp ?? rawData.bulkImages,
      }),
    [itemsProp, bulkImagesProp, rawData.items, rawData.bulkImages]
  );

  const colors = {
    bg: theme.bg || '#19191A',
    surface: theme.surface || '#222224',
    border: theme.border || '#2e2e30',
    primaryText: theme.primaryText || '#FFFDF0',
    mutedText: theme.mutedText || '#ABA89C',
    accent: theme.accent || '#B88020',
    accentText: theme.accentText || '#19191A',
    displayFont: theme.displayFont || 'Cinzel',
    bodyFont: theme.bodyFont || 'Marcellus',
  };

  useEffect(() => {
    const stage = stageRef.current;
    const ring = ringRef.current;
    const backdrop = backdropRef.current;
    const closeBtn = closeBtnRef.current;

    if (!stage || !ring || !backdrop || !closeBtn || items.length === 0) return;

    ring.innerHTML = '';

    let metrics = getLayoutMetrics(stage.clientWidth || window.innerWidth);
    stage.style.perspective = `${metrics.perspective}px`;
    stage.style.setProperty('--card-pad', `${metrics.cardPad}px`);
    stage.style.setProperty('--card-scale', String(metrics.scale));

    // Cache natural aspect ratios (width / height) per item index as images load
    const aspectRatios = items.map(() => 1);
    items.forEach((item, idx) => {
      const probe = new Image();
      probe.onload = () => {
        if (probe.naturalWidth > 0 && probe.naturalHeight > 0) {
          aspectRatios[idx] = probe.naturalWidth / probe.naturalHeight;
        }
      };
      probe.src = item.img;
    });

    let scrollOffset = 0;
    let velocity = 0;
    let targetOffset: number | null = null;
    let isDragging = false;
    let lastX = 0;
    let dragDistance = 0;
    let activeLightboxCard: HTMLDivElement | null = null;
    let activeClone: HTMLDivElement | null = null;
    let rafId = 0;

    // Arrow-key state
    let heldDir: -1 | 0 | 1 = 0;
    let holdTimer: ReturnType<typeof setTimeout> | null = null;
    let isHoldingKey = false;

    const clearHoldTimer = () => {
      if (holdTimer !== null) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
    };

    const snapToNearest = () => {
      const nearestSlot = Math.round(scrollOffset / metrics.cardSpacing);
      targetOffset = nearestSlot * metrics.cardSpacing;
      velocity = 0;
    };

    const resizeObserver = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width || window.innerWidth;
      const oldSpacing = metrics.cardSpacing;
      const currentSlotFloat = oldSpacing ? scrollOffset / oldSpacing : 0;

      metrics = getLayoutMetrics(width);
      scrollOffset = currentSlotFloat * metrics.cardSpacing;
      if (targetOffset !== null && oldSpacing) {
        targetOffset = (targetOffset / oldSpacing) * metrics.cardSpacing;
      }

      stage.style.perspective = `${metrics.perspective}px`;
      stage.style.setProperty('--card-pad', `${metrics.cardPad}px`);
      stage.style.setProperty('--card-scale', String(metrics.scale));
    });
    resizeObserver.observe(stage);

    // Create Pooled Card Elements
    const cardPool: { el: HTMLDivElement; currentDataIndex: number }[] = [];
    for (let i = 0; i < VISIBLE_SLOTS; i++) {
      const el = document.createElement('div');
      el.className = 'card';
      el.innerHTML = `
        <img src="" alt="" />
        <div class="card-info">
          <div class="card-title"></div>
          <div class="card-sub"></div>
        </div>
      `;
      ring.appendChild(el);
      cardPool.push({ el, currentDataIndex: -1 });
    }

    // Render Loop
    const updateGallery = () => {
      const { cardSpacing, hyperbolaA, hyperbolaB } = metrics;

      if (isHoldingKey && heldDir !== 0) {
        targetOffset = null;
        const targetSpeed = heldDir * HOLD_MAX_SPEED * Math.max(0.5, metrics.scale);
        velocity += (targetSpeed - velocity) * HOLD_ACCEL;
        scrollOffset += velocity;
      } else if (targetOffset !== null) {
        const diff = targetOffset - scrollOffset;
        if (Math.abs(diff) < 0.35) {
          scrollOffset = targetOffset;
          targetOffset = null;
          velocity = 0;
        } else {
          scrollOffset += diff * SNAP_EASE;
          velocity = 0;
        }
      } else if (!isDragging && Math.abs(velocity) > 0.001) {
        scrollOffset += velocity;
        velocity *= FRICTION;
      } else if (!isDragging) {
        velocity = 0;
      }

      const centerSlot = Math.floor(scrollOffset / cardSpacing);
      const halfSlots = Math.floor(VISIBLE_SLOTS / 2);
      const frac = scrollOffset / cardSpacing - centerSlot; // 0..1 progress between centerSlot and centerSlot + 1

      // First bind data & compute exact frame dimensions for every visible slot
      const visibleSlots: {
        slotIndex: number;
        poolItem: { el: HTMLDivElement; currentDataIndex: number };
        w: number;
        h: number;
        x: number;
      }[] = [];

      for (let i = 0; i < VISIBLE_SLOTS; i++) {
        const slotIndex = centerSlot - halfSlots + i;
        const poolItem = cardPool[mod(slotIndex, VISIBLE_SLOTS)];
        const dataIndex = mod(slotIndex, items.length);
        const item = items[dataIndex];

        if (poolItem.currentDataIndex !== dataIndex) {
          poolItem.currentDataIndex = dataIndex;
          const img = poolItem.el.querySelector('img') as HTMLImageElement;
          const titleText = item.title?.trim() || '';
          const subText = item.sub?.trim() || '';
          img.src = item.img;
          img.alt = titleText || subText || `Gallery photo ${dataIndex + 1}`;

          const infoEl = poolItem.el.querySelector('.card-info') as HTMLDivElement | null;
          const titleEl = poolItem.el.querySelector('.card-title') as HTMLDivElement | null;
          const subEl = poolItem.el.querySelector('.card-sub') as HTMLDivElement | null;

          if (titleEl) {
            titleEl.textContent = titleText;
            titleEl.style.display = titleText ? 'block' : 'none';
          }
          if (subEl) {
            subEl.textContent = subText;
            subEl.style.display = subText ? 'block' : 'none';
          }
          if (infoEl) {
            infoEl.style.display = titleText || subText ? 'block' : 'none';
          }

          poolItem.el.dataset.index = String(dataIndex);
        }

        const size = getCardSize(aspectRatios[dataIndex], metrics);
        visibleSlots.push({ slotIndex, poolItem, w: size.w, h: size.h, x: 0 });
      }

      // Accumulate edge-to-edge X positions outward from the active center slot
      const centerIdx = halfSlots;
      const nextIdx = Math.min(VISIBLE_SLOTS - 1, halfSlots + 1);
      const stepToNext =
        visibleSlots[centerIdx].w / 2 + metrics.cardGap + visibleSlots[nextIdx].w / 2;

      visibleSlots[centerIdx].x = -frac * stepToNext;

      for (let i = centerIdx + 1; i < VISIBLE_SLOTS; i++) {
        visibleSlots[i].x =
          visibleSlots[i - 1].x +
          visibleSlots[i - 1].w / 2 +
          metrics.cardGap +
          visibleSlots[i].w / 2;
      }

      for (let i = centerIdx - 1; i >= 0; i--) {
        visibleSlots[i].x =
          visibleSlots[i + 1].x -
          visibleSlots[i + 1].w / 2 -
          metrics.cardGap -
          visibleSlots[i].w / 2;
      }

      // Apply size, centering offsets, hyperbolic Z curve, angleY, and opacity
      for (let i = 0; i < VISIBLE_SLOTS; i++) {
        const { poolItem, w, h, x } = visibleSlots[i];

        poolItem.el.style.width = `${w}px`;
        poolItem.el.style.height = `${h}px`;
        poolItem.el.style.left = `${-w / 2}px`;
        poolItem.el.style.top = `${-h / 2}px`;

        const hyperbolaZ =
          (hyperbolaA * Math.sqrt(1 + Math.pow(x / hyperbolaB, 2)) - hyperbolaA) *
          CURVE_STRENGTH;

        const dzdx =
          ((hyperbolaA * x) /
            (Math.pow(hyperbolaB, 2) * Math.sqrt(1 + Math.pow(x / hyperbolaB, 2)))) *
          CURVE_STRENGTH;

        const angleY = -Math.atan(dzdx) * (180 / Math.PI) * 1.15;

        const maxDist = halfSlots * cardSpacing * 1.15;
        const normDist = Math.min(Math.abs(x) / maxDist, 1);
        const opacity = 1 - Math.pow(normDist, 2.6);

        poolItem.el.style.transform = `translate3d(${x}px, 0px, ${hyperbolaZ}px) rotateY(${angleY}deg)`;
        poolItem.el.style.opacity = opacity.toFixed(3);
        poolItem.el.style.zIndex = String(Math.round(1000 - Math.abs(x)));
      }

      rafId = requestAnimationFrame(updateGallery);
    };

    // Pointer Drag Controls
    const onPointerDown = (e: PointerEvent) => {
      if (activeClone) return;
      targetOffset = null;
      isHoldingKey = false;
      clearHoldTimer();
      isDragging = true;
      lastX = e.clientX;
      dragDistance = 0;
      velocity = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      dragDistance += Math.abs(dx);

      scrollOffset -= dx * DRAG_SENSITIVITY;
      velocity = -dx * DRAG_SENSITIVITY;
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    // Scroll Wheel Controls
    const onWheel = (e: WheelEvent) => {
      if (activeClone) return;
      e.preventDefault();
      e.stopPropagation();
      targetOffset = null;
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      velocity += delta * WHEEL_SENSITIVITY * 0.15;
    };

    // Click-to-Expand Smooth Full View (FLIP Animation)
    const openLightbox = (card: HTMLDivElement) => {
      if (activeClone) return;

      const dataIndex = parseInt(card.dataset.index || '0', 10);
      const item = items[dataIndex];
      if (!item) return;

      const titleText = item.title?.trim() || '';
      const subText = item.sub?.trim() || '';
      const descText = item.desc?.trim() || '';
      const hasDetails = Boolean(titleText || subText || descText);

      const rect = card.getBoundingClientRect();
      const stageRect = stage.getBoundingClientRect();
      const startOpacity = card.style.opacity || '1';

      const startClipTop = Math.max(0, stageRect.top - rect.top);
      const startClipRight = Math.max(0, rect.right - stageRect.right);
      const startClipBottom = Math.max(0, rect.bottom - stageRect.bottom);
      const startClipLeft = Math.max(0, stageRect.left - rect.left);

      activeLightboxCard = card;
      card.style.visibility = 'hidden';

      const clone = document.createElement('div');
      clone.className = 'lightbox-clone';
      clone.style.left = `${rect.left}px`;
      clone.style.top = `${rect.top}px`;
      clone.style.width = `${rect.width}px`;
      clone.style.height = `${rect.height}px`;
      clone.style.opacity = startOpacity;
      clone.style.clipPath = `inset(${startClipTop}px ${startClipRight}px ${startClipBottom}px ${startClipLeft}px round 14px)`;
      clone.innerHTML = `
        <img src="${escapeHtml(item.img)}" alt="${escapeHtml(titleText || subText || `Gallery photo ${dataIndex + 1}`)}" />
        ${
          hasDetails
            ? `<div class="lightbox-details">
                ${titleText ? `<h2>${escapeHtml(titleText)}</h2>` : ''}
                ${subText ? `<div class="lightbox-sub">${escapeHtml(subText)}</div>` : ''}
                ${descText ? `<p>${escapeHtml(descText)}</p>` : ''}
              </div>`
            : ''
        }
      `;
      document.body.appendChild(clone);
      activeClone = clone;

      clone.getBoundingClientRect();

      const targetWidth = Math.min(window.innerWidth * 0.9, 920);
      const targetHeight = Math.min(window.innerHeight * 0.84, 680);
      const targetLeft = (window.innerWidth - targetWidth) / 2;
      const targetTop = (window.innerHeight - targetHeight) / 2;

      backdrop.classList.add('active');
      closeBtn.classList.add('visible');

      clone.style.left = `${targetLeft}px`;
      clone.style.top = `${targetTop}px`;
      clone.style.width = `${targetWidth}px`;
      clone.style.height = `${targetHeight}px`;
      clone.style.borderRadius = '18px';
      clone.style.opacity = '1';
      clone.style.clipPath = 'inset(0px 0px 0px 0px round 18px)';
      clone.classList.add('expanded');
    };

    const onRingClick = (e: MouseEvent) => {
      if (dragDistance > 6 || activeClone) return;

      const card = (e.target as HTMLElement).closest('.card') as HTMLDivElement | null;
      if (!card) return;
      openLightbox(card);
    };

    // Close Lightbox Smoothly Back Into the Ring
    const closeLightbox = () => {
      if (!activeClone || !activeLightboxCard) return;

      const rect = activeLightboxCard.getBoundingClientRect();
      const stageRect = stage.getBoundingClientRect();
      const targetOpacity = activeLightboxCard.style.opacity || '1';

      const clipTop = Math.max(0, stageRect.top - rect.top);
      const clipRight = Math.max(0, rect.right - stageRect.right);
      const clipBottom = Math.max(0, rect.bottom - stageRect.bottom);
      const clipLeft = Math.max(0, stageRect.left - rect.left);

      backdrop.classList.remove('active');
      closeBtn.classList.remove('visible');
      activeClone.classList.remove('expanded');

      activeClone.style.left = `${rect.left}px`;
      activeClone.style.top = `${rect.top}px`;
      activeClone.style.width = `${rect.width}px`;
      activeClone.style.height = `${rect.height}px`;
      activeClone.style.borderRadius = '14px';
      activeClone.style.opacity = targetOpacity;
      activeClone.style.clipPath = `inset(${clipTop}px ${clipRight}px ${clipBottom}px ${clipLeft}px round 14px)`;

      const cloneToRemove = activeClone;
      const cardToRestore = activeLightboxCard;
      activeClone = null;
      activeLightboxCard = null;

      setTimeout(() => {
        cardToRestore.style.visibility = 'visible';
        cloneToRemove.remove();
      }, 500);
    };

    // Keyboard Controls
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        closeLightbox();
        return;
      }

      if (isTyping) return;

      if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        if (e.repeat) return;

        if (activeClone) {
          closeLightbox();
        } else {
          const centerSlot = Math.round(scrollOffset / metrics.cardSpacing);
          const centerPoolItem = cardPool[mod(centerSlot, VISIBLE_SLOTS)];
          if (centerPoolItem?.el) {
            openLightbox(centerPoolItem.el);
          }
        }
        return;
      }

      if (activeClone) return;

      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        if (e.repeat) return;

        heldDir = e.key === 'ArrowRight' ? 1 : -1;
        isHoldingKey = false;
        clearHoldTimer();

        holdTimer = setTimeout(() => {
          isHoldingKey = true;
          targetOffset = null;
        }, HOLD_THRESHOLD_MS);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;

      const releasedDir = e.key === 'ArrowRight' ? 1 : -1;
      if (releasedDir !== heldDir) return;

      clearHoldTimer();

      if (isHoldingKey) {
        isHoldingKey = false;
        heldDir = 0;
        snapToNearest();
      } else {
        const baseSlot =
          targetOffset !== null
            ? Math.round(targetOffset / metrics.cardSpacing)
            : Math.round(scrollOffset / metrics.cardSpacing);
        targetOffset = (baseSlot + releasedDir) * metrics.cardSpacing;
        velocity = 0;
        heldDir = 0;
      }
    };

    const onWindowBlur = () => {
      clearHoldTimer();
      if (isHoldingKey) {
        isHoldingKey = false;
        heldDir = 0;
        snapToNearest();
      }
    };

    stage.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    stage.addEventListener('wheel', onWheel, { passive: false });
    ring.addEventListener('click', onRingClick);
    closeBtn.addEventListener('click', closeLightbox);
    backdrop.addEventListener('click', closeLightbox);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);

    rafId = requestAnimationFrame(updateGallery);

    return () => {
      cancelAnimationFrame(rafId);
      clearHoldTimer();
      resizeObserver.disconnect();
      stage.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      stage.removeEventListener('wheel', onWheel);
      ring.removeEventListener('click', onRingClick);
      closeBtn.removeEventListener('click', closeLightbox);
      backdrop.removeEventListener('click', closeLightbox);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
      if (activeClone) {
        activeClone.remove();
      }
    };
  }, [items]);

  return (
    <div
      className="gallery-wrapper"
      style={
        {
          '--color-bg': colors.bg,
          '--color-surface': colors.surface,
          '--color-border': colors.border,
          '--color-primary-text': colors.primaryText,
          '--color-muted-text': colors.mutedText,
          '--color-accent': colors.accent,
          '--color-accent-text': colors.accentText,
          '--font-display': `'${colors.displayFont}', serif`,
          '--font-body': `'${colors.bodyFont}', serif`,
        } as React.CSSProperties
      }
    >
      <style>{`
        .gallery-wrapper {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
          min-width: 0;
          user-select: none;
          background: transparent;
          border: none;
          box-shadow: none;
          outline: none;
          color: var(--color-primary-text);
          font-family: var(--font-body);
          overflow: hidden;
          width: 100%;
          height: 100%;
          position: relative;
        }

        .gallery-wrapper::before {
          content: '';
          position: absolute;
          inset: -5%;
          z-index: 0;
          pointer-events: none;
          background: radial-gradient(
            ellipse 72% 78% at 50% 50%,
            color-mix(in srgb, var(--spotlight, #F5E3B3) 10%, transparent) 0%,
            color-mix(in srgb, var(--spotlight, #F5E3B3) 3%, transparent) 52%,
            transparent 85%
          );
          filter: blur(22px);
          opacity: 0.72;
        }

        @media (prefers-reduced-motion: no-preference) {
          .gallery-wrapper::before {
            animation: gallery-glow-float 14s ease-in-out infinite alternate;
          }
        }

        @keyframes gallery-glow-float {
          0% { transform: translate3d(-3%, -2%, 0) rotate(-3deg) skewX(-4deg) scale(0.96); }
          50% { transform: translate3d(2%, 2%, 0) rotate(2deg) skewX(4deg) scale(1.04); }
          100% { transform: translate3d(-1%, 1%, 0) rotate(-1deg) skewX(-2deg) scale(1.08); }
        }

        .gallery-wrapper * {
          box-sizing: border-box;
        }

        .stage {
          --card-pad: 15px;
          --card-scale: 1;
          position: relative;
          width: 100%;
          height: 100%;
          perspective: 1100px;
          perspective-origin: 50% 50%;
          display: flex;
          z-index: 1;
          align-items: center;
          justify-content: center;
          cursor: grab;
          overflow: hidden;
          touch-action: pan-y;
          background: transparent;
          overscroll-behavior: contain;
        }

        .stage:active {
          cursor: grabbing;
        }

        .gallery-wrapper .stage::before,
        .gallery-wrapper .stage::after {
          display: none;
        }

        .ring-container {
          position: relative;
          width: 0;
          height: 0;
          transform-style: preserve-3d;
        }

        .card {
          position: absolute;
          padding: var(--card-pad, 15px);
          border-radius: calc(14px * max(0.55, var(--card-scale)));
          overflow: hidden;
          background: var(--color-surface);
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.65);
          border: 1px solid var(--color-border);
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          cursor: pointer;
          transition: border-color 0.25s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .card:hover {
          border-color: var(--color-accent);
        }

        .card img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          object-position: center;
          background: transparent;
          image-rendering: -webkit-optimize-contrast;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          pointer-events: none;
          display: block;
        }

        .card-info {
          position: absolute;
          inset: auto 0 0 0;
          padding: calc(18px * max(0.45, var(--card-scale)));
          background: linear-gradient(to top, rgba(25, 25, 26, 0.92), transparent);
          pointer-events: none;
        }

        .card-title {
          font-family: var(--font-display);
          font-size: calc(1rem * max(0.52, var(--card-scale)));
          font-weight: 600;
          letter-spacing: 0.03em;
          color: var(--color-primary-text);
          line-height: 1.2;
        }

        .card-sub {
          font-family: var(--font-body);
          font-size: calc(0.78rem * max(0.52, var(--card-scale)));
          color: var(--color-muted-text);
          margin-top: 2px;
        }

        .hud {
          position: absolute;
          bottom: 24px;
          left: 50%;
          transform: translateX(-50%);
          font-family: var(--font-body);
          font-size: 0.82rem;
          color: var(--color-muted-text);
          letter-spacing: 0.08em;
          line-height: 1.4;
          width: calc(100% - 2rem);
          max-width: 32rem;
          text-align: center;
          text-transform: uppercase;
          pointer-events: none;
          z-index: 10;
          white-space: normal;
        }

        .lightbox-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(25, 25, 26, 0);
          backdrop-filter: blur(0px);
          z-index: 100;
          pointer-events: none;
          transition: background 0.45s cubic-bezier(0.22, 1, 0.36, 1),
                      backdrop-filter 0.45s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .lightbox-backdrop.active {
          background: rgba(25, 25, 26, 0.86);
          backdrop-filter: blur(14px);
          pointer-events: auto;
        }

        .lightbox-clone {
          position: fixed;
          z-index: 101;
          border-radius: 14px;
          overflow: hidden;
          background: var(--color-bg);
          box-shadow: 0 30px 90px rgba(0, 0, 0, 0.85);
          border: 1px solid var(--color-border);
          transition: all 0.5s cubic-bezier(0.22, 1, 0.36, 1);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
        }

        .lightbox-clone img {
          width: 100%;
          height: 100%;
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
          object-position: center;
          image-rendering: -webkit-optimize-contrast;
          display: block;
        }

        .lightbox-details {
          position: absolute;
          inset: auto 0 0 0;
          padding: 28px 32px;
          background: linear-gradient(to top, rgba(25, 25, 26, 0.94) 30%, transparent);
          opacity: 0;
          transform: translateY(12px);
          transition: opacity 0.35s ease 0.2s, transform 0.35s ease 0.2s;
        }

        .lightbox-clone.expanded .lightbox-details {
          opacity: 1;
          transform: translateY(0);
        }

        .lightbox-details h2 {
          font-family: var(--font-display);
          color: var(--color-primary-text);
          font-size: 1.5rem;
          margin-bottom: 6px;
        }

        .lightbox-sub {
          font-family: var(--font-body);
          font-size: 0.9rem;
          color: var(--color-accent);
          margin-bottom: 6px;
          letter-spacing: 0.04em;
        }

        .lightbox-details p {
          font-family: var(--font-body);
          font-size: 0.95rem;
          color: var(--color-muted-text);
          max-width: 600px;
          line-height: 1.5;
        }

        .close-btn {
          position: fixed;
          top: 20px;
          right: 20px;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          border: 1px solid var(--color-border);
          background: var(--color-surface);
          color: var(--color-primary-text);
          display: grid;
          place-items: center;
          padding: 0;
          line-height: 1;
          cursor: pointer;
          z-index: 102;
          opacity: 0;
          pointer-events: none;
          transform: scale(0.85);
          transition: opacity 0.3s ease, transform 0.3s ease, border-color 0.2s ease, background 0.2s ease;
        }

        .close-btn.visible {
          opacity: 1;
          pointer-events: auto;
          transform: scale(1);
        }

        .close-btn:hover {
          background: var(--color-accent);
          color: var(--color-accent-text);
          border-color: var(--color-accent);
        }
      `}</style>

      <div className="stage" ref={stageRef}>
        <div className="ring-container" ref={ringRef} />
      </div>

      <div className="hud">{hudText}</div>

      <div className="lightbox-backdrop" ref={backdropRef} />
      <button className="close-btn" ref={closeBtnRef} aria-label="Close full view">
        <svg aria-hidden="true" viewBox="0 0 18 18" width="18" height="18">
          <path d="M4 4l10 10M14 4 4 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}