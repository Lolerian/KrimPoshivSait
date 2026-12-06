const marks = ['✳', '◈', '⌁', '◒', '✦', '⊕', '▨', '◉', '✿', '✕', '◎', '◆'];
const cases = [
  ['Мерч для команды', 'Футболки', '✳', '#91a9ff'],
  ['Форма для персонала', 'Рабочие куртки', '◈', '#ff9f5f'],
  ['Текстильные аксессуары', 'Шопперы', '⌁', '#f4edc2'],
  ['Мерч для события', 'Кепки', '◒', '#dbed91'],
  ['Капсула одежды', 'Худи', '✦', '#dda7ff'],
  ['Фирменная символика', 'Нашивки и текстиль', '⊕', '#ff777a'],
  ['Одежда для команды', 'Верхняя одежда', '▨', '#d5ed83'],
  ['Подарочный комплект', 'Упаковка и текстиль', '◉', '#7adfe5', 9],
];
const services = [
  ['MERCH', 'Мерч для команды или ивента', 1],
  ['UNIFORM', 'Корпоративная форма и атрибуты', 2],
  ['SELL', 'Продукция для вашего магазина или бренда', 5],
  ['BLANK', 'Бланковая продукция на склад', 6],
  ['FULL-FILL', 'Ведение селлеров на МП', 9],
];

const $ = (selector) => document.querySelector(selector);
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const isTouch = matchMedia('(hover: none), (pointer: coarse)');
const logos = marks.join('     ');

$('.ticker-track').innerHTML = Array.from({ length: 12 }, () =>
  '<span>БЕСПЛАТНЫЙ ОБРАЗЕЦ　✳　ОФИС В МОСКВЕ　✳　СДЕЛАЙ СТИЛЬ С НАМИ　✳　</span>'
).join('');
$('.strip-marks').innerHTML = marks.map((mark) => '<span>' + mark + '</span>').join('');
function logoRows(count, className) {
  return Array.from({ length: count }, (_, index) => {
    const row = [...marks.slice(index), ...marks.slice(0, index)].join('     ');
    return '<div class="' + className + '"><span>' + (row + '     ').repeat(2) + '</span></div>';
  }).join('');
}
$('.transition-pattern').innerHTML = logoRows(9, 'pattern-row');
$('.wall-marks').innerHTML = logoRows(9, 'pattern-row');
$('.mobile-partners').innerHTML = [logos, [...marks].reverse().join('     '), logos, logos].map((row) =>
  '<div class="logo-track"><span>' + (row + '     ').repeat(2) + '</span><span>' + (row + '     ').repeat(2) + '</span></div>'
).join('');

const hero = $('#hero');
const options = [...document.querySelectorAll('[data-layout-option]')];
function selectLayout(layout) {
  hero.dataset.layout = layout;
  options.forEach((option) => option.setAttribute('aria-pressed', String(option.dataset.layoutOption === layout)));
}
options.forEach((option) => option.addEventListener('click', () => selectLayout(option.dataset.layoutOption)));
if (new URLSearchParams(location.search).get('layout') === 'wall') selectLayout('wall');

const menu = $('.menu-toggle');
const nav = $('#nav');
function closeMenu() {
  nav.classList.remove('is-open');
  menu.setAttribute('aria-expanded', 'false');
}
menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', String(nav.classList.toggle('is-open')));
});
nav.addEventListener('click', (event) => {
  if (event.target.closest('a, button')) closeMenu();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('is-open')) {
    closeMenu();
    menu.focus();
  }
});

const video = $('#reel');
const filmControl = $('#film-control');
function updateVideoControl() {
  filmControl.textContent = video.paused ? '▶' : 'II';
  filmControl.setAttribute('aria-label', video.paused ? 'Воспроизвести видео' : 'Приостановить видео');
}
video.addEventListener('play', updateVideoControl);
video.addEventListener('pause', updateVideoControl);
const playVideo = () => video.play().catch(updateVideoControl);
filmControl.addEventListener('click', () => {
  if (video.paused) playVideo();
  else video.pause();
});
if (!motion.matches) playVideo();
motion.addEventListener('change', (event) => {
  if (event.matches) video.pause();
});

