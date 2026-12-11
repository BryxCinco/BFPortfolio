import { useEffect, useMemo, useRef, useState } from 'react';

// ============================================================================
// WAVESKY — the hero is one big cut-paper painting: thick ribbons sweeping
// across a night sky, some combed with fine lines, a dark swirl the name sits
// in, cloud clusters, confetti spray and a few planets.
// Every piece is its own layer at its own depth inside a 3D stage, so the
// whole picture tilts with the pointer (or the phone). Clouds pop when you
// poke them and grow back; planets can be grabbed and flung.
// It is decoration: hidden from screen readers, and still for people who
// ask for reduced motion.
// ============================================================================

// a brush-stroke ribbon: a wavy centre line, thick in the middle, tapered
// toward the ends, with optional combed lines running along it
function ribbon({ amp = 60, waves = 1.2, phase = 0, thick = 110, lines = 0, taper = 0.9 }) {
  const L = 1000;
  const H = 400;
  const N = 140;
  const top = [];
  const bot = [];
  const centre = [];
  for (let i = 0; i <= N; i += 1) {
    const t = i / N;
    const x = t * L;
    const y = H / 2 + amp * Math.sin(t * waves * Math.PI * 2 + phase) + amp * 0.35 * Math.sin(t * waves * 5.1 + phase * 1.7);
    const w = thick * (1 - taper + taper * Math.pow(Math.sin(Math.PI * t), 0.7));
    top.push([x, y - w / 2]);
    bot.push([x, y + w / 2]);
    centre.push([x, y, w]);
  }
  const pt = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  const body = `M${pt(top[0])} L${top.slice(1).map(pt).join(' L')} L${bot.reverse().map(pt).join(' L')} Z`;
  const combs = [];
  for (let k = 1; k <= lines; k += 1) {
    const f = k / (lines + 1);
    combs.push(`M${centre.map(([x, y, w]) => `${x.toFixed(1)} ${(y - w / 2 + w * f).toFixed(1)}`).join(' L')}`);
  }
  return { body, combs };
}

// position (% of the hero), width (% of hero width), rotation, depth (px),
// colours, and the shape recipe. `m` holds the phone layout.
const RIBBONS = [
  { id: 'a', x: -14, y: -10, w: 72, r: 10, z: -90, fill: ['#FFC23A', '#FF8A1E'], shape: { amp: 50, waves: 0.9, thick: 150 }, m: { x: -40, y: -6, w: 150, r: 14 } },
  { id: 'b', x: 40, y: -14, w: 78, r: -9, z: -80, fill: ['#7CC6F2', '#2F5BEA'], shape: { amp: 70, waves: 1.1, phase: 1, thick: 170 }, m: { x: 10, y: -8, w: 150, r: -14 } },
  { id: 'c', x: 44, y: 10, w: 64, r: -26, z: -30, fill: ['#FF5C8A', '#E8344F'], lines: 'rgba(255,240,220,0.55)', shape: { amp: 60, waves: 1.4, phase: 2, thick: 140, lines: 11 }, m: { x: 20, y: 30, w: 130, r: -30 } },
  { id: 'd', x: 38, y: 40, w: 80, r: -5, z: -50, fill: ['#FFB238', '#FF7A1A'], shape: { amp: 55, waves: 1, phase: 0.4, thick: 160 }, m: { x: -10, y: 44, w: 150, r: -8 } },
  { id: 'e', x: -20, y: 62, w: 74, r: 7, z: 0, fill: ['#2F5BEA', '#1F3FB8'], lines: 'rgba(255,255,255,0.22)', shape: { amp: 50, waves: 1.3, phase: 3, thick: 150, lines: 7 }, m: { x: -40, y: 64, w: 160, r: 9 } },
  { id: 'f', x: 46, y: 66, w: 72, r: -10, z: 20, fill: ['#FF7FA8', '#FF5C8A'], shape: { amp: 60, waves: 1.2, phase: 1.3, thick: 150 }, m: { x: 0, y: 72, w: 150, r: -10 } },
  { id: 'g', x: -12, y: 74, w: 62, r: -3, z: 40, fill: ['#9B6BF0', '#7B4FD6'], shape: { amp: 40, waves: 1.6, phase: 0.8, thick: 130 }, m: { x: -30, y: 84, w: 140, r: -4 } },
  { id: 'h', x: 24, y: 80, w: 66, r: 3, z: 55, fill: ['#FFD95A', '#FFC23A'], lines: 'rgba(255,92,138,0.45)', shape: { amp: 45, waves: 1.1, phase: 2.2, thick: 140, lines: 5 }, m: { x: -10, y: 90, w: 150, r: 3 } },
  { id: 'i', x: 6, y: 66, w: 46, r: -8, z: 30, fill: ['#FFF0DA', '#FFD7B0'], lines: 'rgba(255,138,30,0.35)', shape: { amp: 35, waves: 1.3, phase: 0.5, thick: 120, lines: 4 }, m: { x: -20, y: 80, w: 120, r: -6 } },
  { id: 'j', x: 70, y: 34, w: 42, r: 34, z: 10, fill: ['#E8344F', '#B81E3A'], lines: 'rgba(255,214,170,0.5)', shape: { amp: 40, waves: 1.6, phase: 1.1, thick: 120, lines: 9 }, m: { x: 40, y: 56, w: 90, r: 30 } },
  { id: 'k', x: 58, y: 84, w: 54, r: 6, z: 65, fill: ['#7CC6F2', '#4E9BE6'], lines: 'rgba(255,255,255,0.35)', shape: { amp: 40, waves: 1.4, phase: 2.8, thick: 130, lines: 6 }, m: { x: 20, y: 86, w: 120, r: 6 } },
];

