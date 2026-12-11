import { useEffect, useId, useRef, useState } from 'react';

// ============================================================================
// ROBOCAT — brian.ai's face. A sticker-style robot with cat ears, headphone
// pods and an LED visor, drawn in SVG so it can change expression.
// `mood` picks the face and hand pose, `talking` moves the mouth. It blinks,
// glances around and follows the pointer on its own.
//
// moods: idle | happy | wink | think | surprised | love | laugh | wave |
//        dizzy | annoyed | sleepy | point | shy
// ============================================================================

const LED = '#4BE8C6';

function Eye({ side, mood, blink }) {
  const x = side === 'l' ? 78 : 122;
  const y = 104;
  if (mood === 'love') {
    return <path d={`M${x} ${y + 9} l-11 -11 a6.5 6.5 0 0 1 11 -7 a6.5 6.5 0 0 1 11 7 z`} className="led" />;
  }
  if (mood === 'happy' || mood === 'laugh' || mood === 'wave' || mood === 'point' || (mood === 'wink' && side === 'r')) {
    return <path d={`M${x - 12} ${y + 5} q12 -16 24 0`} className="led-line" />;
  }
  if (mood === 'sleepy' || mood === 'shy') return <path d={`M${x - 11} ${y + 2} q11 8 22 0`} className="led-line" />;
  if (mood === 'surprised') return <circle cx={x} cy={y} r="11" className="led-line thin" fill="none" />;
  if (mood === 'dizzy') {
    return <path className="led-line thin dizzy-eye" d={`M${x} ${y} m-2 0 a2 2 0 1 1 4 0 a5 5 0 1 1 -9 0 a8 8 0 1 1 15 0`} />;
  }
  if (mood === 'annoyed') {
    // flat, half-lidded: the "unimpressed" look
    return <path className="led-line" d={`M${x - 11} ${y - 1} h22 M${x - 8} ${y + 6} q8 4 16 0`} />;
  }
  if (mood === 'think') {
    return <rect x={x - 10} y={y - 6} width="20" height={side === 'l' ? 14 : 8} rx="4" className="led" />;
  }
  return (
    <rect
      x={x - 9}
      y={y - 12}
      width="18"
      height="24"
      rx="8"
      className="led eye-open"
      style={{ transform: blink ? 'scaleY(0.12)' : 'none' }}
    />
  );
}

function Mouth({ mood, talking }) {
  if (talking) return <rect x="88" y="124" width="24" height="10" rx="5" className="led mouth-talk" />;
  if (mood === 'surprised') return <circle cx="100" cy="130" r="5" className="led" />;
  if (mood === 'dizzy') return <path d="M88 130 q4 -6 8 0 t8 0 t8 0" className="led-line thin" />;
  if (mood === 'annoyed') return <path d="M90 130 q10 -4 20 0" className="led-line" />;
  if (mood === 'sleepy') return <circle cx="100" cy="130" r="3.5" className="led" />;
  if (mood === 'think') return <path d="M91 130 q5 -4 10 0 t10 0" className="led-line thin" />;
  if (mood === 'shy') return <path d="M92 128 q8 6 16 0" className="led-line thin" />;
  if (mood === 'laugh') return <path d="M86 122 h28 q-2 15 -14 15 q-12 0 -14 -15 z" className="led" />;
  if (mood === 'idle') return <path d="M89 126 q11 9 22 0" className="led-line" />;
  return <path d="M86 123 h28 q-3 12 -14 12 q-11 0 -14 -12 z" className="led" />;
}

// A mitten hand with three finger creases. Drawn pointing up; poses rotate it.
const Hand = ({ fill, stroke }) => (
  <g>
    <path
      d="M-15 18 C -17 4, -16 -10, -10 -16 C -6 -20, 6 -20, 10 -16 C 16 -10, 17 4, 15 18 Z"
      fill={fill}
      stroke={stroke}
      strokeWidth="4"
      strokeLinejoin="round"
    />
    <path d="M-5 -16 v10 M3 -17 v10" stroke={stroke} strokeWidth="3" strokeLinecap="round" opacity="0.55" />
  </g>
);

