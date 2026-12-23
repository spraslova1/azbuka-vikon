const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const state = { lang: 'uk', type: 0, pack: 0, filter: 'all', profile: 0, page: 'home', order: false, shot: 0 };

const PROFILE = ['REHAU Ecosol-Design 60', 'REHAU Ecosol-Design 70', 'REHAU Synego 80'];

const t = key => I18N[state.lang][key];

function button(label, pressed, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.append(label);
  b.setAttribute('aria-pressed', pressed);
  b.onclick = onClick;
  return b;
}

function price() {
  const locale = { uk: 'uk-UA', ru: 'ru-RU', en: 'en-GB' }[state.lang];
  return `${BALCONIES[state.type].prices[state.pack].toLocaleString(locale)} ${t('uah')}`;
}

function renderChosen() {
  $('#chosen').hidden = !state.order;
  $('#chosen').textContent = `${t('yourChoice')}: ${t(BALCONIES[state.type].id)}, ${t('p' + state.pack)}, ${price()}`;
}

// схематичний розріз профілю: ширина = глибина, перегородки = камери
function renderProfile() {
  const [, depth, chambers] = PROFILES[state.profile];
  $('#profiles').replaceChildren(...PROFILES.map(([name], i) =>
    button(name, i === state.profile, () => { state.profile = i; renderProfile(); $('#profiles').children[i].focus(); })));
  $('#depth').textContent = `${depth} ${t('mm')}`;
  $('#chambers').textContent = chambers;
  if (!$('#section svg')) {
    $('#section').innerHTML = '<svg viewBox="0 0 340 260" aria-hidden="true">' +
      '<rect class="glass" y="10" height="130" fill="#bcd9e6"/><rect class="frame" y="130" height="120" rx="6" fill="#fff" stroke="#2b2e38" stroke-width="4"/>' +
      '<g></g></svg>';
  }
  const width = depth * 3.6, x = (340 - width) / 2;
  const set = (el, a) => Object.entries(a).forEach(([k, v]) => el.style.setProperty(k, v + 'px'));
  set($('#section .frame'), { x, width });
  set($('#section .glass'), { x: x + width * .22, width: width * .56 });
  const cell = (width - 20 - (chambers - 1) * 6) / chambers;
  $('#section g').innerHTML = Array.from({ length: chambers }, (_, i) =>
    `<rect x="${x + 10 + i * (cell + 6)}" y="144" width="${cell}" height="92" rx="3" fill="#e3edf2" stroke="#1f5a6e" stroke-width="2"/>`).join('');
}

function renderCalc() {
  // replaceChildren убирает фокус с кнопки, поэтому запоминаем и возвращаем его
  const active = document.activeElement;
  const box = active && active.closest('#types, #packs, #qtypes');
  const index = box ? [...box.children].indexOf(active) : -1;

  $('#types').replaceChildren(...BALCONIES.map((b, i) => {
    const img = new Image();
    img.src = UP + b.img;
    img.alt = '';
    const card = button(img, i === state.type, () => { state.type = i; renderCalc(); });
    card.append(t(b.id));
    return card;
  }));
  $('#packs').replaceChildren(...PROFILE.map((_, i) =>
    button(t('p' + i), i === state.pack, () => { state.pack = i; renderCalc(); })));
  $('#qtypes').replaceChildren(...BALCONIES.map((b, i) =>
    button(t(b.id), i === state.type, () => { state.type = i; renderCalc(); })));
  $('#qimg').src = UP + BALCONIES[state.type].img;
  $('#qimg').alt = t(BALCONIES[state.type].id);
  if (box) box.children[index]?.focus();

  $('#sum').textContent = $('#qsum').textContent = price();
  renderChosen();
  const rows = [['sProfile', PROFILE[state.pack]], ['sGlass', t('g' + state.pack)], ['sHardware', 'MACO Multi-Trend'], ['sIncluded', t('included')]];
  $('#spec').innerHTML = rows.map(([k, v]) => `<dt>${t(k)}</dt><dd>${v}</dd>`).join('');
}

const shown = () => WORKS.filter(w => state.filter === 'all' || w.type === state.filter);