const dialog = $('#modal');
const modalContent = $('#modal-content');
function showDialog(title, html) {
  $('#modal-title').textContent = title;
  modalContent.innerHTML = html;
  if (!dialog.open) dialog.showModal();
}
$('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});

const caseGrid = $('#case-grid');
cases.forEach(([title, detail, mark, tint, photo], index) => {
  const src = 'assets/look-' + (photo ?? index + 1) + '.webp';
  const card = document.createElement('button');
  card.className = 'case-card';
  card.style.setProperty('--mark', tint);
  card.setAttribute('aria-label', 'Открыть пример: ' + title);
  card.innerHTML = '<img loading="lazy" src="' + src + '" alt=""><img class="case-color" loading="lazy" src="' + src + '" alt=""><span class="case-mark" aria-hidden="true">' + mark + '</span><span class="case-copy">' + title + '<b class="diagonal-arrow" aria-hidden="true">→</b></span>';
  card.addEventListener('click', () => showDialog(title, '<img src="' + src + '" alt=""><p>' + detail + ' · Демонстрационный коллаж</p>'));
  caseGrid.append(card);
});
const caseObserver = new IntersectionObserver((entries) => {
  entries.forEach(({ target, isIntersecting }) => {
    target.classList.toggle('is-revealed', isTouch.matches && isIntersecting);
  });
}, { rootMargin: '-23% 0px -23% 0px', threshold: .45 });
[...caseGrid.children].forEach((card) => caseObserver.observe(card));

const serviceTrack = $('#service-track');
serviceTrack.innerHTML = services.map(([title, text, photo]) =>
  '<article class="service-card"><img loading="lazy" src="assets/look-' + photo + '.webp" alt=""><div><h3>' + title + '</h3><p>' + text + '</p></div></article>'
).join('');
const prev = $('#prev');
const next = $('#next');
function updateCarousel() {
  prev.disabled = serviceTrack.scrollLeft < 2;
  next.disabled = serviceTrack.scrollLeft + serviceTrack.clientWidth >= serviceTrack.scrollWidth - 2;
  serviceTrack.dataset.overflow = String(!next.disabled);
}
function shiftCarousel(direction) {
  const step = serviceTrack.children[1].offsetLeft - serviceTrack.children[0].offsetLeft;
  serviceTrack.scrollBy({ left: direction * step, behavior: motion.matches ? 'instant' : 'smooth' });
}
prev.addEventListener('click', () => shiftCarousel(-1));
next.addEventListener('click', () => shiftCarousel(1));
serviceTrack.addEventListener('scroll', updateCarousel, { passive: true });
new ResizeObserver(updateCarousel).observe(serviceTrack);
updateCarousel();

const transition = $('.transition');
const why = $('.why-scroll');
const more = $('.more-ticker');
const moreText = $('.more-text');
const plate = $('.title-plate');
const clampUnit = value => Math.max(0, Math.min(1, value));
const ease = value => value * value * (3 - 2 * value);
let animationPending = false;
function drawTransition() {
  const plateSpace = $('.transition-sticky').offsetHeight - plate.offsetHeight;
  const travel = ease(clampUnit(-transition.getBoundingClientRect().top / Math.max(1, transition.offsetHeight - $('.transition-sticky').offsetHeight)));
  transition.style.setProperty('--plate-y', Math.max(0, plateSpace) * travel + 'px');

  const heading = $('.why-sticky');
  const shrink = ease(clampUnit(-why.getBoundingClientRect().top / Math.max(1, why.offsetHeight - heading.offsetHeight)));
  why.style.setProperty('--why-scale', String(1 - shrink * .48));
  why.style.setProperty('--why-y', (shrink - 1) * 21 + 'svh');

  const { top: moreTop, width: moreWidth } = more.getBoundingClientRect();
  const moreProgress = ease(clampUnit((innerHeight - moreTop) / Math.max(1, innerHeight * .74)));
  const before = moreText.firstElementChild.offsetWidth;
  const end = Math.min(before, Math.max(0, moreText.scrollWidth - moreWidth));
  const from = Math.max(0, before - moreWidth + 4);
  more.style.setProperty('--more-x', -(from + (end - from) * moreProgress) + 'px');
  animationPending = false;
}
function scheduleTransition() {
  if (!motion.matches && !animationPending) {
    animationPending = true;
    requestAnimationFrame(drawTransition);
  }
}
addEventListener('scroll', scheduleTransition, { passive: true });
addEventListener('resize', scheduleTransition);
motion.addEventListener('change', scheduleTransition);
scheduleTransition();

function contactInfo() {
  showDialog('Контакты', '<p>Офис в Москве. Телефон и ссылки на ВК и Telegram появятся после добавления контактов.</p>');
}
document.querySelectorAll('[data-contact]').forEach((button) => button.addEventListener('click', contactInfo));
const products = [
  ['Толстовки', ['Худи', 'Свитшот', 'Бомбер']],
  ['Футболки и поло', ['Футболка', 'Поло', 'Лонгслив']],
  ['Рабочая одежда', ['Жилет', 'Рабочая куртка', 'Фартук']],
  ['Головные уборы', ['Кепка', 'Панама', 'Шапка']],
  ['Сумки', ['Шоппер', 'Сумка-мешок', 'Холщовая сумка']],
  ['Нашивки и этикетки', ['Тканая нашивка', 'Этикетка', 'Вышитый шеврон']],
  ['Упаковка', ['Крафтовая коробка', 'Подарочная коробка', 'Коробка для отправки']],
  ['Сувениры', ['Термостакан', 'Кружка', 'Блокнот']],
];

const steps = [
  ['Мерч за 24 часа', 'Подберём доступную базу и уточним, что можно сделать в срочном формате.', 'look-5.webp'],
  ['Разработка', 'Поможем выбрать изделия, материалы и способ нанесения. Согласуем макет и образец.', 'look-3.webp'],
  ['Пошив', 'Подготовим материалы и сошьём партию по согласованному образцу.', 'location-2-2.webp'],
  ['Брендирование', 'Подберём подходящее нанесение и перенесём дизайн на готовые изделия.', 'location-3-3.webp'],
  ['Упаковка', 'Соберём комплекты и подготовим их к передаче или отправке.', 'look-9.webp'],
  ['Ведение селлеров', 'Обсудим комплектацию, упаковку и подготовку продукции для маркетплейсов.', 'location-3-2.webp'],
];

const locations = [
  ['Офис в Москве', 'Здесь обсуждаем заказ и показываем образцы. Адрес сообщим при записи.', 50, 49],
  ['Производство № 1', 'Показываем, как устроен пошив. Визит нужно согласовать заранее.', 33, 60],
  ['Производство № 2', 'Знакомим с нанесением и упаковкой. Визит нужно согласовать заранее.', 63, 37],
];

const productGrid = $('#product-grid');
products.forEach(([title, variants], index) => {
  const tile = document.createElement('article');
  tile.className = 'product-card';
  tile.innerHTML = `
    <button class="product-art" type="button" aria-label="Сменить изделие в категории «${title}»">
      ${variants.map((_, n) => `<img class="${n === 0 ? 'current' : ''}" loading="lazy" decoding="async" src="assets/product-${index + 1}-${n + 1}.webp" alt="">`).join('')}
    </button>
    <h3>${title}</h3>
    <div class="product-caption"><p>${variants[0]}</p><button type="button" aria-label="Подробнее о категории «${title}»">Подробнее</button></div>
  `;
  const art = tile.querySelector('.product-art');
  const views = [...art.querySelectorAll('img')];
  let active = 0;
  let timer;
  let cleanup;
  function advance() {
    const previous = active;
    active = (active + 1) % variants.length;
    clearTimeout(cleanup);
    views.forEach((view, n) => {
      view.classList.toggle('leaving', n === previous);
      view.classList.toggle('current', n === active);
    });
    art.classList.remove('is-shifting');
    requestAnimationFrame(() => art.classList.add('is-shifting'));
    cleanup = setTimeout(() => views[previous].classList.remove('leaving'), 690);
    tile.querySelector('.product-caption p').textContent = variants[active];
  }
  art.addEventListener('click', advance);
  art.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse' || motion.matches) return;
    timer = setInterval(advance, 1500);
  });
  art.addEventListener('pointerleave', () => clearInterval(timer));
  tile.querySelector('.product-caption button').addEventListener('click', () => {
    showDialog(title, `<div class="product-dialog"><img src="${views[active].getAttribute('src')}" alt="${variants[active]}"><p>${variants.join(' · ')}</p><p><a class="btn blue" href="#enquiry">Обсудить заказ</a></p></div>`);
    modalContent.querySelector('a').addEventListener('click', () => dialog.close());
  });
  productGrid.append(tile);
});
productGrid.insertAdjacentHTML('beforeend', '<div class="more-tile" aria-hidden="true"><span>И МНО<br>ООО</span></div>');

