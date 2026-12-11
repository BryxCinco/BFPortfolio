import { useEffect, useRef, useState } from 'react';
import RoboCat from './RoboCat';
import { speakLine } from './voice';

// ============================================================================
// BUDDY — the floating robo-cat. Tap it to open brian.ai; grab it to drag it
// anywhere, or fling it and it flies, bounces off the edges and lands. It
// reacts the whole time: giggles when picked up, complains when shaken, gets
// dizzy, points at each section the first time you scroll to it, dozes off
// when you leave it alone, and notices when you poke the clouds in the hero.
// ============================================================================

const LINES = {
  grab: ['Hihi! Where are you taking me?', 'Wheee! Higher, higher!', 'Hoy! Put me down… actually no, keep going!', 'Kidnapped! Help! Hehe.'],
  fast: ['Hoy! Not so fast!', 'Ay ay ay, slow down!', 'My ears are flapping!', 'Speed limit, please!'],
  dizzy: ['Everything is spinning… wheee…', 'I see three of you now. Hi, all three!', 'Ay, my head! So dizzy!'],
  bonk: ['Ouch! My helmet!', 'Bonk! Hehe.', 'Aray!', 'Oof! Who put a wall there?'],
  land: ['Ta-da! Perfect landing!', 'Again! Again! Pretty please?', 'Ten out of ten throw!', 'Ooh, nice spot. I live here now.'],
  drop: ['That was so fun! One more?', 'Hehe, best ride ever!', 'Okay, my turn to drive!'],
  pet: ['Purrr… beep boop.', 'Hehe, stop, that tickles!', 'More head pats, please!', 'Aww, you like me?'],
  wake: ['Huh? I was not sleeping! Just resting my LEDs.', 'I’m up, I’m up! Hi!', 'Five more minutes… kidding! Hi!'],
  poof: ['Hoy! You popped a cloud!', 'Poof! Do it again, do it again!', 'Bye bye, cloud! Hehe.', 'Cloud popper! I’m telling Brian.'],
  planet: ['Careful! That’s a whole planet!', 'Wheee, look at it go!', 'Fling another one! Hehe.', 'Ooh, nice orbit!'],
};

// what it says the first time each section scrolls into view
const SECTION_LINES = {
  projects: 'Ooh, Brian’s apps! Tap one, tap one!',
  about: 'This is the human who built me. Cute, right?',
  stacks: 'His toolbox! Mostly JavaScript. Hehe.',
  certificates: 'So many certificates! Show-off.',
  play: 'Games! Bet you can’t beat the typing test.',
  socials: 'Say hi to him! He’s friendly, I promise.',
  contact: 'Psst… send him a message. Go on!',
};

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const POS_KEY = 'bp-buddy-pos';
const SLEEP_MS = 25000;

const sizeFor = () => (window.innerWidth <= 640 ? 72 : 92);

