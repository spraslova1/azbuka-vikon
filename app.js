const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const state = { lang: 'uk', type: 0, pack: 0, filter: 'all' };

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

function renderCalc() {
  // replaceChildren убирает фокус с кнопки, поэтому запоминаем и возвращаем его
  const active = document.activeElement;
  const box = active && active.closest('#types, #packs');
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
  if (box) box.children[index]?.focus();

  const locale = { uk: 'uk-UA', ru: 'ru-RU', en: 'en-GB' }[state.lang];
  $('#sum').textContent = `${BALCONIES[state.type].prices[state.pack].toLocaleString(locale)} ${t('uah')}`;
  const rows = [['sProfile', PROFILE[state.pack]], ['sGlass', t('g' + state.pack)], ['sHardware', 'MACO Multi-Trend'], ['sIncluded', t('included')]];
  $('#spec').innerHTML = rows.map(([k, v]) => `<dt>${t(k)}</dt><dd>${v}</dd>`).join('');
}

function renderGallery() {
  $$('#filters button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === state.filter));
  const list = WORKS.filter(w => state.filter === 'all' || w.type === state.filter);
  $('#gallery').replaceChildren(...list.map((w, i) => {
    const img = new Image();
    img.src = w.src;
    img.alt = `${t('workAlt')} ${i + 1}`;
    img.loading = 'lazy';
    return button(img, false, () => { $('#zoom img').src = w.src; $('#zoom img').alt = img.alt; $('#zoom').showModal(); });
  }));
}

function setLang(lang) {
  state.lang = I18N[lang] ? lang : 'uk';
  try { localStorage.setItem('lang', state.lang); } catch {}
  document.documentElement.lang = state.lang;
  document.title = t('title');
  $$('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
  $$('[data-alt]').forEach(el => { el.alt = t(el.dataset.alt); });
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === state.lang));
  $('#profiles').innerHTML =
    `<tr><th>REHAU</th><th>${t('depth')}</th><th>${t('chambers')}</th></tr>` +
    PROFILES.map(([n, d, c]) => `<tr><td>${n}</td><td><i style="width:${d}px"></i>${d} ${t('mm')}</td><td>${c}</td></tr>`).join('');
  $('.window').setAttribute('aria-label', t('winHint'));
  renderCalc();
  renderGallery();
}

$$('.lang button').forEach(b => { b.onclick = () => setLang(b.dataset.lang); });
$$('#filters button').forEach(b => { b.onclick = () => { state.filter = b.dataset.f; renderGallery(); }; });
$('#measure').onsubmit = e => { e.preventDefault(); $('#sent').hidden = false; };
$('#zoom').onclick = e => { if (e.target === $('#zoom')) $('#zoom').close(); };

// окно: при загрузке один раз открывается само, дальше по нажатию
const win = $('.window');
const openWindow = open => { win.classList.toggle('open', open); win.setAttribute('aria-pressed', open); };
const demo = matchMedia('(prefers-reduced-motion: reduce)').matches ? [] :
  [setTimeout(openWindow, 800, true), setTimeout(openWindow, 3200, false)];
const toggleWindow = () => { demo.forEach(clearTimeout); openWindow(!win.classList.contains('open')); };
win.onclick = toggleWindow;
win.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleWindow(); } };

let saved;
try { saved = localStorage.getItem('lang'); } catch {}
setLang(new URLSearchParams(location.search).get('lang') || saved || 'uk');
