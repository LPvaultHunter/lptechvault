const menuButton = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('.nav');

menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!open));
  menuButton.setAttribute('aria-label', open ? 'Abrir menu' : 'Fechar menu');
  siteNav.classList.toggle('is-open', !open);
});

siteNav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Abrir menu');
    siteNav.classList.remove('is-open');
  });
});

document.querySelector('#year').textContent = new Date().getFullYear();

const cards = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const showCard = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  cards.forEach((card) => showCard.observe(card));
} else {
  cards.forEach((card) => card.classList.add('is-visible'));
}

const intro = document.querySelector('.hero');
const siteVideoLayer = document.querySelector('.site-video-bg');
const filmClips = siteVideoLayer ? [...siteVideoLayer.querySelectorAll('video')] : [];
let activeFilm = filmClips[0];
let waitingFilm = filmClips[1];
let filmVisible = false;
let filmSwapping = false;
let filmPrimed = false;
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

if (intro && siteVideoLayer && activeFilm && waitingFilm && !motionPreference.matches && 'IntersectionObserver' in window) {
  const startNextPass = async () => {
    const endingFilm = activeFilm;
    const nextFilm = waitingFilm;
    filmSwapping = true;
    nextFilm.currentTime = 0;

    try {
      await nextFilm.play();
      nextFilm.classList.add('is-active');
      endingFilm.classList.remove('is-active');
      activeFilm = nextFilm;
      waitingFilm = endingFilm;
      window.setTimeout(() => {
        waitingFilm.pause();
        waitingFilm.currentTime = 0;
        filmSwapping = false;
      }, 1120);
    } catch {
      nextFilm.classList.remove('is-active');
      endingFilm.classList.remove('is-active');
      endingFilm.currentTime = 0;
      try {
        await endingFilm.play();
        endingFilm.classList.add('is-active');
      } catch {
        endingFilm.classList.add('is-active');
      }
      filmSwapping = false;
    }
  };

  filmClips.forEach((film) => film.addEventListener('timeupdate', () => {
    if (film !== activeFilm || !filmVisible || filmSwapping || !Number.isFinite(film.duration)) return;
    if (film.duration - film.currentTime <= 1.2) startNextPass();
  }));

  const introWatch = new IntersectionObserver(([entry]) => {
    const showVideo = !entry.isIntersecting;
    siteVideoLayer.classList.toggle('is-visible', showVideo);
    filmVisible = showVideo;
    if (showVideo) {
      if (!filmPrimed) {
        waitingFilm.load();
        filmPrimed = true;
      }
      activeFilm.play().catch(() => {});
    }
    else filmClips.forEach((film) => film.pause());
  }, { threshold: 0 });
  introWatch.observe(intro);
}
