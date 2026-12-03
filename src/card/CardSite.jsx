import { useEffect, useId, useState } from 'react';
import { CONTACT, SOCIALS } from '../site/data.js';

import tideImg from '../assets/shots/tide-d-dashboard.jpg';
import matchieImg from '../assets/shots/matchie-d-dashboard.jpg';
import kreaImg from '../assets/shots/krea-d-home.jpg';
import chessImg from '../assets/shots/chessfantasy-d-board.jpg';
import hemvikImg from '../assets/shots/hemvik-d-home.jpg';
import shigeoImg from '../assets/shots/shigeo-d-home.jpg';
import lamboImg from './img/lambo.jpg';
import matchaImg from './img/matcha.jpg';
import festImg from './img/musicfest.jpg';
import drownImg from './img/drown.jpg';

// ---------- content ----------
// No prices anywhere on purpose: every project is scoped and quoted in conversation.

const CORE = [
  ['I', 'Brand Strategy & Scripting', 'Positioning, hooks and scripts written for how your audience actually talks.'],
  ['II', 'Video Editing', 'Short-form and long-form edits with pacing, captions and sound that hold attention.'],
  ['III', 'Graphic Design', 'Posters, thumbnails, carousels and brand assets that look like one family.'],
  ['IV', 'Social Media Management & Marketing', 'Calendar, posting, community replies and monthly reporting on what worked.'],
  ['V', 'Automations & Workflows', 'The repetitive steps between your apps, handled without anyone clicking.'],
  ['VI', 'Project Management', 'One board, clear owners, weekly check-ins. You always know what is next.'],
];

const PLUS = [
  ['VII', 'Website Revamp + Chatbot', 'A faster, cleaner site with an AI chatbot trained on your own business.'],
  ['VIII', 'Lead System & Nurturing', 'Capture, tag and follow up with every lead so none go cold.'],
  ['IX', 'Email Marketing', 'Welcome flows, newsletters and campaigns written and sent on schedule.'],
];

const SYSTEMS = [
  'Client portal', 'SOP library', 'Team EOD reports', 'Sales CRM', 'Sales dashboard',
  'Pre-call research brief', 'Self-building pitch deck', 'Sales call grader', 'No-show rebook flow',
  'AI appointment setter', 'AI follow-ups', 'AI client recaps', 'AI chief of staff',
];

const WORK = [
  { name: 'TIDE', kind: 'Productivity app', img: tideImg, url: 'https://tide-rust.vercel.app/' },
  { name: 'Matchie', kind: 'AI job search agent', img: matchieImg, url: 'https://matchie-one.vercel.app/' },
  { name: 'Hemvik', kind: 'Design & build studio site', img: hemvikImg, url: 'https://hemvik-site.vercel.app/' },
  { name: 'Shigeo', kind: 'Maritime training catalog', img: shigeoImg, url: 'https://bryxcinco.github.io/ShigeoCatalog/' },
  { name: 'Krea', kind: 'Private file toolkit', img: kreaImg, url: 'https://krea-tau.vercel.app/' },
  { name: 'Chess Fantasy', kind: '8-bit chess game', img: chessImg, url: 'https://neo-chess-xd.vercel.app/' },
];

const POSTERS = [
  { name: 'Lambo', img: lamboImg },
  { name: 'Matcha', img: matchaImg },
  { name: 'Music Fest', img: festImg },
  { name: 'Drown', img: drownImg },
];

