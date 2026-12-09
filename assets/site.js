const header = document.querySelector('.site-header');
const menu = header.querySelector('.menu-toggle');
const nav = header.querySelector('.navigation');
const compact = window.matchMedia('(max-width: 760px)');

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
compact.addEventListener('change', () => setMenu(false));

const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !motion.matches) {
  const reveal = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      reveal.unobserve(entry.target);
      if (!motion.matches) entry.target.classList.add('is-revealing');
    }
  }, { threshold: .12 });
  document.querySelectorAll('[data-reveal]').forEach((item) => reveal.observe(item));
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
