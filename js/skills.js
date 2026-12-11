import { getJSON, h, glow, carousel } from './utils.js';
// Section compétences (carrousel) : données dans data/skills.json
export async function renderSkills() {
  const d = await getJSON('skills.json');
  const note = document.getElementById('skills-note');
  if (d.provisional) { note.hidden = false; note.textContent = 'Niveaux provisoires : à valider avant publication (data/skills.json, "provisional": false).'; note.classList.add('todo'); }
  document.getElementById('legend').append(...Object.entries(d.levels).map(([k, v]) => h('li', { class: 'lv-' + k }, h('span', { class: 'dot' }), v)));
  const track = document.getElementById('skills');
  track.append(...d.categories.map(c => h('article', { class: 'card' },
    h('h3', {}, c.name),
    h('ul', { class: 'chips' }, c.items.map(i => h('li', { class: 'lv-' + i.level, title: d.levels[i.level] }, h('span', { class: 'dot' }), h('b', {}, i.name), h('small', {}, i.use)))))));
  glow(track); carousel(track, 'Compétences par catégorie');
}