function connectSlider(root, surface, count, render, { loop = false } = {}) {
  const previous = root.querySelector('[data-prev]');
  const nextButton = root.querySelector('[data-next]');
  let index = 0;
  let touchStart;
  function show(target) {
    const updated = loop ? (target + count) % count : Math.min(count - 1, Math.max(0, target));
    if (updated === index) return;
    const direction = target > index ? 1 : -1;
    index = updated;
    update(direction);
  }
  function update(direction) {
    surface.style.setProperty('--entry', direction * 24 + 'px');
    previous.disabled = !loop && index === 0;
    nextButton.disabled = !loop && index === count - 1;
    render(index);
  }
  previous.addEventListener('click', () => show(index - 1));
  nextButton.addEventListener('click', () => show(index + 1));
  root.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(index + (event.key === 'ArrowRight' ? 1 : -1));
  });
  surface.addEventListener('touchstart', event => {
    touchStart = [event.touches[0].clientX, event.touches[0].clientY];
  }, { passive: true });
  surface.addEventListener('touchcancel', () => { touchStart = undefined; });
  surface.addEventListener('touchend', event => {
    if (!touchStart) return;
    const touch = event.changedTouches[0];
    const x = touch.clientX - touchStart[0];
    const y = touch.clientY - touchStart[1];
    touchStart = undefined;
    if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y) * 1.4) show(index + (x < 0 ? 1 : -1));
  }, { passive: true });
  update(0);
  return show;
}

