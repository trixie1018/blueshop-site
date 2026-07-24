// Mobile nav toggle
const navToggle = document.getElementById('navToggle');
const siteNav = document.getElementById('siteNav');

if (navToggle && siteNav) {
  navToggle.addEventListener('click', () => {
    const isOpen = siteNav.classList.toggle('is-open');
    navToggle.classList.toggle('is-open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  siteNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      siteNav.classList.remove('is-open');
      navToggle.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// Prevent pinch zoom on mobile browsers
document.addEventListener(
  "touchmove",
  function (event) {
    if (event.touches.length > 1) {
      event.preventDefault();
    }
  },
  { passive: false }
);

// Prevent Safari gesture zoom
document.addEventListener(
  "gesturestart",
  function (event) {
    event.preventDefault();
  }
);

document.addEventListener(
  "gesturechange",
  function (event) {
    event.preventDefault();
  }
);

document.addEventListener(
  "gestureend",
  function (event) {
    event.preventDefault();
  }
);
