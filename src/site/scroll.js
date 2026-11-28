// ============================================================================
// SCROLL.JS — jump to a section and actually land on it.
// On touch screens, sections off screen use content-visibility: auto, so the
// browser only *estimates* their height until they render. A smooth scroll
// aims at the estimate, sections render on the way and change size, and the
// page stops short. This re-aims a couple of times until the section sits at
// the top (or the visitor scrolls themselves).
// ============================================================================

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function scrollToSection(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const behavior = reduced() ? 'auto' : 'smooth';
  el.scrollIntoView({ behavior, block: 'start' });
  history.replaceState(null, '', id === 'home' ? ' ' : `#${id}`);

  let tries = 0;
  let userMoved = false;
  const stop = () => (userMoved = true);
  window.addEventListener('wheel', stop, { once: true, passive: true });
  window.addEventListener('touchstart', stop, { once: true, passive: true });

  const check = () => {
    if (userMoved || tries++ > 4) return;
    const off = el.getBoundingClientRect().top - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
    if (Math.abs(off) > 6) el.scrollIntoView({ behavior: tries > 2 ? 'auto' : behavior, block: 'start' });
    setTimeout(check, 450);
  };
  setTimeout(check, 650);
}
