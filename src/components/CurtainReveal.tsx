import React, { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Paints one half of a richly pleated crimson velvet theatre curtain
 * onto a high-DPI canvas with organic pleat widths, deep maroon folds,
 * warm burgundy ridges, specular rim highlights, and subtle vertical grain.
 */
function renderVelvetCurtain(canvas: HTMLCanvasElement, side: 'left' | 'right') {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.floor(canvas.offsetWidth || window.innerWidth * 0.505));
  const height = Math.max(1, Math.floor(canvas.offsetHeight || window.innerHeight));

  if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
    canvas.width = width * dpr;
    canvas.height = height * dpr;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const seedOffset = side === 'left' ? 1.37 : 4.82;
  const hash = (n: number) => {
    const s = Math.sin(n * 127.1 + seedOffset * 311.7) * 43758.5453123;
    return s - Math.floor(s);
  };

  const avgPleatWidth = Math.max(36, Math.min(62, width / 12));
  const pleatCount = Math.ceil(width / avgPleatWidth);
  const pleatPositions = [0];
  let cursor = 0;

  for (let i = 0; i < pleatCount; i++) {
    cursor += avgPleatWidth * (0.76 + hash(i) * 0.48);
    pleatPositions.push(cursor);
  }

  const total = pleatPositions[pleatPositions.length - 1] || width;
  for (let i = 0; i < pleatPositions.length; i++) {
    pleatPositions[i] = (pleatPositions[i] / total) * width;
  }

  ctx.fillStyle = '#140207';
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < pleatPositions.length - 1; i++) {
    const x0 = pleatPositions[i];
    const x1 = pleatPositions[i + 1];
    const w = Math.max(1, x1 - x0);
    const ridgePos = 0.36 + hash(i + 19) * 0.28;
    const intensity = 0.72 + hash(i + 41) * 0.36;

    const grad = ctx.createLinearGradient(x0, 0, x1, 0);
    const rHi = Math.round(98 * intensity);
    const gHi = Math.round(16 * intensity);
    const bHi = Math.round(35 * intensity);
    const rMid = Math.round(58 * intensity);
    const gMid = Math.round(9 * intensity);
    const bMid = Math.round(21 * intensity);

    grad.addColorStop(0, '#090103');
    grad.addColorStop(Math.max(0.08, ridgePos - 0.22), `rgb(${rMid},${gMid},${bMid})`);
    grad.addColorStop(ridgePos, `rgb(${rHi},${gHi},${bHi})`);
    grad.addColorStop(Math.min(0.92, ridgePos + 0.24), `rgb(${rMid},${gMid},${bMid})`);
    grad.addColorStop(1, '#080103');

    ctx.fillStyle = grad;
    ctx.fillRect(x0, 0, w + 0.6, height);

    // Soft specular velvet sheen along pleat crest
    const sheenX = x0 + w * ridgePos;
    const sheenGrad = ctx.createLinearGradient(sheenX - w * 0.14, 0, sheenX + w * 0.14, 0);
    sheenGrad.addColorStop(0, 'rgba(180, 48, 72, 0)');
    sheenGrad.addColorStop(0.5, `rgba(180, 48, 72, ${(0.14 * intensity).toFixed(3)})`);
    sheenGrad.addColorStop(1, 'rgba(180, 48, 72, 0)');
    ctx.fillStyle = sheenGrad;
    ctx.fillRect(sheenX - w * 0.14, 0, w * 0.28, height);

    // Crisp rim-lit velvet crest & secondary sub-fold groove
    const rimGrad = ctx.createLinearGradient(sheenX - w * 0.045, 0, sheenX + w * 0.045, 0);
    rimGrad.addColorStop(0, 'rgba(235, 115, 130, 0)');
    rimGrad.addColorStop(0.5, `rgba(235, 115, 130, ${(0.11 * intensity).toFixed(3)})`);
    rimGrad.addColorStop(1, 'rgba(235, 115, 130, 0)');
    ctx.fillStyle = rimGrad;
    ctx.fillRect(sheenX - w * 0.045, 0, w * 0.09, height);

    const grooveX = x0 + w * Math.min(0.88, ridgePos + 0.22);
    ctx.fillStyle = `rgba(6, 0, 2, ${(0.28 * intensity).toFixed(3)})`;
    ctx.fillRect(grooveX, 0, Math.max(1.5, w * 0.07), height);
  }

  // Subtle vertical silk-velvet micro-grain across all folds
  for (let g = 0; g < width; g += 3) {
    const grain = hash(g * 1.9 + 211);
    if (grain > 0.58) {
      ctx.fillStyle = `rgba(255, 210, 218, ${((grain - 0.58) * 0.065).toFixed(3)})`;
      ctx.fillRect(g, 0, 1, height);
    } else if (grain < 0.24) {
      ctx.fillStyle = `rgba(0, 0, 0, ${((0.24 - grain) * 0.22).toFixed(3)})`;
      ctx.fillRect(g, 0, 1.2, height);
    }
  }

  // Dramatic top-to-bottom lighting falloff
  const vGrad = ctx.createLinearGradient(0, 0, 0, height);
  vGrad.addColorStop(0, 'rgba(0, 0, 0, 0.94)');
  vGrad.addColorStop(0.28, 'rgba(0, 0, 0, 0.42)');
  vGrad.addColorStop(0.75, 'rgba(0, 0, 0, 0.08)');
  vGrad.addColorStop(1, 'rgba(0, 0, 0, 0.26)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, width, height);

  // Deep seam shadow at the center meeting edge
  const seamGrad =
    side === 'left'
      ? ctx.createLinearGradient(width - 42, 0, width, 0)
      : ctx.createLinearGradient(0, 0, 42, 0);

  if (side === 'left') {
    seamGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    seamGrad.addColorStop(1, 'rgba(0, 0, 0, 0.78)');
    ctx.fillStyle = seamGrad;
    ctx.fillRect(width - 42, 0, 42, height);
  } else {
    seamGrad.addColorStop(0, 'rgba(0, 0, 0, 0.78)');
    seamGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = seamGrad;
    ctx.fillRect(0, 0, 42, height);
  }
}

