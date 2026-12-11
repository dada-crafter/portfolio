import { getJSON, h, glow, site, external, list, carousel } from './utils.js';
// Grille + filtres (index.html) et page de détails (projects/details.html?id=...)
// Tout champ absent ou vide dans projects.json n'est simplement pas affiché.
const hue = s => [...s].reduce((a, c) => a + c.charCodeAt(0), 0) % 300;
const thumb = p => h('div', { class: 'thumb', style: `--h:${hue(p.id)}` }, p.image ? h('img', { src: site(p.image), alt: '', loading: 'lazy' }) : p.name[0]);

async function renderGrid() {
  const { categories, statuses, projects } = await getJSON('projects.json');
  const grid = document.getElementById('projects'), bar = document.getElementById('filters');
  grid.append(...projects.map(p => h('a', { class: `card project ${p.size || ''}`, href: `projects/details.html?id=${p.id}`, 'data-cat': p.category },
    thumb(p), h('div', { class: 'meta' }, categories[p.category], h('span', { class: 'status' }, statuses[p.status])),
    h('h3', {}, p.name), h('p', {}, p.summary),
    h('div', { class: 'meta' }, p.tech.map(t => h('span', { class: 'tag' }, t))), h('span', { class: 'more' }, 'Voir le détail'))));
  glow(grid); const car = carousel(grid, 'Projets');
  const apply = k => { grid.querySelectorAll('.project').forEach(c => c.hidden = k !== 'all' && c.dataset.cat !== k); bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); car.update(); };
  bar.append(...Object.entries({ all: 'Tous', ...categories }).map(([k, v]) => h('button', { type: 'button', 'data-k': k, 'aria-pressed': k === 'all' }, v)));
  bar.addEventListener('click', e => { const b = e.target.closest('button'); if (b) apply(b.dataset.k); });
}

async function renderDetail() {
  const { categories, statuses, projects } = await getJSON('projects.json');
  const p = projects.find(x => x.id === new URLSearchParams(location.search).get('id'));
  const main = document.getElementById('detail'); main.replaceChildren();
  if (!p) { main.append(h('p', { class: 'note' }, 'Projet introuvable. Retournez à la liste des projets.')); return; }
  document.title = `${p.name} — Adam IUS`;
  const block = (title, ...kids) => h('section', { class: 'card' }, h('h2', { style: 'font-size:1.3rem;margin:0' }, title), ...kids);
  const has = a => a && a.length;
  main.append(...[
    h('p', { class: 'meta' }, `${categories[p.category]} · ${statuses[p.status]}`), h('h1', {}, p.name), h('p', { class: 'lead' }, p.summary),
    h('div', { class: 'meta' }, p.tech.map(t => h('span', { class: 'tag' }, t))),
    p.context ? block('Contexte', h('p', {}, p.context)) : null,
    has(p.features) ? block('Fonctionnalités', list(p.features)) : null,
    ...(p.sections || []).map(s => block(s.title, list(s.items))),
    p.contribution ? block('Ma contribution', h('p', {}, p.contribution)) : null,
    has(p.screenshots) ? block('Captures d’écran', ...p.screenshots.map(s => h('img', { src: site(s), alt: `Capture du projet ${p.name}`, loading: 'lazy', style: 'max-width:100%;border-radius:14px;margin-top:.8rem' }))) : null,
    p.links?.repo || p.links?.demo ? h('div', { class: 'cta', style: 'margin-top:1.4rem' }, external(p.links.repo, 'Code source'), external(p.links.demo, 'Démo', 'btn')) : null].filter(Boolean));
}
if (document.getElementById('projects')) await renderGrid();
if (document.getElementById('detail')) await renderDetail();