// Index finger out, for pointing at things on the page.
const PointHand = ({ fill, stroke }) => (
  <g>
    <rect x="-6" y="-38" width="12" height="30" rx="6" fill={fill} stroke={stroke} strokeWidth="4" />
    <path
      d="M-15 18 C -17 2, -15 -10, -8 -12 L 10 -12 C 16 -10, 17 4, 15 18 Z"
      fill={fill}
      stroke={stroke}
      strokeWidth="4"
      strokeLinejoin="round"
    />
  </g>
);

export default function RoboCat({ mood = 'idle', talking = false, size = 120, follow = true, className = '' }) {
  const uid = useId().replace(/:/g, '');
  const ref = useRef(null);
  const [blink, setBlink] = useState(false);
  const [glance, setGlance] = useState({ x: 0, y: 0 });

  // Blink every few seconds, sometimes twice.
  useEffect(() => {
    let t;
    const timers = [];
    const loop = () => {
      t = setTimeout(() => {
        setBlink(true);
        timers.push(setTimeout(() => setBlink(false), 130));
        if (Math.random() < 0.3) {
          timers.push(setTimeout(() => setBlink(true), 260));
          timers.push(setTimeout(() => setBlink(false), 380));
        }
        loop();
      }, 2200 + Math.random() * 2600);
    };
    loop();
    return () => {
      clearTimeout(t);
      timers.forEach(clearTimeout);
    };
  }, []);

  // Eyes follow the pointer; with no pointer they glance around by themselves.
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    let last = 0;
    const onMove = (e) => {
      if (!follow || !ref.current) return;
      last = Date.now();
      const r = ref.current.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const d = Math.max(1, Math.hypot(dx, dy));
      const k = Math.min(1, d / 260);
      setGlance({ x: (dx / d) * 7 * k, y: (dy / d) * 5 * k });
    };
    const idle = setInterval(() => {
      if (Date.now() - last < 2500) return;
      const spots = [[0, 0], [-6, -2], [6, -3], [5, 3], [-5, 3], [0, -4]];
      const [x, y] = spots[Math.floor(Math.random() * spots.length)];
      setGlance({ x, y });
    }, 1800);
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      clearInterval(idle);
    };
  }, [follow]);

  const face = mood === 'wave' || mood === 'point' ? 'happy' : mood;
  const stroke = '#3B3A52';
  const shell = `url(#${uid}-shell)`;
  const hand = `url(#${uid}-hand)`;

  return (
    <svg
      ref={ref}
      className={`robocat rc-${mood} ${talking ? 'is-talking' : ''} ${className}`}
      width={size}
      height={size}
      viewBox="0 0 200 200"
      aria-hidden="true"
      style={{ '--led': LED }}
    >
      <defs>
        <linearGradient id={`${uid}-shell`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F3EEF7" />
          <stop offset="0.55" stopColor="#DCD5E4" />
          <stop offset="1" stopColor="#B4AAC6" />
        </linearGradient>
        <linearGradient id={`${uid}-hand`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#D9D2E2" />
          <stop offset="1" stopColor="#9F95B3" />
        </linearGradient>
        <linearGradient id={`${uid}-pod`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5BF0D0" />
          <stop offset="1" stopColor="#21B596" />
        </linearGradient>
        <radialGradient id={`${uid}-visor`} cx="35%" cy="25%" r="90%">
          <stop offset="0" stopColor="#33424C" />
          <stop offset="0.6" stopColor="#1C2730" />
          <stop offset="1" stopColor="#10171D" />
        </radialGradient>
        {/* LED scanlines: the face is drawn through horizontal stripes. */}
        <pattern id={`${uid}-scan`} width="4" height="3" patternUnits="userSpaceOnUse">
          <rect width="4" height="2.2" fill="#fff" />
        </pattern>
        <mask id={`${uid}-leds`}>
          <rect x="0" y="0" width="200" height="200" fill={`url(#${uid}-scan)`} />
        </mask>
        <filter id={`${uid}-glow`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <ellipse className="rc-shadow" cx="100" cy="192" rx="52" ry="6" />

      <g className="rc-body">
        <g className="rc-head">
          {/* ears */}
          <g className="rc-ear rc-ear-l">
            <path d="M44 78 C 38 44, 44 18, 60 14 C 72 12, 88 30, 98 46 Z" fill={shell} stroke={stroke} strokeWidth="4.5" strokeLinejoin="round" />
            <path d="M56 62 C 54 42, 58 30, 64 28 C 70 27, 78 36, 84 44 Z" fill={`url(#${uid}-pod)`} stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
          </g>
          <g className="rc-ear rc-ear-r">
            <path d="M156 78 C 162 44, 156 18, 140 14 C 128 12, 112 30, 102 46 Z" fill={shell} stroke={stroke} strokeWidth="4.5" strokeLinejoin="round" />
            <path d="M144 62 C 146 42, 142 30, 136 28 C 130 27, 122 36, 116 44 Z" fill={`url(#${uid}-pod)`} stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
          </g>

          {/* headphone pods */}
          <rect x="16" y="92" width="24" height="46" rx="11" fill={`url(#${uid}-pod)`} stroke={stroke} strokeWidth="4.5" />
          <rect x="160" y="92" width="24" height="46" rx="11" fill={`url(#${uid}-pod)`} stroke={stroke} strokeWidth="4.5" />

          {/* helmet */}
          <rect x="30" y="38" width="140" height="132" rx="58" fill={shell} stroke={stroke} strokeWidth="4.5" />
          <path d="M52 62 q22 -16 56 -14" className="rc-gloss" />

          {/* visor */}
          <rect x="46" y="74" width="108" height="76" rx="30" fill={`url(#${uid}-visor)`} stroke={stroke} strokeWidth="4.5" />
          <path d="M60 86 q14 -7 34 -7" className="rc-visor-gloss" />

          <g className="rc-face" style={{ transform: `translate(${glance.x}px, ${glance.y}px)` }} filter={`url(#${uid}-glow)`}>
            <g mask={`url(#${uid}-leds)`}>
              <Eye side="l" mood={face} blink={blink} />
              <Eye side="r" mood={face} blink={blink} />
              <Mouth mood={face} talking={talking} />
              {(mood === 'happy' || mood === 'love' || mood === 'laugh' || mood === 'shy') && (
                <>
                  <rect x="60" y="116" width="12" height="5" rx="2.5" className="blush" />
                  <rect x="128" y="116" width="12" height="5" rx="2.5" className="blush" />
                </>
              )}
            </g>
          </g>

          {mood === 'think' && (
            <g className="rc-think">
              <circle cx="164" cy="40" r="4" />
              <circle cx="176" cy="26" r="5.5" />
              <circle cx="190" cy="10" r="7" />
            </g>
          )}
          {mood === 'sleepy' && (
            <g className="rc-zzz">
              <text x="160" y="44">z</text>
              <text x="174" y="26">z</text>
            </g>
          )}
        </g>

        {/* hands, posed by mood (see .rc-* rules in wave.css) */}
        <g className="rc-hand rc-hand-l">
          <Hand fill={hand} stroke={stroke} />
        </g>
        <g className="rc-hand rc-hand-r">{mood === 'point' ? <PointHand fill={hand} stroke={stroke} /> : <Hand fill={hand} stroke={stroke} />}</g>
      </g>
    </svg>
  );
}

// A still, tiny version for message avatars (no timers, no listeners).
export function MiniCat({ size = 32 }) {
  return (
    <svg className="minicat" width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M8 16 C 6 8, 9 3, 13 3 C 16 3, 19 7, 21 10 Z M32 16 C 34 8, 31 3, 27 3 C 24 3, 21 7, 19 10 Z" fill="#DCD5E4" stroke="#3B3A52" strokeWidth="1.6" strokeLinejoin="round" />
      <rect x="2.5" y="18" width="5" height="10" rx="2.5" fill="#3FD8B6" stroke="#3B3A52" strokeWidth="1.4" />
      <rect x="32.5" y="18" width="5" height="10" rx="2.5" fill="#3FD8B6" stroke="#3B3A52" strokeWidth="1.4" />
      <rect x="5.5" y="8" width="29" height="29" rx="13" fill="#E8E2EE" stroke="#3B3A52" strokeWidth="1.6" />
      <rect x="9" y="15" width="22" height="16" rx="7" fill="#1C2730" />
      <rect x="13.5" y="18.5" width="4" height="5" rx="2" fill={LED} />
      <rect x="22.5" y="18.5" width="4" height="5" rx="2" fill={LED} />
      <path d="M17 26 q3 2.4 6 0" stroke={LED} strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}