// the back layer: rows of waves stacked edge to edge so no sky shows through.
// Their colours are CSS variables (--bk0 … --bk4), so day and night differ.
const BACK = Array.from({ length: 11 }, (_, i) => {
  const y = -14 + i * 11;
  const c = i % 5;
  return {
    id: `bk${i}`,
    x: i % 2 ? -18 : -8,
    y,
    w: 132,
    r: [-6, 5, -3, 7, -5, 4, -7, 3, -4, 6, -2][i],
    z: -160 + i * 4,
    fill: [`var(--bk${c}a)`, `var(--bk${c}b)`],
    lines: i % 2 ? 'var(--bk-line)' : undefined,
    shape: { amp: 46 + (i % 3) * 10, waves: 1.6 + (i % 4) * 0.35, phase: i * 1.3, thick: 210, lines: i % 2 ? 8 : 0, taper: 0.15 },
    m: { x: -60, y: -6 + i * 10, w: 240, r: [-6, 5, -3, 7, -5, 4, -7, 3, -4, 6, -2][i] },
  };
});

const CLOUDS = [
  { x: 46, y: 1, s: 1, z: -10 },
  { x: 84, y: 26, s: 0.85, z: 30 },
  { x: 58, y: 70, s: 1.2, z: 60 },
  { x: -3, y: 72, s: 1.15, z: 70 },
  { x: 86, y: 78, s: 1, z: 80 },
  { x: 12, y: 2, s: 0.6, z: 20 },
  { x: 93, y: 52, s: 0.7, z: 50 },
  { x: 34, y: 86, s: 0.8, z: 90 },
];

const PLANETS = [
  { id: 'p1', x: 0.43, y: 0.17, mx: 0.86, my: 0.08, r: 24, cls: 'pl-orange' },
  { id: 'p2', x: 0.95, y: 0.5, mx: 0.08, my: 0.56, r: 20, cls: 'pl-coral' },
  { id: 'p3', x: 0.3, y: 0.07, mx: 0.62, my: 0.04, r: 12, cls: 'pl-sky' },
  { id: 'p4', x: 0.6, y: 0.92, mx: 0.9, my: 0.62, r: 16, cls: 'pl-grape' },
];

// one puffy cloud silhouette, drawn three times in different tints for depth
const PUFF = 'M30 120 a34 34 0 0 1 14-64 a44 44 0 0 1 80-16 a38 38 0 0 1 66 22 a30 30 0 0 1 14 58 z';

