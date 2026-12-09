const header = document.querySelector('.site-header');
const menu = header.querySelector('.menu-toggle');
const nav = header.querySelector('.navigation');
const compact = window.matchMedia('(max-width: 760px)');
const compactNavigation = window.matchMedia('(max-width: 900px)');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('is-open', open);
}

header.classList.add('is-enhanced');
menu.hidden = false;
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
compactNavigation.addEventListener('change', () => setMenu(false));

const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const item = entry.target;
      reveal.unobserve(item);
      item.classList.remove('reveal-pending');
      if (motion.matches || item.matches(':focus-within')) continue;
      const finish = () => {
        item.classList.remove('reveal-entering');
        item.removeEventListener('animationend', finish);
        item.removeEventListener('animationcancel', finish);
      };
      item.addEventListener('animationend', finish);
      item.addEventListener('animationcancel', finish);
      item.classList.add('reveal-entering');
    }
  }, { rootMargin: '0px 0px -7% 0px' });
  const items = [...document.querySelectorAll('[data-reveal]')];

  function prepareReveal() {
    reveal.disconnect();
    for (const item of items) item.classList.remove('reveal-pending');
    if (motion.matches) return;
    const belowViewport = items.filter((item) => item.getBoundingClientRect().top >= window.innerHeight);
    for (const item of belowViewport) {
      item.classList.add('reveal-pending');
      reveal.observe(item);
    }
  }

  requestAnimationFrame(prepareReveal);
  motion.addEventListener('change', prepareReveal);
}

const hero = document.querySelector('.hero');
const film = hero?.querySelector('video');
if (film) {
  const control = hero.querySelector('.hero-control button');
  const connection = navigator.connection;
  let inView = false;
  let choice;
  let pending = false;

  function updateControl() {
    control.textContent = film.paused ? 'Play video' : 'Pause video';
    if (!film.paused) film.classList.add('has-frame');
  }

  function shouldPlay() {
    const slow = connection?.saveData || /^(slow-)?2g$|^3g$/.test(connection?.effectiveType || '');
    return inView && !document.hidden && (choice ?? (!motion.matches && !slow));
  }

  async function syncFilm() {
    if (!shouldPlay()) {
      film.pause();
      return;
    }
    if (!film.paused || pending) return;
    pending = true;
    if (!film.getAttribute('src')) film.src = compact.matches ? film.dataset.small : film.dataset.large;
    try {
      await film.play();
    } catch {
      updateControl();
    } finally {
      pending = false;
      if (!shouldPlay()) film.pause();
    }
  }

  control.hidden = false;
  control.addEventListener('click', () => {
    choice = film.paused;
    syncFilm();
  });
  film.addEventListener('playing', updateControl);
  film.addEventListener('pause', updateControl);
  film.addEventListener('error', () => {
    film.hidden = true;
    control.hidden = true;
  });
  document.addEventListener('visibilitychange', syncFilm);
  motion.addEventListener('change', () => {
    choice = undefined;
    syncFilm();
  });
  if ('IntersectionObserver' in window) {
    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= .18;
      syncFilm();
    }, { threshold: .18 });
    visibility.observe(hero);
  } else {
    inView = true;
    syncFilm();
  }
}
