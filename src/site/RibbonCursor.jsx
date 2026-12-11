import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

// ============================================================================
// RIBBONCURSOR — the pointer paints. A small planet sits exactly under the
// mouse (no lag, so aiming stays easy), a combed paper ribbon in the sky's
// colours trails behind it and fades, and every click flicks a little spray
// of confetti. Over things you can click, the planet grows a dashed orbit.
// Mouse and trackpad only; text fields keep the normal caret; people who ask
// for reduced motion get the planet without the ribbon or the confetti.
// Touch screens get only the confetti, on tap.
// ============================================================================

const COLOURS = ['#FFC23A', '#FF8A1E', '#FF5C8A', '#7B4FD6', '#2F5BEA', '#7CC6F2'];
const ACTIONABLE = 'a[href], button:not([disabled]), [role="button"], [role="menuitem"], [role="menuitemcheckbox"], [role="tab"], label[for], select, summary, .ws-planet, .ws-cloud';
const TEXT_ENTRY = 'input:not([type=button]):not([type=submit]):not([type=checkbox]):not([type=radio]), textarea, [contenteditable="true"]';
const LIFE = 320; // ms a ribbon point lives
const MAX_W = 16;

export default function RibbonCursor() {
  const canvas = useRef(null);
  const dot = useRef(null);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cv = canvas.current;
    const ctx = cv.getContext('2d');
    const root = document.documentElement;
    let dpr = 1;
    let raf = 0;
    const pts = [];
    const bits = [];
    let shift = 0;

    const size = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = window.innerWidth * dpr;
      cv.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();

    const draw = () => {
      raf = 0;
      const now = performance.now();
      ctx.clearRect(0, 0, cv.width, cv.height);

      // ribbon
      while (pts.length && now - pts[0].t > LIFE) pts.shift();
      if (pts.length > 2) {
        shift += 0.02;
        for (let i = 1; i < pts.length; i += 1) {
          const a = pts[i - 1];
          const b = pts[i];
          const k = i / pts.length;
          const age = 1 - (now - b.t) / LIFE;
          const w = Math.max(0.5, MAX_W * k * age);
          ctx.strokeStyle = COLOURS[Math.floor(i / 3 + shift * 6) % COLOURS.length];
          ctx.lineWidth = w;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          // combed lines along the ribbon, like the painting
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          ctx.strokeStyle = 'rgba(255,255,255,0.55)';
          ctx.lineWidth = Math.max(0.4, w * 0.08);
          for (const f of [-0.25, 0.25]) {
            ctx.beginPath();
            ctx.moveTo(a.x + nx * w * f, a.y + ny * w * f);
            ctx.lineTo(b.x + nx * w * f, b.y + ny * w * f);
            ctx.stroke();
          }
        }
      }

      // confetti
      for (let i = bits.length - 1; i >= 0; i -= 1) {
        const p = bits[i];
        p.vy += 0.22;
        p.vx *= 0.985;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.spin;
        p.life -= 1;
        if (p.life <= 0) {
          bits.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.min(1, p.life / 25);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.c;
        if (p.round) {
          ctx.beginPath();
          ctx.arc(0, 0, p.s / 2, 0, Math.PI * 2);
          ctx.fill();
        } else ctx.fillRect(-p.s, -p.s / 3, p.s * 2, (p.s * 2) / 3);
        ctx.restore();
      }

      if (pts.length > 1 || bits.length) raf = requestAnimationFrame(draw);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    const burst = (x, y, n) => {
      if (calm) return;
      for (let i = 0; i < n; i += 1) {
        const a = Math.random() * Math.PI * 2;
        const v = 2 + Math.random() * 5;
        bits.push({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 3,
          s: 3 + Math.random() * 4,
          c: COLOURS[i % COLOURS.length],
          rot: Math.random() * 6,
          spin: (Math.random() - 0.5) * 0.4,
          life: 45 + Math.random() * 25,
          round: Math.random() < 0.4,
        });
      }
      kick();
    };

    let over = null;
    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      const d = dot.current;
      d.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      d.style.opacity = '1';
      const t = e.target instanceof Element ? e.target : null;
      const typing = !!t?.closest(TEXT_ENTRY);
      const hot = !typing && !!t?.closest(ACTIONABLE);
      if (hot !== over) {
        over = hot;
        d.classList.toggle('is-hot', hot);
      }
      d.classList.toggle('is-text', typing);
      if (!calm && !typing) {
        pts.push({ x: e.clientX, y: e.clientY, t: performance.now() });
        if (pts.length > 40) pts.shift();
        kick();
      }
    };
    const onDown = (e) => {
      if (e.pointerType === 'mouse') {
        dot.current.classList.add('is-down');
        burst(e.clientX, e.clientY, 14);
      } else burst(e.clientX, e.clientY, 10);
    };
    const onUp = () => dot.current?.classList.remove('is-down');
    const onLeave = () => {
      if (dot.current) dot.current.style.opacity = '0';
    };

    if (fine) root.classList.add('cursor-on');
    window.addEventListener('resize', size);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove('cursor-on');
      window.removeEventListener('resize', size);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return createPortal(
    <div className="rc-cursor" aria-hidden="true">
      <canvas ref={canvas} className="rc-trail" />
      <div ref={dot} className="rc-dot">
        <i className="rc-orbit" />
        <i className="rc-planet" />
      </div>
    </div>,
    document.body
  );
}