const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function Ribbon({ rb }) {
  const { body, combs } = useMemo(() => ribbon({ ...rb.shape }), [rb]);
  const gid = `rg-${rb.id}`;
  return (
    <div
      className={`ws-rb rb-${rb.id}`}
      style={{
        '--x': `${rb.x}%`,
        '--y': `${rb.y}%`,
        '--w': `${rb.w}%`,
        '--r': `${rb.r}deg`,
        '--z': `${rb.z}px`,
        '--mx': `${rb.m.x}%`,
        '--my': `${rb.m.y}%`,
        '--mw': `${rb.m.w}%`,
        '--mr': `${rb.m.r}deg`,
      }}
    >
      <svg viewBox="0 0 1000 400" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" style={{ stopColor: rb.fill[0] }} />
            <stop offset="1" style={{ stopColor: rb.fill[1] }} />
          </linearGradient>
        </defs>
        <path d={body} fill={`url(#${gid})`} />
        {combs.map((d, i) => (
          <path key={i} d={d} fill="none" style={{ stroke: rb.lines }} strokeWidth="2.2" strokeLinecap="round" />
        ))}
        <path d={body} fill="none" className="ws-rb-edge" />
      </svg>
    </div>
  );
}

function Cloud({ c }) {
  const [state, setState] = useState('idle');
  const [bits, setBits] = useState([]);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const poke = (e) => {
    if (state !== 'idle') return;
    const r = e.currentTarget.getBoundingClientRect();
    const ox = e.clientX - r.left;
    const oy = e.clientY - r.top;
    setBits(
      Array.from({ length: 14 }, (_, i) => ({
        id: i,
        a: (i / 14) * Math.PI * 2 + Math.random() * 0.4,
        d: 50 + Math.random() * 70,
        s: 6 + Math.random() * 14,
        x: ox,
        y: oy,
      }))
    );
    setState('poof');
    window.dispatchEvent(new CustomEvent('bp:poof'));
    timers.current.push(setTimeout(() => setState('regrow'), 700));
    timers.current.push(
      setTimeout(() => {
        setState('idle');
        setBits([]);
      }, 4200)
    );
  };
  return (
    <div className="ws-cloud-wrap" style={{ '--x': `${c.x}%`, '--y': `${c.y}%`, '--s': c.s, '--z': `${c.z}px` }}>
      <button type="button" tabIndex={-1} aria-hidden="true" className={`ws-cloud is-${state}`} onPointerDown={poke} data-no-sound="true">
        <svg viewBox="0 0 260 150">
          <path d={PUFF} className="cl-back" transform="translate(40 -14) scale(0.82)" />
          <path d={PUFF} className="cl-mid" transform="translate(-6 6)" />
          <path d={PUFF} className="cl-front" transform="translate(70 22) scale(0.7)" />
          <path d="M52 92 a20 20 0 0 1 30 -14 M128 74 a22 22 0 0 1 34 -6" className="cl-line" />
        </svg>
      </button>
      {bits.map((b) => (
        <i
          key={b.id}
          className="ws-bit"
          style={{ left: b.x, top: b.y, width: b.s, height: b.s, '--tx': `${Math.cos(b.a) * b.d}px`, '--ty': `${Math.sin(b.a) * b.d}px` }}
        />
      ))}
    </div>
  );
}

