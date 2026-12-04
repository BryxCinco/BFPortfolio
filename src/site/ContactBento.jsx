import React, { useEffect, useState } from 'react';
import emailjs from '@emailjs/browser';
import { ArrowUpRight, Send, Check } from 'lucide-react';

import { Tile, Chars, Words, Scramble } from './motion';
import { CONTACT, SOCIALS, SERVICES, SERVICES_URL, TIMELINES, REACH } from './data';

const EMAILJS = { service: 'service_1111', template: 'template_yjvv0ch', key: 'lwxim5qaSvPtwlwxL' };
const SILENT = new Set(['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab', 'Escape']);
const KINDS = [
  { id: 'project', label: 'Freelance project' },
  { id: 'job', label: 'Job opportunity' },
  { id: 'hi', label: 'Just saying hi' },
];
const EMPTY = { name: '', email: '', message: '', service: '', timeline: '', reach: 'Email', handle: '' };

export default function ContactBento({ soundEnabled, onTypeTick }) {
  const [form, setForm] = useState(EMPTY);
  const [kind, setKind] = useState('project');
  const [state, setState] = useState('idle'); // idle | sending | sent | error
  const [err, setErr] = useState('');

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  // the template only has name / email / message / title, so the project details
  // ride at the top of the message
  const compose = () => {
    const k = KINDS.find((x) => x.id === kind);
    const lines = [`[${k.label}]`];
    if (kind === 'project') {
      if (form.service) lines.push(`Service: ${form.service}`);
      if (form.timeline) lines.push(`Timeline: ${form.timeline}`);
      lines.push(`Reach me via: ${form.reach}${form.handle ? ` (${form.handle})` : ''}`);
    }
    return { name: form.name, email: form.email, title: `Portfolio: ${k.label}`, message: `${lines.join('\n')}\n\n${form.message}` };
  };

  const tick = (e) => {
    if (soundEnabled && typeof onTypeTick === 'function' && !SILENT.has(e.key)) onTypeTick('key');
  };

  useEffect(() => {
    const onQuote = (e) => {
      setKind('project');
      if (e.detail?.service) setForm((f) => ({ ...f, service: e.detail.service }));
    };
    window.addEventListener('bp:quote', onQuote);
    return () => window.removeEventListener('bp:quote', onQuote);
  }, []);

  const submit = (e) => {
    e.preventDefault();
    setState('sending');
    setErr('');
    emailjs
      .send(EMAILJS.service, EMAILJS.template, compose(), EMAILJS.key)
      .then(() => {
        setState('sent');
        setForm(EMPTY);
        setTimeout(() => setState('idle'), 5000);
      })
      .catch((x) => {
        setState('error');
        setErr(x?.text || 'Something went wrong. You can email me directly instead.');
      });
  };

  return (
    <section id="contact" className="sec wrap" aria-label="Contact">
      <div className="bento">
        <Tile className="t-8" delay={0}>
          <div className="stack-v">
            <div className="tile-label mono">
              <span>
                <span className="dot" />
                <Scramble text="07 — Contact" />
              </span>
              <span>Usually replies within 24h</span>
            </div>
            <h2 className="cta-big display">
              <Chars text="Got an idea?" delay={0.1} />
              <br />
              <span className="serif">
                <Chars text="Let's build it." delay={0.4} />
              </span>
            </h2>
            <p className="body" style={{ maxWidth: '34rem' }}>
              <Words text="Open to freelance projects, full-time roles and collabs. Tell me what you need, or just say hi. Pwede rin mag-Tagalog." delay={0.6} />
            </p>
          </div>
        </Tile>

        <Tile className="t-4" tone="lav" delay={0.08}>
          <div className="stack-v">
            <div className="tile-label mono" style={{ marginBottom: 0 }}>
              <span>
                <span className="dot" />
                Direct
              </span>
            </div>
            <div>
              <a className="contact-row" href={`mailto:${CONTACT.email}`}>
                <span>
                  <span className="mono mute" style={{ display: 'block' }}>
                    Email
                  </span>
                  <strong>{CONTACT.email}</strong>
                </span>
                <ArrowUpRight />
              </a>
              <a className="contact-row" href={SERVICES_URL} target="_blank" rel="noreferrer">
                <span>
                  <span className="mono mute" style={{ display: 'block' }}>
                    Services
                  </span>
                  <strong>See my services</strong>
                </span>
                <ArrowUpRight />
              </a>
              <a className="contact-row" href={`tel:${CONTACT.tel}`}>
                <span>
                  <span className="mono mute" style={{ display: 'block' }}>
                    Phone
                  </span>
                  <strong>{CONTACT.phone}</strong>
                </span>
                <ArrowUpRight />
              </a>
              <div className="contact-row">
                <span>
                  <span className="mono mute" style={{ display: 'block' }}>
                    Based in
                  </span>
                  <strong>Sta. Cruz, Manila</strong>
                </span>
              </div>
            </div>
          </div>
        </Tile>

        <Tile className="t-8" delay={0}>
          <div className="tile-label mono">
            <span>
              <span className="dot" />
              Send a message
            </span>
            <span>via EmailJS</span>
          </div>
          <form className="form" onSubmit={submit}>
            <div className="kind-row" role="radiogroup" aria-label="What is this about?">
              {KINDS.map((k) => (
                <button type="button" key={k.id} role="radio" aria-checked={kind === k.id} className="chip kind-chip" onClick={() => setKind(k.id)}>
                  {k.label}
                </button>
              ))}
            </div>
            <div className="field">
              <label className="mono" htmlFor="c-name">
                Name
              </label>
              <input id="c-name" required value={form.name} onChange={set('name')} onKeyDown={tick} placeholder="Juan dela Cruz" autoComplete="name" />
            </div>
            <div className="field">
              <label className="mono" htmlFor="c-email">
                Email
              </label>
              <input id="c-email" type="email" required value={form.email} onChange={set('email')} onKeyDown={tick} placeholder="juan@email.com" autoComplete="email" />
            </div>
            {kind === 'project' && (
              <>
                <div className="field">
                  <label className="mono" htmlFor="c-service">
                    Service
                  </label>
                  <select id="c-service" value={form.service} onChange={set('service')}>
                    <option value="">Not sure yet</option>
                    {SERVICES.map((sv) => (
                      <option key={sv.id} value={sv.title}>
                        {sv.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label className="mono" htmlFor="c-time">
                    Timeline
                  </label>
                  <select id="c-time" value={form.timeline} onChange={set('timeline')}>
                    <option value="">Choose one</option>
                    {TIMELINES.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div className="field-pair">
                  <div className="field">
                    <label className="mono" htmlFor="c-reach">
                      Reach me
                    </label>
                    <select id="c-reach" value={form.reach} onChange={set('reach')}>
                      {REACH.map((r) => (
                        <option key={r}>{r}</option>
                      ))}
                    </select>
                  </div>
                  {form.reach !== 'Email' && (
                    <div className="field">
                      <label className="mono" htmlFor="c-handle">
                        {form.reach === 'Messenger' ? 'Name / link' : 'Number'}
                      </label>
                      <input id="c-handle" value={form.handle} onChange={set('handle')} onKeyDown={tick} placeholder={form.reach === 'Messenger' ? 'm.me/yourname' : '09xx xxx xxxx'} />
                    </div>
                  )}
                </div>
              </>
            )}
            <div className="field">
              <label className="mono" htmlFor="c-msg">
                Message
              </label>
              <textarea id="c-msg" required rows={4} value={form.message} onChange={set('message')} onKeyDown={tick} placeholder={kind === 'project' ? 'What do you want built, and for whom?' : kind === 'job' ? 'Role, company and a link to the posting' : "Hi Brian…"} />
            </div>
            <div className="form-foot">
              <span className="form-msg mute" role="status" aria-live="polite">
                {state === 'sent' && 'Sent. Salamat! I will get back to you soon.'}
                {state === 'error' && err}
                {(state === 'idle' || state === 'sending') && (kind === 'project' ? 'Name, email and a few lines about the project are enough.' : 'Name, email and message are required.')}
              </span>
              <button type="submit" className="btn solid" disabled={state === 'sending'}>
                {state === 'sent' ? <Check /> : <Send />}
                {state === 'sending' ? 'Sending…' : state === 'sent' ? 'Sent' : kind === 'project' ? 'Request a quote' : 'Send message'}
              </button>
            </div>
          </form>
        </Tile>

        <Tile className="t-4" tone="yale" delay={0.08}>
          <div className="stack-v">
            <div className="tile-label mono" style={{ marginBottom: 0 }}>
              <span>
                <span className="dot" />
                Elsewhere
              </span>
            </div>
            <div>
              {SOCIALS.map((s) => (
                <a key={s.name} className="contact-row" href={s.url} target="_blank" rel="noopener noreferrer">
                  <strong>{s.name}</strong>
                  <ArrowUpRight />
                </a>
              ))}
            </div>
          </div>
        </Tile>
      </div>
    </section>
  );
}
