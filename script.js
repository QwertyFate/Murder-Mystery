const CONFIG = {
  startDate: new Date('2026-01-12T00:00:00'),
  firstMetDate: new Date('2025-09-27T00:00:00'),
  partner1Name: 'Justin',
  partner2Name: 'Mara'
};

function updateCounter() {
  const now = new Date();
  const diff = now - CONFIG.startDate;

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');

  if (daysEl) daysEl.textContent = days;
  if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
  if (minutesEl) minutesEl.textContent = String(minutes).padStart(2, '0');
  if (secondsEl) secondsEl.textContent = String(seconds).padStart(2, '0');
}

function initScrollAnimations() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
  );

  document.querySelectorAll('.section').forEach((section) => {
    observer.observe(section);
  });
}

function initTouchInteractions() {
  const cards = document.querySelectorAll('.evidence-card, .timeline-content, .trait');
  
  cards.forEach((card) => {
    card.addEventListener('touchstart', () => {
      card.style.transform = 'scale(0.98)';
    }, { passive: true });

    card.addEventListener('touchend', () => {
      card.style.transform = '';
    }, { passive: true });
  });
}

function initScrollHint() {
  const scrollHint = document.querySelector('.scroll-hint');
  if (!scrollHint) return;

  let hidden = false;

  window.addEventListener('scroll', () => {
    if (!hidden && window.scrollY > 100) {
      scrollHint.style.opacity = '0';
      scrollHint.style.visibility = 'hidden';
      hidden = true;
    }
  }, { passive: true });
}

function createFloatingElement() {
  const elements = ['🔍', '📎', '📑', '🖊️', '🔦'];
  const heart = document.createElement('div');
  heart.innerHTML = elements[Math.floor(Math.random() * elements.length)];
  heart.style.cssText = `
    position: fixed;
    font-size: ${Math.random() * 15 + 12}px;
    left: ${Math.random() * 100}vw;
    bottom: -30px;
    pointer-events: none;
    z-index: 0;
    opacity: 0.4;
    animation: floatUp ${Math.random() * 6 + 10}s linear forwards;
  `;

  document.body.appendChild(heart);
  setTimeout(() => heart.remove(), 16000);
}

function addFloatingStyles() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes floatUp {
      0% {
        transform: translateY(0) rotate(0deg);
        opacity: 0.4;
      }
      100% {
        transform: translateY(-110vh) rotate(${Math.random() > 0.5 ? '' : '-'}180deg);
        opacity: 0;
      }
    }
  `;
  document.head.appendChild(style);
}

function initParallax() {
  const hero = document.querySelector('.hero-content');
  if (!hero) return;

  document.addEventListener('mousemove', (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 10;
    const y = (e.clientY / window.innerHeight - 0.5) * 10;
    hero.style.transform = `translate(${x}px, ${y}px)`;
  }, { passive: true });
}

document.addEventListener('DOMContentLoaded', () => {
  updateCounter();
  setInterval(updateCounter, 1000);

  initScrollAnimations();
  initTouchInteractions();
  initScrollHint();
  addFloatingStyles();
  initParallax();
  initMusicToggle();

  setInterval(createFloatingElement, 4000);
  setTimeout(createFloatingElement, 1000);
  setTimeout(createFloatingElement, 2500);

  console.log('Case File #0112 loaded. Investigation ongoing.');
  console.log('Happy Monthsary, Justin & Mara!');
});

function initMusicToggle() {
  const audio = document.getElementById('bgMusic');
  const toggleBtn = document.getElementById('musicToggle');
  const musicText = toggleBtn.querySelector('.music-text');

  if (!audio || !toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    if (audio.paused) {
      audio.play().then(() => {
        toggleBtn.classList.add('playing');
        musicText.textContent = 'Pause';
      }).catch(err => {
        console.log('Audio play failed:', err);
      });
    } else {
      audio.pause();
      toggleBtn.classList.remove('playing');
      musicText.textContent = 'Play Music';
    }
  });

  audio.addEventListener('ended', () => {
    toggleBtn.classList.remove('playing');
    musicText.textContent = 'Play Music';
  });
}