interface CordProps {
  cordLength: number;
  pullY: number;
  swayDeg: number;
  isGrabbing: boolean;
  isRetracted: boolean;
  onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
}

function CordAndTassel({
  cordLength,
  pullY,
  swayDeg,
  isGrabbing,
  isRetracted,
  onPointerDown,
}: CordProps) {
  const segmentHeight = 9;
  const numSegments = Math.max(16, Math.ceil((cordLength + 120) / segmentHeight));
  const cordHeight = numSegments * segmentHeight;
  const totalHeight = cordLength + 178;

  const backStrands = Array.from({ length: 16 }, (_, i) => {
    const t = i / 15;
    const xTop = 24 + t * 42;
    const xBot = 15 + t * 60;
    const yBot = 132 + Math.sin(t * Math.PI) * 10 + Math.sin(i * 4.7) * 2.4;
    return { xTop, xBot, yBot, dark: i % 2 === 0 };
  });

  const midStrands = Array.from({ length: 18 }, (_, i) => {
    const t = i / 17;
    const xTop = 25 + t * 40;
    const xBot = 17 + t * 56;
    const yBot = 134 + Math.sin(t * Math.PI) * 11 + Math.sin(i * 6.3 + 1.1) * 2.8;
    return { xTop, xBot, yBot, t, bright: t > 0.25 && t < 0.65 };
  });

  const frontStrands = Array.from({ length: 14 }, (_, i) => {
    const t = i / 13;
    const xTop = 27 + t * 36;
    const xBot = 20 + t * 50;
    const yBot = 133 + Math.sin(t * Math.PI) * 10 + Math.sin(i * 3.9 + 2.4) * 2.2;
    return { xTop, xBot, yBot, highlight: i > 2 && i < 8 };
  });

  return (
    <div
      className={`scf-cord-wrapper${isGrabbing ? ' grabbing' : ''}${isRetracted ? ' retracted' : ''}`}
      style={{
        transform: `translate3d(0, ${pullY.toFixed(2)}px, 0) rotate(${swayDeg.toFixed(2)}deg)`,
      }}
      onPointerDown={onPointerDown}
      role="button"
      tabIndex={0}
      aria-label="Pull the velvet curtain cord"
    >
      <svg
        width={90}
        height={totalHeight}
        viewBox={`0 0 90 ${totalHeight}`}
        style={{
          display: 'block',
          overflow: 'visible',
          filter: 'drop-shadow(10px 16px 14px rgba(0,0,0,0.72))',
        }}
      >
        <defs>
          <linearGradient id="scfCordCore" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#1a0207" />
            <stop offset="35%" stopColor="#590d1e" />
            <stop offset="55%" stopColor="#751428" />
            <stop offset="85%" stopColor="#360611" />
            <stop offset="100%" stopColor="#140105" />
          </linearGradient>
          <linearGradient id="scfGoldBand" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#5c3c0c" />
            <stop offset="36%" stopColor="#f8e9be" />
            <stop offset="58%" stopColor="#c9942c" />
            <stop offset="84%" stopColor="#8d6016" />
            <stop offset="100%" stopColor="#4a2f08" />
          </linearGradient>
          <radialGradient id="scfTasselKnot" cx="38%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#b33043" />
            <stop offset="45%" stopColor="#6d1124" />
            <stop offset="100%" stopColor="#23040a" />
          </radialGradient>
          <linearGradient id="scfTasselHead" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#26040c" />
            <stop offset="30%" stopColor="#9b1f36" />
            <stop offset="48%" stopColor="#b8354c" />
            <stop offset="72%" stopColor="#560d1c" />
            <stop offset="100%" stopColor="#1d0308" />
          </linearGradient>
          <linearGradient id="scfTasselSkirt" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#1f0309" />
            <stop offset="28%" stopColor="#781427" />
            <stop offset="52%" stopColor="#9e263b" />
            <stop offset="80%" stopColor="#4b0b18" />
            <stop offset="100%" stopColor="#170206" />
          </linearGradient>
        </defs>

        <g transform="translate(0, -100)">
          <rect x={38.5} y={0} width={13} height={cordHeight} fill="url(#scfCordCore)" />
          {Array.from({ length: numSegments }, (_, i) => {
            const y = i * segmentHeight;
            const isGoldPly = i % 2 === 0;
            return (
              <React.Fragment key={i}>
                <path
                  d={`M 37.5 ${y + 3.5} Q 45 ${y + 0.5} 52.5 ${y - 3.2}`}
                  stroke="#120105"
                  strokeWidth="1.9"
                  fill="none"
                  strokeLinecap="round"
                />
                <path
                  d={`M 38 ${y + 8} Q 45 ${y + 4.5} 52 ${y + 0.8}`}
                  stroke={isGoldPly ? '#6e1024' : '#530a1a'}
                  strokeWidth="6.4"
                  fill="none"
                  strokeLinecap="round"
                />
                <path
                  d={`M 39.5 ${y + 7.2} Q 44.5 ${y + 4.8} 49.5 ${y + 2.2}`}
                  stroke={isGoldPly ? '#b32d45' : '#8d1b31'}
                  strokeWidth="2.1"
                  fill="none"
                  strokeLinecap="round"
                  opacity={0.78}
                />
                {isGoldPly && (
                  <>
                    <path
                      d={`M 38.2 ${y + 4.4} Q 45 ${y + 1.1} 51.8 ${y - 2.3}`}
                      stroke="#c9942c"
                      strokeWidth="2.2"
                      fill="none"
                      strokeLinecap="round"
                    />
                    <path
                      d={`M 40 ${y + 3.4} Q 44.5 ${y + 1.3} 48.2 ${y - 0.5}`}
                      stroke="#fff0c2"
                      strokeWidth="0.95"
                      fill="none"
                      strokeLinecap="round"
                      opacity={0.88}
                    />
                  </>
                )}
              </React.Fragment>
            );
          })}
        </g>

        <g transform={`translate(0, ${cordLength})`}>
          <ellipse cx={45} cy={14} rx={12} ry={9.5} fill="url(#scfTasselKnot)" />
          <rect x={34} y={20} width={22} height={6} rx={3} fill="url(#scfGoldBand)" />
          <line
            x1={35}
            y1={22.5}
            x2={55}
            y2={22.5}
            stroke="rgba(255,246,214,0.55)"
            strokeWidth="0.8"
          />
          <path
            d="M 33 25 C 22 38, 20 48, 22 55 L 68 55 C 70 48, 68 38, 57 25 Z"
            fill="url(#scfTasselHead)"
          />
          <path
            d="M 37 26 Q 31 41 31 54 M 45 26 L 45 55 M 53 26 Q 59 41 59 54"
            stroke="rgba(25, 3, 8, 0.35)"
            strokeWidth="1.3"
            fill="none"
          />
          <path
            d="M 40 27 Q 36 41 36 53"
            stroke="rgba(245, 227, 179, 0.22)"
            strokeWidth="1.2"
            fill="none"
          />
          <path
            d="M 24 60 C 19 88, 17 112, 15 130 Q 45 144 75 130 C 73 112, 71 88, 66 60 Z"
            fill="url(#scfTasselSkirt)"
          />
          <g>
            {backStrands.map((s, i) => (
              <path
                key={i}
                d={`M ${s.xTop.toFixed(1)} 59 Q ${((s.xTop + s.xBot) / 2).toFixed(1)} 96 ${s.xBot.toFixed(1)} ${s.yBot.toFixed(1)}`}
                stroke={s.dark ? '#2d040e' : '#3d0614'}
                strokeWidth="3.8"
                fill="none"
                strokeLinecap="round"
              />
            ))}
          </g>
          <g>
            {midStrands.map((s, i) => (
              <path
                key={i}
                d={`M ${s.xTop.toFixed(1)} 60 Q ${((s.xTop + s.xBot) / 2 + (s.t - 0.5) * 2).toFixed(1)} 98 ${s.xBot.toFixed(1)} ${s.yBot.toFixed(1)}`}
                stroke={s.bright ? '#7c162b' : '#570d1d'}
                strokeWidth="2.6"
                fill="none"
                strokeLinecap="round"
              />
            ))}
          </g>
          <g>
            {frontStrands.map((s, i) => (
              <path
                key={i}
                d={`M ${s.xTop.toFixed(1)} 60 Q ${((s.xTop + s.xBot) / 2).toFixed(1)} 98 ${s.xBot.toFixed(1)} ${s.yBot.toFixed(1)}`}
                stroke={s.highlight ? '#a82c44' : '#6c1325'}
                strokeWidth="1.25"
                fill="none"
                strokeLinecap="round"
                opacity={0.85}
              />
            ))}
          </g>
          <path
            d="M 21 54 Q 45 63 69 54 L 69 60 Q 45 69 21 60 Z"
            fill="url(#scfGoldBand)"
          />
          <path
            d="M 23 56.5 Q 45 65 67 56.5"
            stroke="rgba(255, 244, 208, 0.55)"
            strokeWidth="0.9"
            fill="none"
          />
        </g>
      </svg>
    </div>
  );
}

