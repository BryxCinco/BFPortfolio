import { useEffect, useRef, useState } from 'react';
import RoboCat from './RoboCat';
import { speakLine } from './voice';

// ============================================================================
// TAPCAT — the robo-cat inside the chat. It follows the chat's mood, and when
// you tap it, it reacts like the floating buddy does: a face, a little hop, a
// speech bubble and the same voice. Tap it a lot and it gets dizzy.
// ============================================================================

const REACTIONS = [
  { mood: 'laugh', line: 'Hihi! Stop, that tickles!' },
  { mood: 'love', line: 'Aww, you like me? I like you too!' },
  { mood: 'wink', line: 'Psst! Ask me about his projects. Hehe.' },
  { mood: 'shy', line: 'Purrr… beep boop.' },
  { mood: 'surprised', line: 'Boop! You found my nose!' },
  { mood: 'happy', line: 'Hi hi hi! Again?' },
  { mood: 'wave', line: 'Hello hello! I’m still here!' },
  { mood: 'annoyed', line: 'Hoy! Ask me something na!' },
];
const DIZZY = { mood: 'dizzy', line: 'Ay ay ay, I’m so dizzy now… wheee…' };
const SHOW_MS = 2200;

export default function TapCat({ size, mood, talking, quiet = false, bubble = 'below' }) {
  const [react, setReact] = useState(null);
  const [speaking, setSpeaking] = useState(false);
  const [hop, setHop] = useState(0);
  const last = useRef(-1);
  const taps = useRef([]);
  const timer = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);

  const tap = () => {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 1600), now];
    let next;
    if (taps.current.length >= 4) {
      next = DIZZY;
      taps.current = [];
    } else {
      let k;
      do k = Math.floor(Math.random() * REACTIONS.length);
      while (k === last.current);
      last.current = k;
      next = REACTIONS[k];
    }
    setReact(next);
    setHop((h) => h + 1);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setReact(null), SHOW_MS);
    // never talk over an answer being read out
    if (!quiet) speakLine(next.line, { onStart: () => setSpeaking(true), onEnd: () => setSpeaking(false) });
  };

  return (
    <span className={`tapcat is-${bubble}`} style={{ width: size, height: size }}>
      <button type="button" className="tapcat-btn" onClick={tap} aria-label="Pet the robo-cat">
        {/* two identical hop animations, swapped on each tap so it restarts
            without remounting the cat */}
        <span className={`tapcat-body ${hop ? (hop % 2 ? 'hop-a' : 'hop-b') : ''}`}>
          <RoboCat size={size} mood={react ? react.mood : mood} talking={speaking || (!react && talking)} />
        </span>
      </button>
      {react && (
        <span key={`b${hop}`} className="tapcat-bubble" role="status">
          {react.line}
        </span>
      )}
    </span>
  );
}
