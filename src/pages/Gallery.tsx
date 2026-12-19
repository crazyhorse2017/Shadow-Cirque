import React, { useEffect, useRef } from 'react';
import galleryData from '../data/gallery.json';

export interface GalleryItem {
  title: string;
  sub: string;
  desc: string;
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
  items: GalleryItem[];
  hudText?: string;
  theme?: GalleryTheme;
}

// 2. Hyperbolic Curve & Virtualization Settings (exact values from your code)
const VISIBLE_SLOTS = 13;
const CARD_SPACING = 310;
const HYPERBOLA_A = 260;
const HYPERBOLA_B = 950;
const CURVE_STRENGTH = 0.75;
const FRICTION = 0.93;
const DRAG_SENSITIVITY = 1.15;
const WHEEL_SENSITIVITY = 0.65;

function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}

export default function Gallery({
  items = galleryData.items,
  hudText = galleryData.hudText,
  theme = {},
}: Partial<GalleryProps>) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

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

    // Clear any previously mounted pool nodes on hot-reload / prop change
    ring.innerHTML = '';

    let scrollOffset = 0;
    let velocity = 0;
    let isDragging = false;
    let lastX = 0;
    let dragDistance = 0;
    let activeLightboxCard: HTMLDivElement | null = null;
    let activeClone: HTMLDivElement | null = null;
    let rafId = 0;

    // 3. Create Pooled Card Elements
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

    // 4. Render Loop
    const updateGallery = () => {
      if (!isDragging && Math.abs(velocity) > 0.001) {
        scrollOffset += velocity;
        velocity *= FRICTION;
      } else if (!isDragging) {
        velocity = 0;
      }

      const centerSlot = Math.floor(scrollOffset / CARD_SPACING);
      const halfSlots = Math.floor(VISIBLE_SLOTS / 2);

      for (let i = 0; i < VISIBLE_SLOTS; i++) {
        const slotIndex = centerSlot - halfSlots + i;
        const poolItem = cardPool[mod(slotIndex, VISIBLE_SLOTS)];
        const dataIndex = mod(slotIndex, items.length);
        const item = items[dataIndex];

        if (poolItem.currentDataIndex !== dataIndex) {
          poolItem.currentDataIndex = dataIndex;
          const img = poolItem.el.querySelector('img') as HTMLImageElement;
          img.src = item.img;
          img.alt = item.title;
          const titleEl = poolItem.el.querySelector('.card-title');
          const subEl = poolItem.el.querySelector('.card-sub');
          if (titleEl) titleEl.textContent = item.title;
          if (subEl) subEl.textContent = item.sub;
          poolItem.el.dataset.index = String(dataIndex);
        }

        const x = slotIndex * CARD_SPACING - scrollOffset;

        const hyperbolaZ =
          (HYPERBOLA_A * Math.sqrt(1 + Math.pow(x / HYPERBOLA_B, 2)) - HYPERBOLA_A) *
          CURVE_STRENGTH;

        const dzdx =
          ((HYPERBOLA_A * x) /
            (Math.pow(HYPERBOLA_B, 2) * Math.sqrt(1 + Math.pow(x / HYPERBOLA_B, 2)))) *
          CURVE_STRENGTH;

        const angleY = -Math.atan(dzdx) * (180 / Math.PI) * 1.15;

        const maxDist = halfSlots * CARD_SPACING;
        const normDist = Math.min(Math.abs(x) / maxDist, 1);
        const opacity = 1 - Math.pow(normDist, 2.6);

        poolItem.el.style.transform = `translate3d(${x}px, 0px, ${hyperbolaZ}px) rotateY(${angleY}deg)`;
        poolItem.el.style.opacity = opacity.toFixed(3);
        poolItem.el.style.zIndex = String(Math.round(1000 - Math.abs(x)));
      }

      rafId = requestAnimationFrame(updateGallery);
    };

    // 5. Pointer Drag Controls (natural cursor direction)
    const onPointerDown = (e: PointerEvent) => {
      if (activeClone) return;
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

    // 6. Scroll Wheel Controls
    const onWheel = (e: WheelEvent) => {
      if (activeClone) return;
      e.preventDefault();
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      velocity += delta * WHEEL_SENSITIVITY * 0.15;
    };

    // 7. Click-to-Expand Smooth Full View (FLIP Animation)
    const onRingClick = (e: MouseEvent) => {
      if (dragDistance > 6 || activeClone) return;

      const card = (e.target as HTMLElement).closest('.card') as HTMLDivElement | null;
      if (!card) return;

      const dataIndex = parseInt(card.dataset.index || '0', 10);
      const item = items[dataIndex];
      if (!item) return;

      const rect = card.getBoundingClientRect();
      activeLightboxCard = card;
      card.style.visibility = 'hidden';

      const clone = document.createElement('div');
      clone.className = 'lightbox-clone';
      clone.style.left = `${rect.left}px`;
      clone.style.top = `${rect.top}px`;
      clone.style.width = `${rect.width}px`;
      clone.style.height = `${rect.height}px`;
      clone.innerHTML = `
        <img src="${item.img}" alt="${item.title}" />
        <div class="lightbox-details">
          <h2>${item.title}</h2>
          <p>${item.desc}</p>
        </div>
      `;
      document.body.appendChild(clone);
      activeClone = clone;

      // Force browser reflow before transitioning
      clone.getBoundingClientRect();

      const targetWidth = Math.min(window.innerWidth * 0.84, 920);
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
      clone.classList.add('expanded');
    };

    // 8. Close Lightbox Smoothly Back Into the Ring
    const closeLightbox = () => {
      if (!activeClone || !activeLightboxCard) return;

      const rect = activeLightboxCard.getBoundingClientRect();
      backdrop.classList.remove('active');
      closeBtn.classList.remove('visible');
      activeClone.classList.remove('expanded');

      activeClone.style.left = `${rect.left}px`;
      activeClone.style.top = `${rect.top}px`;
      activeClone.style.width = `${rect.width}px`;
      activeClone.style.height = `${rect.height}px`;
      activeClone.style.borderRadius = '14px';

      const cloneToRemove = activeClone;
      const cardToRestore = activeLightboxCard;
      activeClone = null;
      activeLightboxCard = null;

      setTimeout(() => {
        cardToRestore.style.visibility = 'visible';
        cloneToRemove.remove();
      }, 480);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
    };

    stage.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    stage.addEventListener('wheel', onWheel, { passive: false });
    ring.addEventListener('click', onRingClick);
    closeBtn.addEventListener('click', closeLightbox);
    backdrop.addEventListener('click', closeLightbox);
    window.addEventListener('keydown', onKeyDown);

    rafId = requestAnimationFrame(updateGallery);

    return () => {
      cancelAnimationFrame(rafId);
      stage.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      stage.removeEventListener('wheel', onWheel);
      ring.removeEventListener('click', onRingClick);
      closeBtn.removeEventListener('click', closeLightbox);
      backdrop.removeEventListener('click', closeLightbox);
      window.removeEventListener('keydown', onKeyDown);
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
          margin: 0 auto;
          padding: 0;
          min-width: 0;
          user-select: none;
          background: radial-gradient(ellipse at 50% 48%, color-mix(in srgb, var(--spotlight, #F5E3B3) 8%, var(--color-bg)), var(--color-bg) 72%);
          color: var(--color-primary-text);
          font-family: var(--font-body);
          overflow: hidden;
          height: clamp(26rem, 68vh, 46rem);
          width: 100%;
          position: relative;
        }

        .gallery-wrapper::before,
        .gallery-wrapper::after {
          content: '';
          position: absolute;
          inset: -35%;
          z-index: 0;
          pointer-events: none;
        }

        .gallery-wrapper::before {
          background:
            radial-gradient(ellipse 48% 24% at 50% 58%, color-mix(in srgb, var(--spotlight, #F5E3B3) 18%, transparent), transparent 72%),
            radial-gradient(ellipse 24% 46% at 40% 50%, color-mix(in srgb, var(--spotlight, #F5E3B3) 9%, transparent), transparent 76%);
          filter: blur(25px);
          opacity: 0.75;
        }

        .gallery-wrapper::after {
          background: radial-gradient(ellipse 54% 25% at 50% 50%, transparent 48%, color-mix(in srgb, var(--spotlight, #F5E3B3) 11%, transparent) 54%, transparent 63%);
          filter: blur(14px);
          opacity: 0.55;
        }

        @media (prefers-reduced-motion: no-preference) {
          .gallery-wrapper::before {
            animation: gallery-glow-float 18s ease-in-out infinite alternate;
          }

          .gallery-wrapper::after {
            animation: gallery-glow-bend 13s ease-in-out infinite alternate;
          }
        }

        @keyframes gallery-glow-float {
          0% { transform: translate3d(-3%, 1%, 0) rotate(-3deg) scale(1); }
          50% { transform: translate3d(2%, -2%, 0) rotate(2deg) scale(1.05); }
          100% { transform: translate3d(4%, 1%, 0) rotate(5deg) scale(1.1); }
        }

        @keyframes gallery-glow-bend {
          0% { transform: translate3d(2%, -1%, 0) rotate(6deg) skewX(-5deg) scale(1); }
          50% { transform: translate3d(-2%, 2%, 0) rotate(-4deg) skewX(3deg) scale(1.08); }
          100% { transform: translate3d(1%, -2%, 0) rotate(3deg) skewX(-3deg) scale(1.02); }
        }

        .gallery-wrapper * {
          box-sizing: border-box;
        }

        .stage {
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
        }

        .stage:active {
          cursor: grabbing;
        }

        .ring-container {
          position: relative;
          width: 0;
          height: 0;
          transform-style: preserve-3d;
        }

        .card {
          position: absolute;
          width: 260px;
          height: 360px;
          left: -130px;
          top: -180px;
          border-radius: 14px;
          overflow: hidden;
          background: var(--color-surface);
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.65);
          border: 1px solid var(--color-border);
          will-change: transform, opacity;
          cursor: pointer;
          transition: border-color 0.25s ease;
        }

        .card:hover {
          border-color: var(--color-accent);
        }

        .card img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          pointer-events: none;
          display: block;
        }

        .card-info {
          position: absolute;
          inset: auto 0 0 0;
          padding: 18px;
          background: linear-gradient(to top, rgba(25, 25, 26, 0.92), transparent);
          pointer-events: none;
        }

        .card-title {
          font-family: var(--font-display);
          font-size: 1rem;
          font-weight: 600;
          letter-spacing: 0.03em;
          color: var(--color-primary-text);
        }

        .card-sub {
          font-family: var(--font-body);
          font-size: 0.78rem;
          color: var(--color-muted-text);
          margin-top: 3px;
        }

        .hud {
          position: absolute;
          bottom: 18px;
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
          background: var(--color-surface);
          box-shadow: 0 30px 90px rgba(0, 0, 0, 0.85);
          border: 1px solid var(--color-border);
          transition: all 0.5s cubic-bezier(0.22, 1, 0.36, 1);
          display: flex;
          flex-direction: column;
        }

        .lightbox-clone img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          flex: 1;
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

        .lightbox-details p {
          font-family: var(--font-body);
          font-size: 0.95rem;
          color: var(--color-muted-text);
          max-width: 600px;
          line-height: 1.5;
        }

        .close-btn {
          position: fixed;
          top: 28px;
          right: 32px;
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