interface CurtainRevealProps {
  onComplete: () => void;
}

export default function CurtainReveal({ onComplete }: CurtainRevealProps) {
  const leftCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rightCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragStartYRef = useRef<number | null>(null);
  const dragMovedRef = useRef(false);
  const dragPullRef = useRef(0);
  const rafRef = useRef(0);

  const [cordLength, setCordLength] = useState(() =>
    Math.max(190, Math.round(window.innerHeight * 0.44))
  );
  const [pullY, setPullY] = useState(0);
  const [swayDeg, setSwayDeg] = useState(0);
  const [isGrabbing, setIsGrabbing] = useState(false);
  const [isCurtainOpen, setIsCurtainOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const paintCurtains = useCallback(() => {
    if (leftCanvasRef.current) renderVelvetCurtain(leftCanvasRef.current, 'left');
    if (rightCanvasRef.current) renderVelvetCurtain(rightCanvasRef.current, 'right');
  }, []);

  useEffect(() => {
    paintCurtains();
    const onResize = () => {
      setCordLength(Math.max(180, Math.round(window.innerHeight * 0.44)));
      paintCurtains();
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(rafRef.current);
    };
  }, [paintCurtains]);

  const triggerBounceAndOpen = useCallback(
    (initialPull: number) => {
      setIsAnimating(true);
      let y = initialPull;
      let vy = 0;
      let sway = 0;
      let vSway = (initialPull / 95) * 0.28;
      const start = performance.now();
      let opened = false;

      const step = (now: number) => {
        const elapsed = now - start;
        vy += -y * 0.042;
        vy *= 0.82;
        y += vy;

        vSway += -sway * 0.024;
        vSway *= 0.88;
        sway += vSway;

        setPullY(y);
        setSwayDeg(Math.max(-1.2, Math.min(1.2, sway)));

        if (!opened && elapsed > 420) {
          opened = true;
          setIsCurtainOpen(true);
          window.setTimeout(onComplete, 1600);
        }

        if (elapsed < 1800 || Math.abs(y) > 0.15 || Math.abs(sway) > 0.04) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          setPullY(0);
          setSwayDeg(0);
        }
      };

      rafRef.current = requestAnimationFrame(step);
    },
    [onComplete]
  );

  const triggerAutoPull = useCallback(() => {
    if (isAnimating || isCurtainOpen) return;
    setIsAnimating(true);
    const targetPull = 86;
    const duration = 520;
    const start = performance.now();

    const pullDown = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      setPullY(targetPull * eased);
      setSwayDeg(Math.sin(t * Math.PI) * -0.45);

      if (t < 1) {
        rafRef.current = requestAnimationFrame(pullDown);
      } else {
        triggerBounceAndOpen(targetPull);
      }
    };

    rafRef.current = requestAnimationFrame(pullDown);
  }, [isAnimating, isCurtainOpen, triggerBounceAndOpen]);

  const onCordPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isAnimating || isCurtainOpen) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragStartYRef.current = e.clientY;
    dragMovedRef.current = false;
    dragPullRef.current = 0;
    setIsGrabbing(true);
  };

  useEffect(() => {
    if (!isGrabbing) return;

    const onMove = (e: PointerEvent) => {
      if (dragStartYRef.current === null) return;
      const rawDy = Math.max(0, e.clientY - dragStartYRef.current);
      if (rawDy > 6) dragMovedRef.current = true;
      const resisted = rawDy <= 95 ? rawDy : 95 + (rawDy - 95) * 0.25;
      const clamped = Math.min(135, resisted);
      dragPullRef.current = clamped;
      setPullY(clamped);
      setSwayDeg(Math.sin(clamped * 0.025) * 0.55);
    };

    const onUp = () => {
      setIsGrabbing(false);
      dragStartYRef.current = null;
      const pulled = dragPullRef.current;
      if (!dragMovedRef.current || pulled < 18) {
        triggerAutoPull();
      } else {
        triggerBounceAndOpen(pulled);
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [isGrabbing, triggerAutoPull, triggerBounceAndOpen]);

  return (
    <div className={`scf-curtain-overlay${isCurtainOpen ? ' open' : ''}`} aria-hidden={isCurtainOpen}>
      <style>{`
        .scf-curtain-overlay {
          position: fixed;
          inset: 0;
          width: 100vw;
          height: 100vh;
          height: 100dvh;
          z-index: 9999;
          overflow: hidden;
          background: transparent;
          user-select: none;
        }
        .scf-curtain-overlay.open {
          pointer-events: none;
        }
        .scf-curtain-panel {
          position: absolute;
          top: 0;
          bottom: 0;
          width: 50.5%;
          z-index: 10;
          background: #24040c;
          will-change: transform;
          transition: transform 1.45s cubic-bezier(0.22, 1, 0.36, 1);
          overflow: hidden;
        }
        .scf-curtain-panel.left {
          left: 0;
          transform: translateX(0%);
          box-shadow: 12px 0 40px rgba(0, 0, 0, 0.85);
        }
        .scf-curtain-panel.right {
          right: 0;
          transform: translateX(0%);
          box-shadow: -12px 0 40px rgba(0, 0, 0, 0.85);
        }
        .scf-curtain-panel.left.open {
          transform: translateX(-102%);
        }
        .scf-curtain-panel.right.open {
          transform: translateX(102%);
        }
        .scf-curtain-canvas {
          display: block;
          width: 100%;
          height: 100%;
        }
        .scf-top-vignette {
          position: absolute;
          inset: 0 0 auto 0;
          height: 36%;
          background: linear-gradient(
            to bottom,
            rgba(0, 0, 0, 0.96) 0%,
            rgba(0, 0, 0, 0.55) 45%,
            transparent 100%
          );
          pointer-events: none;
          z-index: 12;
          transition: opacity 0.9s ease;
        }
        .scf-top-vignette.hidden {
          opacity: 0;
        }
        .scf-cord-wrapper {
          position: absolute;
          top: 0;
          right: clamp(2.5rem, 11vw, 9.5rem);
          z-index: 20;
          cursor: grab;
          touch-action: none;
          transform-origin: top center;
          transition: opacity 0.5s ease;
        }
        .scf-cord-wrapper.grabbing {
          cursor: grabbing;
        }
        .scf-cord-wrapper.retracted {
          opacity: 0;
          pointer-events: none;
        }
      `}</style>

      <div className={`scf-curtain-panel left${isCurtainOpen ? ' open' : ''}`}>
        <canvas ref={leftCanvasRef} className="scf-curtain-canvas" />
      </div>
      <div className={`scf-curtain-panel right${isCurtainOpen ? ' open' : ''}`}>
        <canvas ref={rightCanvasRef} className="scf-curtain-canvas" />
      </div>
      <div className={`scf-top-vignette${isCurtainOpen ? ' hidden' : ''}`} />
      <CordAndTassel
        cordLength={cordLength}
        pullY={pullY}
        swayDeg={swayDeg}
        isGrabbing={isGrabbing}
        isRetracted={isCurtainOpen}
        onPointerDown={onCordPointerDown}
      />
    </div>
  );
}
