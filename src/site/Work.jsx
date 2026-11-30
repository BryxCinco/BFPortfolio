import React, { useCallback, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, Code2, Plus } from 'lucide-react';

import { Tile, SectionHead, Chars } from './motion';
import { WORK_LAYOUT, OTHERS, STATUS } from './data';
import { websites, ProjectStyles, ProjectDetails } from '../Project';
import { launchSite } from '../WarpHost';
import { impactAt } from './impact';
import { thumb } from './thumbs';
import { getPalette, cssVars } from '../theme';

const TONE = {
  yale: { bg: 'var(--yale)', ink: '#fff' },
  poly: { bg: 'var(--poly)', ink: '#fff' },
  pomp: { bg: 'var(--pomp)', ink: '#0B0B0C' },
  air: { bg: 'var(--air)', ink: '#0B0B0C' },
  lav: { bg: 'var(--lav)', ink: '#0B0B0C' },
};

const pad = (n) => String(n).padStart(2, '0');

const WorkTile = ({ w, site, i, onDetails }) => {
  const tone = TONE[w.tone];
  const big = w.cls.includes('big');
  const open = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    // impact frame first, then the warp takes off from the same button
    const el = e.currentTarget;
    impactAt(el, { shake: document.querySelector('main') }).then(() => launchSite(site.name, { currentTarget: el }));
  };

  return (
    <Tile as="article" className={`${w.cls} work`} delay={(i % 3) * 0.08} ticks={false}>
      <div className="work-shot" style={{ '--shot-bg': tone.bg, '--shot-ink': tone.ink }}>
        <div className="work-num mono">
          <span className="work-num-l">
            P/{pad(i + 1)}
            {STATUS[w.status] && (
              <span className={`status-pill-sm is-${w.status}`} title={STATUS[w.status].note}>
                <i aria-hidden="true" />
                {STATUS[w.status].label}
              </span>
            )}
          </span>
          <span className="work-num-tag">{site.tag}</span>
        </div>
        <img src={thumb(site.image)} alt={`${site.name} screenshot`} loading="lazy" decoding="async" width="1600" height="900" draggable={false} />
      </div>

      <div className="work-body">
        <div className="work-head">
          {site.logo && <img src={site.logo} alt="" loading="lazy" decoding="async" width="48" height="48" />}
          <div>
            <h3 className="work-name">
              <Chars text={site.name} delay={0.25} />
            </h3>
            <div className="work-tag mono">{site.subtitle}</div>
          </div>
        </div>

        <p className="work-tl" lang="tl">
          {w.tl}
        </p>
        {big && <p className="work-desc">{site.desc}</p>}

        <div className="chips">
          {site.stack.slice(0, big ? 7 : 4).map((s) => (
            <span key={s} className="chip">
              {s}
            </span>
          ))}
        </div>

        <div className="work-act">
          <a className="btn sm solid" href={site.url} target="_blank" rel="noopener noreferrer" onClick={open}>
            Live <ArrowUpRight className="nudge" />
          </a>
          <button type="button" className="btn sm" onClick={() => onDetails(site)}>
            Case study <Plus />
          </button>
          {site.repo && (
            <a className="btn sm" href={site.repo} target="_blank" rel="noopener noreferrer" aria-label={`${site.name} source on GitHub`}>
              <Code2 /> Code
            </a>
          )}
        </div>
      </div>
    </Tile>
  );
};

export default function Work({ darkMode }) {
  const [details, setDetails] = useState(null);
  const close = useCallback(() => setDetails(null), []);
  const launch = (site, e) => {
    setDetails(null);
    launchSite(site.name, e);
  };

  const pick = (list) => list.map((w) => ({ w, site: websites.find((s) => s.name === w.name) })).filter((x) => x.site);
  const items = pick(WORK_LAYOUT);
  const others = pick(OTHERS);

  return (
    <section id="projects" className="sec wrap" aria-labelledby="work-title">
      <SectionHead
        num="01 — Selected work"
        title="My"
        serif="creations."
        aside="Seven live apps, five with LLMs doing real work inside, plus a few concept sites. Click Live to open one, or read the case study."
      />
      <ul className="status-legend mono" aria-label="Project status">
        {Object.entries(STATUS).map(([key, st]) => (
          <li key={key} className={`is-${key}`}>
            <i aria-hidden="true" />
            {st.label}
            <span className="faint"> · {st.note}</span>
          </li>
        ))}
      </ul>
      <span id="work-title" className="sr-only">
        My creations
      </span>

      <div className="bento">
        {items.map(({ w, site }, i) => (
          <WorkTile key={site.name} w={w} site={site} i={i} onDetails={setDetails} />
        ))}
      </div>

      {others.length > 0 && (
        <>
          <div className="others-head">
            <span className="mono mark">Others</span>
            <span className="mono faint">{pad(others.length)} more builds</span>
          </div>
          <div className="bento others">
            {others.map(({ w, site }, i) => (
              <WorkTile key={site.name} w={w} site={site} i={items.length + i} onDetails={setDetails} />
            ))}
          </div>
        </>
      )}

      {/* rendered on <body> so the section's rendering containment never traps the full-screen sheet */}
      {details &&
        createPortal(
          <div className="pj-scope" style={cssVars(getPalette(darkMode))}>
            <ProjectStyles />
            <ProjectDetails site={details} darkMode={darkMode} onClose={close} onLaunch={launch} />
          </div>,
          document.body
        )}
    </section>
  );
}
