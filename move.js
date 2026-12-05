/* Moving between web addresses. Browser-saved data belongs to one address, so when the app moves, the old copy
   offers a button that carries this browser's saved numbers to the new address inside the link's #fragment
   (the part of a link that browsers never send to any server). The new copy reads it once, then removes it
   from the address bar and history. AI keys are left behind on purpose. Runs before app.js reads storage. */
(function(){
'use strict';
const PARAM = '#mtw-import=';
const enc = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const dec = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
let ls; try { ls = window.localStorage; } catch { ls = null; }
const banner = (html) => {
  const show = () => { const d = document.createElement('div'); d.className = 'move-banner'; d.setAttribute('role', 'status'); d.innerHTML = html; document.body.prepend(d);
    d.addEventListener('click', e => { if (e.target.closest('[data-close]')) d.remove(); }); return d; };
  return document.body ? show() : new Promise(r => document.addEventListener('DOMContentLoaded', () => r(show())));
};

/* Arriving with data from the old address */
if (location.hash.startsWith(PARAM)) {
  let n = 0;
  try {
    const data = JSON.parse(dec(location.hash.slice(PARAM.length)));
    if (ls && data && data.v === 1 && data.items) {
      Object.entries(data.items).forEach(([k, v]) => {
        if (!/^mtw\./.test(k) || /^mtw\.aikey\./.test(k) || typeof v !== 'string') return;
        if (k === 'mtw.scenarios') {
          const mine = JSON.parse(ls.getItem(k) || '[]'), theirs = JSON.parse(v), seen = new Set(mine.map(s => JSON.stringify(s)));
          theirs.forEach(s => { if (!seen.has(JSON.stringify(s))) { mine.push(s); n++; } });
          ls.setItem(k, JSON.stringify(mine));
        } else if (ls.getItem(k) === null) { ls.setItem(k, v); if (k === 'mtw.inputs') n++; }
      });
    }
  } catch {}
  history.replaceState(null, '', location.pathname + location.search);
  banner(n ? `Your saved numbers came over from the old address. If you used the AI coach, enter your key again in its settings. <button type="button" class="btn" data-close>OK</button>`
           : `Nothing new to bring over: this browser already had your numbers here. <button type="button" class="btn" data-close>OK</button>`);
  return;
}

/* Running at an old address */
const home = (window.APP_CONFIG || {}).homeUrl;
if (!home || window.MTW_OFFLINE) return;
let target; try { target = new URL(home); } catch { return; }
if (target.origin === location.origin) return;
const items = {};
if (ls) for (let i = 0; i < ls.length; i++) { const k = ls.key(i); if (/^mtw\./.test(k) && !/^mtw\.aikey\./.test(k)) items[k] = ls.getItem(k); }
const has = !!(items['mtw.inputs'] || items['mtw.scenarios']);
Promise.resolve(banner(`<strong>This planner has moved</strong> to <a href="${target.href}" rel="noopener">${target.host}</a>.
  ${has ? 'Your numbers saved in this browser can come with you.' : 'If you have an account, sign in there and everything will be waiting.'}
  <span class="row">${has ? '<button type="button" class="btn primary" data-move>Move my numbers and go</button>' : ''}
  <a class="btn${has ? '' : ' primary'}" href="${target.href}">Go to the new address</a></span>`)).then(d => {
  d.addEventListener('click', e => {
    if (!e.target.closest('[data-move]')) return;
    location.href = target.href.replace(/#.*$/, '') + PARAM + enc(JSON.stringify({ v: 1, items }));
  });
});
})();