function showShot(i) {
  const list = shown();
  state.shot = (i + list.length) % list.length;
  $('#zoom img').src = list[state.shot].src;
  $('#zoom img').alt = `${t('workAlt')} ${state.shot + 1}`;
}

function renderGallery() {
  $$('#filters button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === state.filter));
  $('#gallery').replaceChildren(...shown().map((w, i) => {
    const img = new Image();
    img.src = w.src;
    img.alt = `${t('workAlt')} ${i + 1}`;
    img.loading = 'lazy';
    return button(img, false, () => { showShot(i); $('#zoom').showModal(); });
  }));
}

// сторінки: #/prices, #/works тощо — працює кнопка «назад» і пряме посилання
const PAGES = { home: null, prices: 'navPrice', products: 'navProducts', works: 'navWorks', about: 'navAbout', contacts: 'navContacts' };

function setTitle() {
  document.title = PAGES[state.page] ? `${t(PAGES[state.page])} | ${t('brand')}` : t('title');
}

function setMenu(open) {
  $('#nav').classList.toggle('show', open);
  $('#burger').setAttribute('aria-expanded', open);
}

function showPage() {
  const name = location.hash.slice(2);
  state.page = Object.hasOwn(PAGES, name) ? name : 'home';
  $$('.page').forEach(p => { p.hidden = p.dataset.page !== state.page; });
  $$('#nav a').forEach(a => a.getAttribute('href') === '#/' + state.page
    ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if ($('#zoom').open) $('#zoom').close();
  setMenu(false);
  setTitle();
  $('.float').hidden = state.page === 'prices';
  window.scrollTo(0, 0);
}

function route() {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const done = () => { showPage(); $(`[data-page="${state.page}"] h1`).focus({ preventScroll: true }); };
  if (document.startViewTransition && !calm) document.startViewTransition(done).ready.catch(() => {}); // швидкі кліки пропускають анімацію
  else done();
}

function setLang(lang) {
  state.lang = I18N[lang] ? lang : 'uk';
  try { localStorage.setItem('lang', state.lang); } catch {}
  document.documentElement.lang = state.lang;
  $$('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
  $$('[data-alt]').forEach(el => { el.alt = t(el.dataset.alt); });
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === state.lang));
  $$('[data-aria]').forEach(el => el.setAttribute('aria-label', t(el.dataset.aria)));
  setTitle();
  renderCalc();
  renderProfile();
  renderGallery();
}

$$('.lang button').forEach(b => { b.onclick = () => setLang(b.dataset.lang); });
$$('#filters button').forEach(b => { b.onclick = () => { state.filter = b.dataset.f; renderGallery(); }; });
$('#measure').onsubmit = e => { e.preventDefault(); $('#sent').hidden = false; };
$('#zoom').onclick = e => { if (e.target === $('#zoom')) $('#zoom').close(); };
$('#zoom .close').onclick = () => $('#zoom').close();
$('#zoom .prev').onclick = () => showShot(state.shot - 1);
$('#zoom .next').onclick = () => showShot(state.shot + 1);
$('#zoom').onkeydown = e => {
  if (e.key === 'ArrowLeft') showShot(state.shot - 1);
  if (e.key === 'ArrowRight') showShot(state.shot + 1);
};
$('#order').onclick = () => { state.order = true; renderChosen(); location.hash = '#/contacts'; };
$('#burger').onclick = () => setMenu(!$('#nav').classList.contains('show'));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
$('#nav').onclick = e => { if (e.target.closest('a')) setMenu(false); };
window.onhashchange = route;

// вікно на весь екран: саме розчиняється після завантаження, кнопка закриває й відчиняє
const hero = $('.hero');
const toggle = $('.toggle');
const openWindow = open => { hero.classList.toggle('open', open); toggle.setAttribute('aria-pressed', open); };
const auto = setTimeout(openWindow, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1200, true);
toggle.onclick = () => { clearTimeout(auto); openWindow(!hero.classList.contains('open')); };

let saved;
try { saved = localStorage.getItem('lang'); } catch {}
setLang(new URLSearchParams(location.search).get('lang') || saved || 'uk');
showPage();