const processTrack = $('#process-track');
const progress = $('#process-progress');
progress.innerHTML = steps.map(([name], n) =>
  `<button type="button" aria-label="Этап ${n + 1}. ${name}"></button>`
).join('');
const goToStep = connectSlider($('[data-slider="process"]'), processTrack, steps.length, index => {
  const [name, description, photo] = steps[index];
  progress.querySelectorAll('button').forEach((button, n) => button.setAttribute('aria-current', String(index === n)));
  processTrack.innerHTML = `
    <article class="process-slide" aria-live="polite">
      <img src="assets/${photo}" alt="" loading="lazy">
      <div class="wrap process-slide-inner"><span class="step-number" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span><div><h3>${name}</h3><p>${description}</p></div></div>
    </article>`;
});
[...progress.children].forEach((button, index) => button.addEventListener('click', () => goToStep(index)));

const offline = $('[data-slider="offline"]');
const offlinePanel = $('#offline-panel');
connectSlider(offline, offlinePanel, locations.length, index => {
  const [name, description, x, y] = locations[index];
  const river = [
    'M-15 80C85 20 112 172 217 169S316 54 456 81',
    'M-15 180C98 232 103 58 193 61S323 168 446 100',
    'M-21 213C76 180 128 89 222 107S345 237 449 167',
  ][index];
  offlinePanel.innerHTML = `
    <article class="location-slide">
      <div class="location-collage" aria-label="Иллюстративные фотографии">
        ${[1, 2, 3].map(n => `<img src="assets/location-${index + 1}-${n}.webp" alt="" loading="lazy">`).join('')}
      <span class="collage-badge">Демо-фото</span></div>
      <div class="location-information"><h3>${name}</h3><p>${description}</p>
        <div class="location-map" role="img" aria-label="Схематичная карта без точного адреса" style="--pin-x:${x}%;--pin-y:${y}%">
          <svg viewBox="0 0 440 270" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <path d="M22 30h89v53H22zM283 188h112v56H283zM292 22h97v42h-97zM40 204h34v48H40z" fill="#dbe5e1"/>
            <g stroke="#d7dded" stroke-width="2" fill="none">
              <path d="M0 50l440 6M0 100l440 15M0 147l440-4M0 197l440 26M0 243l440-6M40 0l32 270M108 0l17 270M173 0l-8 270M228 0l16 270M288 0l-16 270M348 0l-7 270M405 0l-14 270"/>
              <ellipse cx="220" cy="135" rx="150" ry="97"/><ellipse cx="220" cy="135" rx="112" ry="68"/>
            </g>
            <path d="${river}" stroke="#b8cbf4" stroke-width="19" fill="none"/>
            <path d="M0 204L440 47M98 0l223 270" stroke="white" stroke-width="7"/>
          </svg>
          <span class="map-pin" aria-hidden="true">${index + 1}</span><small>Схема · адрес уточняется</small>
        </div>
      </div>
    </article>`;
}, { loop: true });
const offlineHint = new IntersectionObserver(entries => {
  if (!entries.some(entry => entry.isIntersecting)) return;
  if (!motion.matches) offline.querySelector('[data-next]').classList.add('offline-hint');
  offlineHint.disconnect();
}, { threshold: .6 });
offlineHint.observe(offline.querySelector('.offline-heading'));

