/* Zetron Tech: RSVP replies go to WhatsApp; "Crafted by Zetron Tech" credit. */
(() => {
  'use strict';
  const WA = '918075988090';
  const IG = 'https://www.instagram.com/zetron.tech/';
  const couple = document.querySelector('meta[name="zt-couple"]')?.content || '';
  const preview = /\.pages\.dev$|\.vercel\.app$/.test(location.hostname);
  const send = (text) => {
    const url = `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
    const w = window.open(url, '_blank', 'noopener');
    if (!w) location.href = url;
  };
  const clean = (s) => String(s || '').replace(/\s+/g, ' ').replace(/[*:]+$/, '').trim();

  // Email RSVP links → WhatsApp with the same words.
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href^="mailto:"]');
    if (!a) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const u = new URL(a.href);
    const text = [u.searchParams.get('subject'), u.searchParams.get('body')].filter(Boolean).join('\n\n');
    send(text || `RSVP · ${couple}`);
  }, true);

  // Any RSVP form → WhatsApp message listing the guest's answers.
  const labelOf = (el) => clean(el.labels?.[0]?.innerText || el.closest('fieldset')?.querySelector('legend')?.innerText
    || el.closest('label')?.innerText || el.getAttribute('aria-label') || el.placeholder || el.name);
  const valueOf = (el) => {
    if (el.tagName === 'SELECT') return clean(el.selectedOptions[0]?.innerText || el.value);
    if (el.type === 'radio' || el.type === 'checkbox') return clean(el.closest('label')?.innerText || el.labels?.[0]?.innerText || el.value);
    return clean(el.value);
  };
  document.addEventListener('submit', (e) => {
    const form = e.target;
    if (!(form instanceof HTMLFormElement) || form.dataset.ztSent) return;
    if (document.documentElement.dataset.ztRsvp === 'skip') return; // the design sends its own WhatsApp RSVP
    if (!form.checkValidity()) return;
    const lines = [];
    for (const el of form.elements) {
      if (!el.name && !el.id) continue;
      if (/^(submit|button|hidden|reset)$/.test(el.type) || el.disabled) continue;
      if ((el.type === 'radio' || el.type === 'checkbox') && !el.checked) continue;
      const v = valueOf(el); if (!v) continue;
      const l = el.type === 'radio' ? clean(el.closest('fieldset')?.querySelector('legend')?.innerText || el.name) : labelOf(el);
      lines.push(l && l !== v ? `${l}: ${v}` : v);
    }
    send(`RSVP${couple ? ' · ' + couple : ''}\n\n${lines.join('\n')}`);
    // Templates with an "endpoint" would post to a server: stop them and thank the guest here.
    if (form.closest('[data-zt-rsvp]') || document.documentElement.dataset.ztRsvp === 'own') {
      e.preventDefault(); e.stopImmediatePropagation();
      form.dataset.ztSent = '1';
      const p = document.createElement('p');
      p.className = 'zt-thanks';
      p.textContent = 'Thank you! Your reply is ready in WhatsApp. Please press send.';
      p.style.cssText = 'margin:16px auto 0;text-align:center;font-size:14px;line-height:1.5;opacity:.85';
      form.replaceChildren(p);
    }
  }, true);


  // Background music for designs that have none of their own: starts on the guest's first tap, fades in, loops; ♪ toggles.
  const musicSrc = document.querySelector('meta[name="zt-music"]')?.content;
  if (musicSrc) {
    const audio = new Audio(musicSrc);
    audio.loop = true; audio.preload = 'auto'; audio.volume = 0;
    let userPaused = false, fadeTimer;
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'zt-music music-toggle';
    btn.style.cssText = 'position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:2147483000;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(20,16,12,.45);color:#fff;font:18px/1 system-ui;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);cursor:pointer;opacity:.85';
    const paint = () => { btn.textContent = audio.paused ? '♪' : '❚❚'; btn.style.fontSize = audio.paused ? '18px' : '11px'; btn.setAttribute('aria-label', audio.paused ? 'Play music' : 'Pause music'); };
    const fadeTo = (v) => { clearInterval(fadeTimer); fadeTimer = setInterval(() => { const d = v - audio.volume; if (Math.abs(d) < 0.03) { audio.volume = v; clearInterval(fadeTimer); } else audio.volume += Math.sign(d) * 0.03; }, 60); };
    const play = () => audio.play().then(() => { fadeTo(0.7); paint(); }).catch(() => {});
    const firstTap = () => { if (!userPaused && audio.paused) play(); };
    ['pointerdown', 'touchstart', 'keydown'].forEach((ev) => document.addEventListener(ev, firstTap, { capture: true, passive: true }));
    btn.addEventListener('click', (e) => { e.stopPropagation(); if (audio.paused) { userPaused = false; play(); } else { userPaused = true; audio.pause(); paint(); } });
    document.addEventListener('visibilitychange', () => { if (document.hidden) audio.pause(); else if (!userPaused && audio.currentTime > 0) play(); paint(); });
    const mount = () => { document.body.appendChild(btn); paint(); };
    document.body ? mount() : document.addEventListener('DOMContentLoaded', mount);
  }

  // Credit: keep exactly one, hidden on preview hosts.
  const credit = () => {
    const mine = [...document.querySelectorAll(`a[href^="${IG}"], a[href="https://www.instagram.com/zetron.tech"]`)];
    if (preview) { mine.forEach((a) => (a.style.display = 'none')); return; }
    if (mine.length || document.querySelector('.zt-credit')) return;
    if (!document.body || document.documentElement.dataset.ztCredit === 'none') return;
    const a = document.createElement('a');
    a.className = 'zt-credit'; a.href = IG; a.target = '_blank'; a.rel = 'noreferrer';
    a.setAttribute('aria-label', 'Crafted by Zetron Tech on Instagram');
    a.style.cssText = 'position:relative;z-index:2;display:flex;align-items:center;justify-content:center;gap:8px;margin:0;padding:18px 0 22px;font:500 9px/1 system-ui,-apple-system,sans-serif;text-transform:uppercase;letter-spacing:.22em;color:currentColor;opacity:.55;text-decoration:none';
    a.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="0.6" fill="currentColor"/></svg><span>Crafted by Zetron Tech</span>';
    const host = document.querySelector(document.documentElement.dataset.ztCreditIn || 'body');
    host.appendChild(a);
  };
  const start = () => { credit(); setTimeout(credit, 2500); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
