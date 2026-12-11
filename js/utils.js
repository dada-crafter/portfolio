// Utilitaires partagés : chemins relatifs au site (fonctionne depuis / et /projects/), DOM, effets.
export const site = p => new URL('../' + p, import.meta.url).href;
export const getJSON = async p => { const r = await fetch(site('data/' + p)); if (!r.ok) throw new Error(p); return r.json(); };
export const h = (tag, attrs, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) { if (v == null || v === false) continue; k === 'class' ? e.className = v : e.setAttribute(k, v); }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c);
  return e;
};
export const glow = root => root.querySelectorAll('.card').forEach(c => c.addEventListener('pointermove', e => {
  const r = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px');
}));
// Lien externe ; si le champ est vide dans le JSON, rien n'est affiché.
export const external = (href, label, cls = 'btn btn-ghost') => href
  ? h('a', { class: cls, href, target: '_blank', rel: 'noopener noreferrer' }, label) : null;
export const list = items => h('ul', { class: 'list' }, items.map(i => h('li', {}, i)));

// Carrousel horizontal : défilement natif (scroll-snap) + boutons précédent/suivant + compteur.
// Les cartes masquées (filtres) sont ignorées. Renvoie { update } à rappeler après un filtre.
export function carousel(track, label) {
  track.classList.remove('bento'); track.classList.add('track');
  track.tabIndex = 0; track.setAttribute('role', 'region'); track.setAttribute('aria-roledescription', 'carrousel'); track.setAttribute('aria-label', label);
  const wrap = h('div', { class: 'carousel' });
  const prev = h('button', { class: 'car-btn', type: 'button', 'aria-label': 'Précédent' }, '‹');
  const next = h('button', { class: 'car-btn', type: 'button', 'aria-label': 'Suivant' }, '›');
  const count = h('span', { class: 'car-count', 'aria-live': 'polite' });
  track.replaceWith(wrap); wrap.append(track, h('div', { class: 'car-ctl' }, prev, count, next));
  const cards = () => [...track.children].filter(c => !c.hidden);
  const step = () => { const c = cards()[0]; return c ? c.getBoundingClientRect().width + (parseFloat(getComputedStyle(track).columnGap) || 16) : 300; };
  const go = d => track.scrollBy({ left: d * step(), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  prev.addEventListener('click', () => go(-1)); next.addEventListener('click', () => go(1));
  const update = () => {
    const n = cards().length, s = step(), per = Math.max(1, Math.round(track.clientWidth / s)), i = Math.min(n - 1, Math.max(0, Math.round(track.scrollLeft / s)));
    count.textContent = n ? (per > 1 ? `${i + 1}–${Math.min(i + per, n)} / ${n}` : `${i + 1} / ${n}`) : '';
    prev.disabled = track.scrollLeft <= 1; next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
  };
  track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  addEventListener('resize', update); requestAnimationFrame(update);
  return { update: () => { track.scrollTo({ left: 0 }); requestAnimationFrame(update); } };
}
