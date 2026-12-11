// ============================================================================
// VOICE — one voice for brian.ai everywhere: the chat answers, the floating
// buddy and the robo-cat in the chat all speak with the same young, playful
// female English voice, so it always sounds like one character.
// ============================================================================

export const VOICE_KEY = 'bp_chat_voice';

// Female voices in order of preference: Edge's neural "Natural" voices, then
// Chrome's Google voice, then Apple's (Ava/Zoe/Allison/Samantha…), then
// Windows' Zira. Each voice is scored and the best one wins.
const FEMALE_VOICES = [
  /aria/i, /jenny/i, /ava/i, /emma/i, /michelle/i, /libby/i, /sonia/i, /natasha/i, /clara/i,
  /google us english/i, /zoe/i, /allison/i, /samantha/i, /nicky/i, /susan/i, /serena/i, /kate/i,
  /karen/i, /moira/i, /tessa/i, /martha/i, /victoria/i, /zira/i, /hazel/i, /google uk english female/i,
];
const MALE_HINTS = /(guy|davis|tony|jason|brian|andrew|christopher|eric|roger|steffan|ryan|thomas|william|david|mark|george|james|daniel|alex|fred|aaron|arthur|gordon|oliver|tom|evan|nathan|\bmale)/i;
// Apple's character voices (old, nasal, robotic or sung) — never use these
const NOVELTY = /(grandma|grandpa|flo|shelley|sandy|reed|rocko|eddy|albert|bad news|good news|bahh|bells|boing|bubbles|cellos|jester|organ|superstar|trinoids|whisper|wobble|zarvox|junior|kathy|ralph|deranged|hysterical|pipe organ)/i;

const scoreVoice = (v) => {
  const id = `${v.name} ${v.voiceURI ?? ''}`;
  if (NOVELTY.test(id) || MALE_HINTS.test(v.name)) return -1;
  let score = 1;
  const rank = FEMALE_VOICES.findIndex((re) => re.test(v.name));
  if (rank >= 0) score += (FEMALE_VOICES.length - rank) * 3;
  if (/natural|neural/i.test(id)) score += 120;
  if (/premium/i.test(id)) score += 80;
  if (/enhanced/i.test(id)) score += 50;
  if (/compact/i.test(id)) score -= 10;
  if (/en[-_]US/i.test(v.lang)) score += 6;
  else if (/en[-_](GB|AU|IE|CA)/i.test(v.lang)) score += 3;
  return score;
};

export const pickVoice = () => {
  const voices = (window.speechSynthesis?.getVoices?.() ?? []).filter((v) => /^en/i.test(v.lang));
  let best = null;
  let bestScore = 0;
  for (const v of voices) {
    const sc = scoreVoice(v);
    if (sc > bestScore) {
      best = v;
      bestScore = sc;
    }
  }
  // nothing female and clean? let the browser use its own default voice
  return best;
};

// One character everywhere: a young, playful woman. Every voice is lifted and
// sped up a little; the neural voices already sound young, so they need less.
// Short reactions (`perky`) get an extra bounce.
export const tune = (u, voice, { perky = false } = {}) => {
  const neural = voice && /natural|neural/i.test(`${voice.name} ${voice.voiceURI ?? ''}`);
  if (voice) u.voice = voice;
  u.lang = voice?.lang ?? 'en-US';
  u.rate = (neural ? 1.06 : 1.1) + (perky ? 0.06 : 0);
  u.pitch = (neural ? 1.2 : 1.35) + (perky ? 0.15 : 0);
  u.volume = 1;
  return u;
};

export const voiceOn = () => {
  try {
    return localStorage.getItem(VOICE_KEY) !== 'false';
  } catch {
    return true;
  }
};

// the chosen voice, picked again whenever the browser's voice list changes
let cached = null;
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    cached = pickVoice();
  });
}
export const currentVoice = () => {
  if (!cached) cached = pickVoice();
  return cached;
};

// a short spoken line (buddy and robo-cat reactions); only when voice is on
export const speakLine = (text, { onStart, onEnd } = {}) => {
  try {
    if (!('speechSynthesis' in window) || !voiceOn()) return false;
    const synth = window.speechSynthesis;
    synth.cancel();
    const clean = text.replace(/[…]/g, '.').replace(/\p{Extended_Pictographic}/gu, '').trim();
    const u = tune(new SpeechSynthesisUtterance(clean), currentVoice(), { perky: true });
    u.onstart = onStart;
    u.onend = onEnd;
    u.onerror = onEnd;
    synth.speak(u);
    return true;
  } catch {
    /* speech is a nice-to-have */
    return false;
  }
};
