import { useEffect, useRef, useState } from 'react';
import { ArrowDown, Download, MessageCircle } from 'lucide-react';

import { Chars, Words, Scramble, Count, Reveal } from './motion';
import { ROLES, TOOLS } from './data';
import WaveSky from './WaveSky';
import photo from '../assets/hero/brian-service.webp';
import brianCV from '../assets/Brian_Paul_Francisco_CV.pdf';

// ============================================================================
// HERO — the painting (WaveSky) fills the screen. The name sits in its dark
// swirl; Brian's photo is the sun of the picture, a 3D disc that tilts under
// the pointer, with three facts orbiting it.
// ============================================================================

// the photo, framed so the face sits in the middle of the disc:
// the image is zoomed (z) and shifted so the face point (fx, fy) is centred
const PHOTO = { a: 1, fx: 0.53, fy: 0.44, z: 1.15 };
const frame = ({ a, fx, fy, z }) => {
  const w = z * 100 * (a >= 1 ? a : 1);
  const h = z * 100 * (a >= 1 ? 1 : 1 / a);
  const clamp = (v, size) => Math.min(0, Math.max(100 - size, v));
  return { width: `${w}%`, height: `${h}%`, left: `${clamp(50 - fx * w, w)}%`, top: `${clamp(50 - fy * h, h)}%` };
};

const useManilaClock = () => {
  const read = () => {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Manila', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t)?.value ?? '00';
    return { h: get('hour'), m: get('minute') };
  };
  const [t, setT] = useState(read);
  useEffect(() => {
    const id = setInterval(() => setT(read()), 15000);
    return () => clearInterval(id);
  }, []);
  return t;
};

// the sun: photo disc + halo + orbiting facts
const Sun = () => {
  const box = useRef(null);
  const disc = useRef(null);
  const clock = useManilaClock();
  const hour = Number(clock.h);
  const awake = hour >= 8 && hour < 24;

  // the disc leans toward the pointer and a glare follows it
  const lean = (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = disc.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    disc.current.style.setProperty('--rx', `${(-y * 22).toFixed(2)}deg`);
    disc.current.style.setProperty('--ry', `${(x * 22).toFixed(2)}deg`);
    disc.current.style.setProperty('--gx', `${((x + 0.5) * 100).toFixed(1)}%`);
    disc.current.style.setProperty('--gy', `${((y + 0.5) * 100).toFixed(1)}%`);
  };
  const rest = () => {
    disc.current?.style.setProperty('--rx', '0deg');
    disc.current?.style.setProperty('--ry', '0deg');
  };

  return (
    <div ref={box} className="sun" onPointerMove={lean} onPointerLeave={rest}>
      <span className="sun-halo" aria-hidden="true" />
      <span className="sun-ring" aria-hidden="true" />

      <div ref={disc} className="sun-disc">
        <div className="sun-photo">
          <img
            src={photo}
            style={frame(PHOTO)}
            alt="Photo of Brian Paul Francisco"
            className="slide on"
            draggable={false}
            decoding="sync"
            fetchpriority="high"
          />
          <span className="sun-glare" aria-hidden="true" />
        </div>
      </div>

      <div className="orbit" role="list" aria-label="Quick facts">
        <div className="moon m1" role="listitem">
          <div className="moon-in">
            <b>
              <Count to={1.25} decimals={2} />
            </b>
            <span>GWA, BSIT</span>
          </div>
        </div>
        <div className="moon m2" role="listitem">
          <div className="moon-in">
            <b>
              <Count to={7} />
            </b>
            <span>apps live</span>
          </div>
        </div>
        <div className="moon m3" role="listitem">
          <div className="moon-in">
            <b>
              {clock.h}:{clock.m}
            </b>
            <span>{awake ? 'Manila, coding' : 'Manila, asleep'}</span>
          </div>
        </div>
      </div>

    </div>
  );
};

const RoleLine = () => {
  const [role, setRole] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setRole((r) => (r + 1) % ROLES.length), 3200);
    return () => clearInterval(id);
  }, []);
  return (
    <p className="hx-role">
      <Scramble text={ROLES[role]} trigger="mount" />
    </p>
  );
};

export default function Hero({ go, onAsk }) {
  return (
    <section id="home" className="hx" aria-label="Introduction">
      <WaveSky />

      <div className="wrap hx-in">
        <Reveal className="hx-copy" rv="fade">
          <span className="hx-status">
            <span className="live-dot" aria-hidden="true" />
            Available for work in Manila
          </span>

          <h1 className="hx-name">
            <span className="row">
              <Chars text="Brian Paul" delay={0.2} />
            </span>
            <span className="row">
              <Chars text="Francisco" delay={0.4} />
            </span>
          </h1>

          <RoleLine />

          <p className="hx-lede">
            <Words
              delay={0.3}
              text="A fresh BSIT grad who builds full-stack apps with LLMs inside, and cares as much about how they feel as how they work."
            />
          </p>

          <div className="hx-actions">
            <a className="btn3d is-sun" href="#projects" onClick={go('projects')}>
              See my work <ArrowDown />
            </a>
            <a className="btn3d" href={brianCV} download="Brian_Paul_Francisco_CV.pdf">
              <Download /> Download CV
            </a>
            <button type="button" className="btn3d is-ghost" onClick={() => onAsk()}>
              <MessageCircle /> Ask brian.ai
            </button>
          </div>
        </Reveal>

        <div className="hx-visual">
          <Sun />
        </div>
      </div>

      <p className="hx-hint" aria-hidden="true">
        Poke a cloud, fling a planet, tilt the sky.
      </p>

      <div className="ribbon" aria-label="Tools I use">
        <div className="ribbon-track">
          {[...TOOLS, ...TOOLS].map((t, i) => (
            <span key={i} aria-hidden={i >= TOOLS.length}>
              {t}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