const quote = (topic) =>
  `mailto:${CONTACT.email}?subject=${encodeURIComponent(`Quote request: ${topic}`)}&body=${encodeURIComponent(
    `Hi Brian,\n\nI'm interested in: ${topic}\n\nAbout my business:\n\nWhat I need help with:\n\nTimeline:\n\nThanks!`,
  )}`;

// ---------- theme ----------
function useTheme() {
  const [theme, setTheme] = useState(() => {
    const set = document.documentElement.dataset.theme;
    if (set) return set;
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0b0b0b' : '#f4f1ea');
    try { localStorage.setItem('bf-card-theme', theme); } catch { /* private mode */ }
  }, [theme]);
  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))];
}

// ---------- bandana ornaments ----------
// One paisley teardrop, reused everywhere (pattern tile, corners, dividers).
const PAISLEY =
  'M14 2C24 2 30 11 28 20C26 29 17 34 10 32C3 30 1 22 5 17C8 13 14 13 15 17C16 20 13 22 11 21';

function BandanaDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
      <defs>
        <symbol id="paisley" viewBox="0 0 32 34">
          <path d={PAISLEY} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M14 7C20 8 23 14 22 19" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
          <circle cx="11" cy="26" r="1.3" fill="currentColor" />
          <circle cx="17" cy="27" r="1.1" fill="currentColor" />
          <circle cx="22" cy="24" r="1" fill="currentColor" />
          <circle cx="24" cy="12" r="1" fill="currentColor" />
        </symbol>
        <symbol id="petal" viewBox="0 0 20 20">
          <g fill="currentColor">
            <ellipse cx="10" cy="4.5" rx="2.4" ry="4" />
            <ellipse cx="10" cy="15.5" rx="2.4" ry="4" />
            <ellipse cx="4.5" cy="10" rx="4" ry="2.4" />
            <ellipse cx="15.5" cy="10" rx="4" ry="2.4" />
          </g>
        </symbol>
      </defs>
    </svg>
  );
}

// The pattern lives inside each field so currentColor comes from that field's
// CSS color (a shared <pattern> would inherit from where it is defined instead).
function BandanaField({ className = '' }) {
  const id = `bandana-${useId().replace(/:/g, '')}`;
  return (
    <svg className={`bandana-field ${className}`} aria-hidden="true">
      <defs>
        <pattern id={id} width="96" height="96" patternUnits="userSpaceOnUse">
          <use href="#paisley" x="6" y="6" width="34" height="36" />
          <use href="#paisley" x="56" y="54" width="34" height="36" transform="rotate(180 73 72)" />
          <use href="#petal" x="62" y="14" width="16" height="16" />
          <use href="#petal" x="16" y="62" width="16" height="16" />
          <g fill="currentColor">
            <circle cx="48" cy="48" r="1.6" /><circle cx="0" cy="0" r="1.6" /><circle cx="96" cy="0" r="1.6" />
            <circle cx="0" cy="96" r="1.6" /><circle cx="96" cy="96" r="1.6" />
            <circle cx="48" cy="4" r="1" /><circle cx="4" cy="48" r="1" /><circle cx="92" cy="48" r="1" /><circle cx="48" cy="92" r="1" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

function Corners() {
  return (
    <>
      {['tl', 'tr', 'bl', 'br'].map((c) => (
        <svg key={c} className={`corner corner-${c}`} viewBox="0 0 32 34" aria-hidden="true">
          <use href="#paisley" />
        </svg>
      ))}
    </>
  );
}

function Divider() {
  return (
    <div className="divider" aria-hidden="true">
      <span />
      <svg viewBox="0 0 20 20"><use href="#petal" /></svg>
      <span />
    </div>
  );
}

// ---------- the business card ----------
function downloadVCard() {
  const vcf = [
    'BEGIN:VCARD', 'VERSION:3.0',
    'N:Francisco;Brian Paul;;;', 'FN:Brian Paul Francisco',
    'TITLE:Content, Design & AI Systems',
    `EMAIL;TYPE=INTERNET:${CONTACT.email}`,
    `TEL;TYPE=CELL:${CONTACT.tel}`,
    ...SOCIALS.map((s) => `URL:${s.url}`),
    'END:VCARD',
  ].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([vcf], { type: 'text/vcard' }));
  a.download = 'Brian-Francisco.vcf';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function ServiceCard() {
  const [flipped, setFlipped] = useState(false);
  return (
    <div className="bcard-wrap">
      <button
        type="button"
        className={`bcard ${flipped ? 'is-flipped' : ''}`}
        onClick={() => setFlipped((f) => !f)}
        aria-label={flipped ? 'Show front of card' : 'Show back of card'}
      >
        <div className="bcard-face bcard-front">
          <BandanaField />
          <div className="bcard-frame" />
          <Corners />
          <div className="bcard-body">
            <p className="eyebrow">Est. Manila · Content &amp; Systems</p>
            <h1 className="script bcard-name">Brian Francisco</h1>
            <p className="bcard-role">Content · Design · Automation · AI</p>
            <div className="bcard-lines">
              <span>{CONTACT.email}</span>
              <span>{CONTACT.phone}</span>
            </div>
          </div>
        </div>
        <div className="bcard-face bcard-back">
          <BandanaField className="dense" />
          <div className="bcard-frame" />
          <div className="bcard-body">
            <p className="script bcard-back-title">What I make</p>
            <ul className="bcard-list">
              <li>Brand &amp; Scripts</li><li>Video Editing</li><li>Graphic Design</li>
              <li>Social Media</li><li>Automations</li><li>Projects</li>
              <li>Websites + Chatbots</li><li>Leads &amp; Email</li><li>13 AI Systems</li>
            </ul>
            <p className="eyebrow">Quoted per project · Tap to flip</p>
          </div>
        </div>
      </button>
      <div className="bcard-actions">
        <button type="button" className="btn" onClick={() => setFlipped((f) => !f)}>Flip card</button>
        <button type="button" className="btn btn-solid" onClick={downloadVCard}>Save contact</button>
      </div>
    </div>
  );
}

// ---------- page ----------
export default function CardSite() {
  const [theme, toggleTheme] = useTheme();

  return (
    <>
      <BandanaDefs />
      <header className="topbar">
        <a href="#top" className="script logo">BF</a>
        <nav>
          <a href="#services">Services</a>
          <a href="#work">Creations</a>
          <a href="#contact">Contact</a>
        </nav>
        <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
          <span className="theme-dot" />
          {theme === 'dark' ? 'Light' : 'Dark'}
        </button>
      </header>

      <main id="top">
        {/* HERO */}
        <section className="hero">
          <BandanaField className="hero-field" />
          <div className="hero-copy">
            <p className="eyebrow">Freelance studio of one</p>
            <h2 className="hero-title">
              Content that <em>sells</em>, <br />systems that <em>run</em> <span className="script">themselves.</span>
            </h2>
            <p className="lead">
              I write, edit, design and automate for small businesses and creators, then plug in the AI systems
              that keep sales and clients moving while you sleep.
            </p>
            <div className="hero-cta">
              <a className="btn btn-solid" href={quote('A project')}>Request a quote</a>
              <a className="btn" href="#services">See services</a>
            </div>
          </div>
          <ServiceCard />
        </section>

        <Divider />

        {/* SERVICES */}
        <section id="services" className="section">
          <header className="section-head">
            <h2 className="script section-title">Services</h2>
            <p className="lead">Two ways to work together. No price tags here: tell me what you need and I&apos;ll scope it with you.</p>
          </header>

          <div className="tiers">
            <article className="tier">
              <Corners />
              <span className="pill">The Foundation</span>
              <h3 className="tier-title">The Organic Content Machine</h3>
              <p className="tier-sub">Everything you need to show up online, every week.</p>
              <ul className="checks">
                {CORE.map(([, t]) => <li key={t}>{t}</li>)}
              </ul>
              <a className="btn" href={quote('The Organic Content Machine')}>Ask about this</a>
            </article>

            <article className="tier tier-inverse">
              <BandanaField className="tier-field" />
              <Corners />
              <span className="pill">The Full Engine</span>
              <h3 className="tier-title">The Content Machine, <span className="script">plus</span></h3>
              <p className="tier-sub">Everything in The Foundation, and:</p>
              <ul className="checks">
                {PLUS.map(([, t]) => <li key={t}>{t}</li>)}
              </ul>
              <p className="systems-label">Plus 13 business systems</p>
              <ul className="chips">
                {SYSTEMS.map((s) => <li key={s}>{s}</li>)}
              </ul>
              <a className="btn btn-solid" href={quote('The Content Machine, plus')}>Ask about this</a>
            </article>
          </div>

          <h3 className="sub-head"><span className="script">Every</span> service, card by card</h3>
          <div className="svc-grid">
            {[...CORE, ...PLUS].map(([n, t, d]) => (
              <article key={t} className="svc">
                <span className="svc-num">{n}</span>
                <h4>{t}</h4>
                <p>{d}</p>
                <a href={quote(t)} className="svc-link">Request a quote →</a>
              </article>
            ))}
            <article className="svc svc-systems">
              <span className="svc-num">X</span>
              <h4>13 Business Systems</h4>
              <p>Portals, CRMs, dashboards and AI assistants that set, chase and recap your sales calls.</p>
              <a href={quote('Business systems')} className="svc-link">Request a quote →</a>
            </article>
          </div>
        </section>

        <Divider />

        {/* WORK */}
        <section id="work" className="section">
          <header className="section-head">
            <h2 className="script section-title">Creations</h2>
            <p className="lead">A few favourites. Hover for colour, tap to open the live site.</p>
          </header>
          <div className="work-grid">
            {WORK.map((w) => (
              <a key={w.name} className="work" href={w.url} target="_blank" rel="noreferrer">
                <div className="work-img"><img src={w.img} alt={`${w.name} screenshot`} loading="lazy" /></div>
                <div className="work-meta">
                  <h4>{w.name}</h4>
                  <span>{w.kind}</span>
                </div>
              </a>
            ))}
          </div>

          <h3 className="sub-head"><span className="script">Posters</span> &amp; graphics</h3>
          <div className="poster-row">
            {POSTERS.map((p) => (
              <figure key={p.name} className="poster">
                <img src={p.img} alt={`${p.name} poster`} loading="lazy" />
                <figcaption>{p.name}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <Divider />

        {/* CONTACT */}
        <section id="contact" className="section contact">
          <BandanaField className="contact-field" />
          <div className="contact-inner">
            <h2 className="script section-title">Say hello</h2>
            <p className="lead">Tell me about your business and what&apos;s slowing it down. I reply within a day.</p>
            <a className="contact-email" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            <a className="contact-phone" href={`tel:${CONTACT.tel}`}>{CONTACT.phone}</a>
            <ul className="socials">
              {SOCIALS.map((s) => (
                <li key={s.name}>
                  <a href={s.url} target="_blank" rel="noreferrer">
                    <span>{s.name}</span>
                    <small>{s.handle}</small>
                  </a>
                </li>
              ))}
            </ul>
            <a className="btn btn-solid" href={quote('A project')}>Request a quote</a>
          </div>
        </section>
      </main>

      <footer className="footer">
        <span className="script">Brian Paul Francisco</span>
        <span>© {new Date().getFullYear()} · Made in Manila</span>
      </footer>
    </>
  );
}