export default function Buddy({ onOpen }) {
  const btn = useRef(null);
  const pos = useRef({ x: 0, y: 0 });
  const vel = useRef({ x: 0, y: 0 });
  const drag = useRef(null);
  const raf = useRef(0);
  const saidAt = useRef(0);
  const lastAct = useRef(Date.now());
  const sizeRef = useRef(92);
  const seen = useRef(new Set());
  const moved = useRef(false);
  const [size, setSize] = useState(92);
  const [mood, setMood] = useState('idle');
  const [line, setLine] = useState(null);
  const [talking, setTalking] = useState(false);
  const [held, setHeld] = useState(false);
  const [left, setLeft] = useState(false);
  const [asleep, setAsleep] = useState(false);

  const place = (x, y, tilt = 0) => {
    const el = btn.current;
    if (!el) return;
    pos.current = { x, y };
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    el.style.setProperty('--tilt', `${tilt}deg`);
    setLeft(x < 260);
  };
  const bounds = () => {
    const s = sizeRef.current;
    return { maxX: window.innerWidth - s - 8, maxY: window.innerHeight - s - 8, minX: 8, minY: 72 };
  };
  const clampPlace = (x, y, tilt) => {
    const b = bounds();
    place(Math.min(b.maxX, Math.max(b.minX, x)), Math.min(b.maxY, Math.max(b.minY, y)), tilt);
  };

  // Say something, but not more than about once a second.
  const say = (text, nextMood, { force = false, voice = true } = {}) => {
    const now = Date.now();
    if (!force && now - saidAt.current < 1100) return;
    saidAt.current = now;
    lastAct.current = now;
    setAsleep(false);
    setLine(text);
    setMood(nextMood);
    // same female voice as the chat (chat/voice.js); only when voice is on
    if (voice) speakLine(text, { onStart: () => setTalking(true), onEnd: () => setTalking(false) });
  };
  const sayRef = useRef(say);
  sayRef.current = say;

  // Start bottom right (or where it was left), and stay on screen when it resizes.
  useEffect(() => {
    sizeRef.current = sizeFor();
    setSize(sizeRef.current);
    let start;
    try {
      start = JSON.parse(sessionStorage.getItem(POS_KEY) || 'null');
      moved.current = !!start;
    } catch {
      start = null;
    }
    // until someone moves it, it stays docked in the bottom-right corner
    const dock = () => {
      const b = bounds();
      place(b.maxX - 12, b.maxY - 12);
    };
    if (start) clampPlace(start.x, start.y);
    else dock();
    const onResize = () => {
      sizeRef.current = sizeFor();
      setSize(sizeRef.current);
      if (moved.current) clampPlace(pos.current.x, pos.current.y);
      else dock();
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(raf.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Let a reaction bubble go after a moment.
  useEffect(() => {
    if (!line || held) return undefined;
    const t = setTimeout(() => {
      setLine(null);
      setMood('idle');
    }, 2600);
    return () => clearTimeout(t);
  }, [line, held]);

  // Point at each section the first time it scrolls into view.
  useEffect(() => {
    const els = Object.keys(SECTION_LINES)
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting || seen.current.has(e.target.id)) return;
          seen.current.add(e.target.id);
          sayRef.current(SECTION_LINES[e.target.id], 'point', { force: true, voice: false });
        });
      },
      { rootMargin: '-40% 0px -45% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Doze off when nobody plays with it; any input wakes it up.
  useEffect(() => {
    const touch = () => {
      lastAct.current = Date.now();
    };
    const id = setInterval(() => {
      if (Date.now() - lastAct.current > SLEEP_MS) setAsleep(true);
    }, 2000);
    window.addEventListener('pointerdown', touch, { passive: true });
    window.addEventListener('keydown', touch);
    window.addEventListener('scroll', touch, { passive: true });
    return () => {
      clearInterval(id);
      window.removeEventListener('pointerdown', touch);
      window.removeEventListener('keydown', touch);
      window.removeEventListener('scroll', touch);
    };
  }, []);

  // The hero tells it when a cloud pops or a planet gets thrown.
  useEffect(() => {
    const onPoof = () => sayRef.current(pick(LINES.poof), 'laugh', { voice: false });
    const onPlanet = () => sayRef.current(pick(LINES.planet), 'surprised', { voice: false });
    window.addEventListener('bp:poof', onPoof);
    window.addEventListener('bp:planet', onPlanet);
    return () => {
      window.removeEventListener('bp:poof', onPoof);
      window.removeEventListener('bp:planet', onPlanet);
    };
  }, []);

  const save = () => {
    moved.current = true;
    try {
      sessionStorage.setItem(POS_KEY, JSON.stringify(pos.current));
    } catch {
      /* private mode */
    }
  };

  const onDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    cancelAnimationFrame(raf.current);
    try {
      btn.current.setPointerCapture?.(e.pointerId);
    } catch {
      /* pointer already gone */
    }
    drag.current = {
      dx: e.clientX - pos.current.x,
      dy: e.clientY - pos.current.y,
      sx: e.clientX,
      sy: e.clientY,
      lx: e.clientX,
      ly: e.clientY,
      t: performance.now(),
      moved: false,
      flips: 0,
      lastDir: 0,
    };
    vel.current = { x: 0, y: 0 };
  };

  const onMove = (e) => {
    const d = drag.current;
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 7) return;
    if (!d.moved) {
      d.moved = true;
      setHeld(true);
      say(pick(LINES.grab), 'laugh', { force: true });
    }
    const now = performance.now();
    const dt = Math.max(1, now - d.t);
    const vx = (e.clientX - d.lx) / dt;
    const vy = (e.clientY - d.ly) / dt;
    vel.current = { x: vel.current.x * 0.5 + vx * 0.5, y: vel.current.y * 0.5 + vy * 0.5 };
    // Count sharp changes of direction: that is shaking.
    const dir = Math.sign(vx);
    if (dir && d.lastDir && dir !== d.lastDir && Math.abs(vx) > 0.6) d.flips += 1;
    if (dir) d.lastDir = dir;
    d.lx = e.clientX;
    d.ly = e.clientY;
    d.t = now;
    const speed = Math.hypot(vel.current.x, vel.current.y);
    if (d.flips > 5) {
      say(pick(LINES.dizzy), 'dizzy');
      d.flips = 0;
    } else if (speed > 2.2) say(pick(LINES.fast), 'annoyed');
    clampPlace(e.clientX - d.dx, e.clientY - d.dy, Math.max(-35, Math.min(35, vel.current.x * 14)));
  };

  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (!d.moved) {
      if (asleep) {
        say(pick(LINES.wake), 'surprised', { force: true, voice: false });
        return;
      }
      onOpen?.();
      return;
    }
    setHeld(false);
    // Fling: keep the speed, lose a little each frame, bounce off the edges.
    let v = { x: vel.current.x * 16, y: vel.current.y * 16 };
    const thrown = Math.hypot(v.x, v.y) > 8;
    if (!thrown) {
      say(pick(LINES.drop), 'happy', { force: true });
      clampPlace(pos.current.x, pos.current.y, 0);
      save();
      return;
    }
    let spin = 0;
    const step = () => {
      const b = bounds();
      let { x, y } = pos.current;
      x += v.x;
      y += v.y;
      let hit = false;
      if (x < b.minX || x > b.maxX) {
        v.x *= -0.62;
        x = Math.min(b.maxX, Math.max(b.minX, x));
        hit = true;
      }
      if (y < b.minY || y > b.maxY) {
        v.y *= -0.62;
        y = Math.min(b.maxY, Math.max(b.minY, y));
        hit = true;
      }
      if (hit && Math.hypot(v.x, v.y) > 6) say(pick(LINES.bonk), 'surprised', { voice: false });
      v = { x: v.x * 0.94, y: v.y * 0.94 };
      spin += v.x * 1.6;
      place(x, y, spin % 360);
      if (Math.hypot(v.x, v.y) > 0.4) raf.current = requestAnimationFrame(step);
      else {
        place(x, y, 0);
        say(pick(LINES.land), 'happy', { force: true });
        save();
      }
    };
    raf.current = requestAnimationFrame(step);
  };

  // hovering (mouse) is a head pat
  const onEnter = (e) => {
    if (e.pointerType !== 'mouse' || drag.current || line) return;
    say(pick(LINES.pet), 'shy', { voice: false });
  };

  const face = asleep && !line ? 'sleepy' : line ? mood : 'idle';

  return (
    <button
      ref={btn}
      type="button"
      className={`buddy ${held ? 'is-held' : ''} ${left ? 'is-left' : ''} ${asleep ? 'is-asleep' : ''}`}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onPointerEnter={onEnter}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen?.();
        }
      }}
      aria-label="Chat with brian.ai, Brian's assistant. Drag me around too."
      data-no-sound="true"
    >
      {line && (
        <span className="buddy-bubble" key={line} role="status">
          {line}
        </span>
      )}
      <span className="buddy-in">
        <RoboCat size={size} mood={face} talking={talking} />
      </span>
    </button>
  );
}