// grab, drag and fling the planets; they bounce inside the hero
function usePlanets(box) {
  const els = useRef({});
  const state = useRef(PLANETS.map((p) => ({ ...p, px: 0, py: 0, vx: 0, vy: 0, held: false, home: true })));
  const raf = useRef(0);

  const put = (p) => {
    const node = els.current[p.id];
    if (node) node.style.transform = `translate3d(${p.px - p.r}px, ${p.py - p.r}px, 0)`;
  };

  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const layout = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const narrow = w < 1100;
      state.current.forEach((p) => {
        if (!p.home) return;
        p.px = (narrow ? p.mx : p.x) * w;
        p.py = (narrow ? p.my : p.y) * h;
        put(p);
      });
    };
    layout();
    window.addEventListener('resize', layout);
    return () => {
      window.removeEventListener('resize', layout);
      cancelAnimationFrame(raf.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [box]);

  const run = () => {
    cancelAnimationFrame(raf.current);
    const step = () => {
      const el = box.current;
      if (!el) return;
      const w = el.clientWidth;
      const h = el.clientHeight;
      let moving = false;
      state.current.forEach((p) => {
        if (p.held || p.home) return;
        p.px += p.vx;
        p.py += p.vy;
        if (p.px < p.r || p.px > w - p.r) {
          p.vx *= -0.72;
          p.px = Math.min(w - p.r, Math.max(p.r, p.px));
        }
        if (p.py < p.r || p.py > h - p.r) {
          p.vy *= -0.72;
          p.py = Math.min(h - p.r, Math.max(p.r, p.py));
        }
        p.vx *= 0.985;
        p.vy *= 0.985;
        if (Math.hypot(p.vx, p.vy) > 0.15) moving = true;
        put(p);
      });
      if (moving) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  const bind = (id) => {
    const p = state.current.find((q) => q.id === id);
    return {
      ref: (n) => {
        els.current[id] = n;
      },
      onPointerDown: (e) => {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        const r = box.current.getBoundingClientRect();
        p.held = true;
        p.home = false;
        p.vx = 0;
        p.vy = 0;
        p.ox = e.clientX - r.left - p.px;
        p.oy = e.clientY - r.top - p.py;
        p.last = { x: e.clientX, y: e.clientY, t: performance.now() };
        e.currentTarget.classList.add('is-held');
      },
      onPointerMove: (e) => {
        if (!p.held || !p.last) return;
        const r = box.current.getBoundingClientRect();
        const now = performance.now();
        const dt = Math.max(1, now - p.last.t);
        p.vx = p.vx * 0.4 + ((e.clientX - p.last.x) / dt) * 16 * 0.6;
        p.vy = p.vy * 0.4 + ((e.clientY - p.last.y) / dt) * 16 * 0.6;
        p.last = { x: e.clientX, y: e.clientY, t: now };
        p.px = Math.min(r.width - p.r, Math.max(p.r, e.clientX - r.left - p.ox));
        p.py = Math.min(r.height - p.r, Math.max(p.r, e.clientY - r.top - p.oy));
        put(p);
      },
      onPointerUp: (e) => {
        if (!p.held) return;
        p.held = false;
        e.currentTarget.classList.remove('is-held');
        if (Math.hypot(p.vx, p.vy) > 6) window.dispatchEvent(new CustomEvent('bp:planet'));
        run();
      },
    };
  };
  return bind;
}

// a seeded random, so the painting looks the same on every visit
const seeded = (seed) => {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
};

// sprays of confetti, like flicked paint
const spray = (cx, cy, n, spread, seed) => {
  const rnd = seeded(seed);
  const colours = ['#FFC23A', '#FF5C8A', '#FF8A1E', '#7CC6F2', '#FFFFFF', '#E8344F'];
  return Array.from({ length: n }, (_, i) => {
    const a = rnd() * Math.PI * 2;
    const d = Math.pow(rnd(), 0.6) * spread;
    return {
      id: `${seed}-${i}`,
      x: cx + Math.cos(a) * d,
      y: cy + Math.sin(a) * d * 0.7,
      s: 1.5 + rnd() * 5,
      c: colours[(i + seed) % colours.length],
      dash: rnd() < 0.25,
      rot: rnd() * 180,
    };
  });
};

export default function WaveSky() {
  const root = useRef(null);
  const stageRef = useRef(null);
  const bind = usePlanets(root);

  const confetti = useMemo(() => [...spray(30, 20, 40, 14, 3), ...spray(70, 52, 34, 12, 11), ...spray(14, 60, 30, 10, 19), ...spray(88, 10, 24, 9, 29)], []);
  const rings = useMemo(
    () =>
      Array.from({ length: 13 }, (_, i) => {
        const r = 26 + i * 14;
        const wob = 3 + i * 0.6;
        let d = '';
        for (let k = 0; k <= 72; k += 1) {
          const a = (k / 72) * Math.PI * 2;
          const rr = r + Math.sin(a * 5 + i) * wob;
          d += `${k ? 'L' : 'M'}${(200 + Math.cos(a) * rr).toFixed(1)} ${(200 + Math.sin(a) * rr).toFixed(1)}`;
        }
        return `${d}Z`;
      }),
    []
  );

  // Tilt the stage toward the pointer (desktop only), pause everything when the
  // hero is off screen, and drop to a still "lite" painting on phones, slow
  // devices and for reduced motion.
  useEffect(() => {
    const el = root.current;
    const stage = stageRef.current;
    const hero = el.closest('.hx') || el;
    const touchMq = window.matchMedia('(hover: none), (pointer: coarse)');
    const calmMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const slow = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
    let lite = false;
    // re-checked when the input or motion setting changes (e.g. a laptop
    // that switches to tablet mode)
    const setLite = () => {
      lite = touchMq.matches || calmMq.matches || slow;
      hero.classList.toggle('is-lite', lite);
      if (lite) stage.style.transform = '';
    };
    setLite();
    touchMq.addEventListener?.('change', setLite);
    calmMq.addEventListener?.('change', setLite);

    let onScreen = true;
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      hero.classList.toggle('is-off', !onScreen);
    });
    io.observe(hero);

    let raf = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    // write the transform straight onto the stage: no CSS variables, so the
    // hundreds of nodes inside never need their styles recalculated
    const tick = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      stage.style.transform = `rotateX(${(cy * -7).toFixed(3)}deg) rotateY(${(cx * 9).toFixed(3)}deg)`;
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) raf = requestAnimationFrame(tick);
      else raf = 0;
    };
    const onMove = (e) => {
      if (lite || !onScreen || e.pointerType !== 'mouse') return;
      tx = e.clientX / window.innerWidth - 0.5;
      ty = e.clientY / window.innerHeight - 0.5;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      io.disconnect();
      touchMq.removeEventListener?.('change', setLite);
      calmMq.removeEventListener?.('change', setLite);
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  // The painting is drawn on four flat planes at different depths. Each plane
  // is a single GPU layer, so tilting or swaying moves four pictures instead
  // of re-drawing dozens of shapes.
  return (
    <div ref={root} className="ws" aria-hidden="true">
      <div ref={stageRef} className="ws-stage">
        <div className="ws-plane pl-back">
          {BACK.map((rb) => (
            <Ribbon key={rb.id} rb={rb} />
          ))}
          {RIBBONS.slice(0, 2).map((rb) => (
            <Ribbon key={rb.id} rb={rb} />
          ))}
        </div>

        {/* the swirl the name sits in */}
        <div className="ws-plane pl-swirl">
          <div className="ws-vortex">
            <svg viewBox="0 0 400 400">
              {rings.map((d, i) => (
                <path key={i} d={d} />
              ))}
            </svg>
          </div>
        </div>

        <div className="ws-plane pl-front">
          {RIBBONS.slice(2).map((rb) => (
            <Ribbon key={rb.id} rb={rb} />
          ))}
          <div className="ws-confetti">
            {confetti.map((c) => (
              <i
                key={c.id}
                className={c.dash ? 'dash' : ''}
                style={{ left: `${c.x}%`, top: `${c.y}%`, width: c.dash ? c.s * 2.6 : c.s, height: c.s, background: c.c, transform: `rotate(${c.rot}deg)` }}
              />
            ))}
          </div>
        </div>

        <div className="ws-plane pl-top">
          {CLOUDS.map((c, i) => (
            <Cloud key={i} c={c} />
          ))}
          {PLANETS.map((p) => (
            <span key={p.id} className={`ws-planet ${p.cls}`} style={{ width: p.r * 2, height: p.r * 2 }} {...bind(p.id)}>
              <i />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
