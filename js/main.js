import { getJSON, h, glow, external, list, site } from './utils.js';
import { initNavigation, initReveal } from './navigation.js';
import { renderSkills } from './skills.js';
// Les projets s'affichent via js/projects.js (chargé ci-dessous). Champ vide dans un JSON = non affiché.
const $ = id => document.getElementById(id);
const [p, exp] = await Promise.all([getJSON('profile.json'), getJSON('experience.json')]);

$('name').textContent = p.name; $('role').textContent = p.title; $('intro').textContent = p.intro; $('seeking').textContent = p.seeking;
document.querySelectorAll('[data-cv]').forEach(a => a.href = site(p.cv));
$('footer').textContent = `© ${new Date().getFullYear()} ${p.name} — Portfolio statique, hébergé sur GitHub Pages.`;

$('hero-cards').append(
  h('div', { class: 'card accent w12' }, h('p', {}, 'Formation'), h('span', { class: 'big' }, 'BUT Informatique'), h('p', {}, '3e année · IUT de Blagnac')),
  ...p.domains.map(d => h('div', { class: 'card w6' }, h('h3', {}, d.name), h('p', {}, d.text))));

$('about').append(...p.about.map(c => h('article', { class: 'card ' + (c.size || '') }, h('h3', {}, c.title), h('p', {}, c.text))));

$('experience').append(
  ...exp.experiences.map(e => h('article', { class: 'card w8' },
    h('div', { class: 'meta' }, [e.dates, e.type].filter(Boolean).join(' · ')), h('h3', {}, e.role), h('p', {}, e.org),
    e.context ? h('p', {}, e.context) : null,
    h('h3', { style: 'font-size:1rem' }, 'Missions'), list(e.missions),
    h('div', { class: 'meta' }, e.tech.map(t => h('span', { class: 'tag' }, t))),
    e.skills?.length ? h('h3', { style: 'font-size:1rem' }, 'Compétences acquises') : null, e.skills?.length ? list(e.skills) : null)),
  h('article', { class: 'card w4' }, h('h3', {}, 'Formation'), h('ul', { class: 'tl' }, exp.education.map(f =>
    h('li', {}, h('b', {}, f.name), h('p', {}, [f.school, f.dates].filter(Boolean).join(' · ')), f.note ? h('p', {}, f.note) : null)))));

const copy = p.email ? h('button', { class: 'btn', type: 'button' }, 'Copier l’adresse email') : null;
copy?.addEventListener('click', async () => { try { await navigator.clipboard.writeText(p.email); copy.textContent = 'Adresse copiée'; } catch { copy.textContent = p.email; } setTimeout(() => copy.textContent = 'Copier l’adresse email', 2200); });
$('contact-cards').append(
  h('div', { class: 'card accent w8' }, h('span', { class: 'big' }, 'Un stage, un projet, une idée ?'), h('p', {}, 'Écrivez-moi, je réponds volontiers.'),
    p.email ? h('p', {}, h('a', { href: 'mailto:' + p.email }, p.email)) : null, copy ? h('div', { class: 'cta' }, copy) : null),
  h('div', { class: 'card w4' }, h('h3', {}, 'Profils'), h('div', { class: 'cta' }, external(p.linkedin, 'LinkedIn'), external(p.github, 'GitHub'))),
  h('div', { class: 'card w12' }, h('h3', {}, 'Curriculum vitae'), h('div', { class: 'cta' }, h('a', { class: 'btn', href: site(p.cv), download: '' }, 'Télécharger mon CV'))));

await renderSkills();
await import('./projects.js');
document.querySelectorAll('.bento').forEach(glow);
initNavigation(); initReveal();
