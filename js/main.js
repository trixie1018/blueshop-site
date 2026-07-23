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

// Products page — tab switching (visual state only; swap in per-category
// images/data-category filtering once real product photos are available)
const tabButtons = document.querySelectorAll('.product-tabs [role="tab"]');
tabButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    tabButtons.forEach((b) => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-active');
    btn.setAttribute('aria-selected', 'true');
  });
});

// Products page — carousel arrows
const track = document.getElementById('carouselTrack');
const prevBtn = document.getElementById('carouselPrev');
const nextBtn = document.getElementById('carouselNext');

function scrollByCard(direction) {
  if (!track) return;
  const card = track.querySelector('.product-card');
  const gap = parseFloat(getComputedStyle(track).columnGap || '0');
  const amount = card ? card.getBoundingClientRect().width + gap : track.clientWidth;
  track.scrollBy({ left: direction * amount, behavior: 'smooth' });
}

if (prevBtn && nextBtn) {
  prevBtn.addEventListener('click', () => scrollByCard(-1));
  nextBtn.addEventListener('click', () => scrollByCard(1));
}