const documents = {
  details: ['Реквизиты', '<p>Здесь появятся наименование юридического лица или ИП, регистрационные и адресные данные, а также контакты компании.</p><p>Реквизиты для прототипа ожидают подтверждения.</p>'],
  privacy: ['Политика обработки персональных данных', '<p>В этом прототипе формы служат для демонстрации интерфейса. Введённые в них сведения никуда не отправляются.</p><p>Перед подключением заявок здесь будет опубликована политика оператора с его реквизитами, целями и условиями обработки, сроками хранения, сведениями о защите данных и порядком обращений.</p>'],
  consent: ['Согласие на обработку персональных данных', '<p>Это место для отдельного текста согласия к форме заявки. Чекбокс в прототипе показывает, как посетитель сможет выразить согласие.</p><p>Окончательный текст появится после подтверждения оператора и порядка приёма заявок.</p>'],
};
const legalDialog = document.createElement('dialog');
legalDialog.setAttribute('aria-labelledby', 'legal-title');
legalDialog.innerHTML = '<div class="dialog-inner"><button class="close" type="button" aria-label="Закрыть">×</button><h2 id="legal-title"></h2><div class="document-dialog"></div></div>';
document.body.append(legalDialog);
legalDialog.querySelector('.close').addEventListener('click', () => legalDialog.close());
legalDialog.addEventListener('click', event => { if (event.target === legalDialog) legalDialog.close(); });
document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-document]');
  if (!trigger) return;
  const [title, body] = documents[trigger.dataset.document];
  legalDialog.querySelector('h2').textContent = title;
  legalDialog.querySelector('.document-dialog').innerHTML = body;
  legalDialog.showModal();
});

function attachForm(container, detailed = false) {
  container.innerHTML = `
    <form class="enquiry-form" autocomplete="off">
      <label>Имя<input required></label>
      <label>Номер телефона<input type="tel" required></label>
      ${detailed ? '<label>Что хотите заказать?<textarea rows="3"></textarea></label>' : ''}
      <label class="consent-row"><input type="checkbox" required>Даю согласие на обработку персональных данных</label>
      <p class="form-documents"><button class="document-link" type="button" data-document="consent">Текст согласия</button><button class="document-link" type="button" data-document="privacy">Политика обработки данных</button></p>
      <button class="btn blue" type="submit">Отправить заявку</button>
      <p>Демо-форма. Данные не отправляются.</p>
      <p class="form-status" role="status"></p>
    </form>`;
  container.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    event.currentTarget.reset();
    container.querySelector('.form-status').textContent = 'Демо-заявка заполнена. Отправка появится после подключения формы.';
  });
}
document.querySelectorAll('[data-enquiry]').forEach(container => attachForm(container, 'detailed' in container.dataset));
document.querySelectorAll('[data-form]').forEach(button => {
  button.addEventListener('click', () => {
    showDialog(button.dataset.form, '<div class="modal-form"></div><div class="dialog-links"><button type="button" data-channel="Telegram">Написать в ТГ</button><button type="button" data-channel="ВКонтакте">Написать в ВК</button></div>');
    attachForm(modalContent.querySelector('.modal-form'));
    modalContent.querySelector('input').focus();
    modalContent.querySelectorAll('[data-channel]').forEach(link => {
      link.addEventListener('click', () => {
        modalContent.querySelector('.form-status').textContent = 'Ссылка на ' + link.dataset.channel + ' появится после подключения контактов.';
      });
    });
  });
});
document.querySelectorAll('[data-resource]').forEach(button => {
  button.addEventListener('click', () => {
    const isIdeas = button.dataset.resource === 'ideas';
    showDialog(button.textContent, `<p>${isIdeas ? 'Подборка идей' : 'Каталог базы'} появится здесь после подготовки файла.</p>`);
  });
});
