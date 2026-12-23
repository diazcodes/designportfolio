/* ── CUSTOM CURSOR ── */

const cursor = document.getElementById('cursor');
const ring = document.getElementById('cursor-ring');

let mx = 0, my = 0, rx = 0, ry = 0, rot = 0;

document.addEventListener('mousemove', (e) => {
  mx = e.clientX;
  my = e.clientY;
});

(function animateRing() {
  rx += (mx - rx) * 0.13;
  ry += (my - ry) * 0.13;

  const dx = mx - rx;
  const dy = my - ry;
  const speed = Math.sqrt(dx * dx + dy * dy);

  if (speed > 0.2) rot += speed * 1.8;

  cursor.style.left = mx + 'px';
  cursor.style.top = my + 'px';
  ring.style.left = rx + 'px';
  ring.style.top = ry + 'px';
  ring.style.transform = `translate(-50%, -50%) rotate(${rot}deg)`;

  requestAnimationFrame(animateRing);
})();

document.querySelectorAll('a, button, .card, .service-card').forEach(el => {
  el.addEventListener('mouseenter', () => document.body.classList.add('cursor-grow'));
  el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-grow'));
});


/* ── STICKY NAV ── */

window.addEventListener('scroll', () => {
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 60);
});


/* ── SCROLL REVEAL ── */

document.querySelectorAll('.hero .reveal').forEach((el, i) => {
  setTimeout(() => el.classList.add('visible'), 300 + i * 150);
});

const revealObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !entry.target.closest('.hero')) {
      entry.target.classList.add('visible');
      revealObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach(el => {
  if (!el.closest('.hero')) revealObs.observe(el);
});


/* ── ACTIVE NAV ON SCROLL ── */

const navLinks = document.querySelectorAll('.nav-links a');

new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.getAttribute('id');
      navLinks.forEach(a => {
        a.classList.toggle('active', a.getAttribute('href') === '#' + id);
      });
    }
  });
}, { threshold: 0.35 }).observe !== undefined &&
  document.querySelectorAll('section[id], footer[id]').forEach(section => {
    new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach(a => {
            a.classList.toggle('active', a.getAttribute('href') === '#' + id);
          });
        }
      });
    }, { threshold: 0.35 }).observe(section);
  });


/* ── FILTER TABS ── */

const tabs = document.querySelectorAll('.filter-tab');
const cards = document.querySelectorAll('.card');

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');

    const filter = tab.dataset.filter;

    cards.forEach(card => {
      const match = filter === 'all' || card.dataset.category === filter;
      card.style.transition = 'opacity .35s ease, transform .35s ease';
      card.style.opacity = match ? '1' : '0.12';
      card.style.transform = match ? 'scale(1)' : 'scale(0.97)';
      card.style.pointerEvents = match ? 'auto' : 'none';
    });
  });
});


/* ── CARD HOVER DIM SIBLINGS ── */

cards.forEach(card => {
  card.addEventListener('mouseenter', () => {
    cards.forEach(c => {
      if (c !== card) {
        c.style.transition = 'opacity .3s ease';
        c.style.opacity = '0.4';
      }
    });
  });

  card.addEventListener('mouseleave', () => {
    cards.forEach(c => c.style.opacity = '');
  });
});


/* ── CAROUSEL ── */

const overlay = document.getElementById('carouselOverlay');
const track = document.getElementById('carouselTrack');
const dotsWrap = document.getElementById('carouselDots');
const titleEl = document.getElementById('carouselTitle');
const descEl = document.getElementById('carouselDesc');
const closeBtn = document.getElementById('carouselClose');
const prevBtn = document.getElementById('carouselPrev');
const nextBtn = document.getElementById('carouselNext');

let current = 0;
let slides = [];

function buildCarousel(clickedCard) {
  slides = [];
  track.innerHTML = '';
  dotsWrap.innerHTML = '';

  cards.forEach(card => {
    const img = card.querySelector('.card-img');
    const title = card.querySelector('.card-title');
    const desc = card.querySelector('.card-desc');
    slides.push({
      src: img ? img.src : '',
      title: title ? title.textContent.trim() : '',
      desc: desc ? desc.textContent.trim() : '',
      overview: card.dataset.overview || '',
      role: card.dataset.role || '',
      tools: card.dataset.tools || '',
      outcome: card.dataset.outcome || '',
      video: card.dataset.video || '',
      link: card.dataset.link || ''
    });
  });

  const startIndex = Array.from(cards).indexOf(clickedCard);

  slides.forEach((slide, i) => {
    const div = document.createElement('div');
    div.className = 'carousel-slide';
    if (slide.video) {
      const vid = document.createElement('video');
      vid.src = slide.video;
      vid.loop = true;
      vid.muted = true;
      vid.playsInline = true;
      vid.controls = true;
      vid.setAttribute('playsinline', '');
      vid.style.width = '100%';
      vid.style.height = '100%';
      vid.style.objectFit = 'contain';
      vid.style.backgroundColor = '#000';
      div.appendChild(vid);
    } else {
      const img = document.createElement('img');
      img.src = slide.src;
      img.alt = slide.title;
      div.appendChild(img);
    }
    track.appendChild(div);

    const dot = document.createElement('button');
    dot.className = 'carousel-dot';
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  goTo(startIndex, false);
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function goTo(index, animate = true) {
  current = (index + slides.length) % slides.length;
  track.style.transition = animate ? 'transform .45s cubic-bezier(.77,0,.18,1)' : 'none';
  track.style.transform = `translateX(-${current * 100}%)`;
  titleEl.textContent = slides[current].title;
  descEl.textContent = slides[current].desc;

  // pause all videos, play the current one
  track.querySelectorAll('video').forEach(vid => {
    if (vid.parentElement === track.children[current]) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  });

  // populate case study blocks
  const s = slides[current];
  const blocks = [
    { id: 'studyOverview', label: 'Overview',  value: s.overview },
    { id: 'studyRole',     label: 'My Role',   value: s.role },
    { id: 'studyTools',    label: 'Tools Used', value: s.tools },
    { id: 'studyOutcome',  label: 'Outcome',   value: s.outcome }
  ];
  blocks.forEach(b => {
    const el = document.getElementById(b.id);
    if (!el) return;
    el.innerHTML = b.value
      ? `<span class="study-label">${b.label}</span><span class="study-value">${b.value}</span>`
      : '';
  });

  document.querySelectorAll('.carousel-dot').forEach((d, i) => {
    d.classList.toggle('active', i === current);
  });

  // live site link
  const linkEl = document.getElementById('carouselLink');
  if (linkEl) {
    if (s.link) {
      linkEl.href = s.link;
      linkEl.hidden = false;
    } else {
      linkEl.removeAttribute('href');
      linkEl.hidden = true;
    }
  }
}

function closeCarousel() {
  overlay.classList.remove('open');
  document.body.style.overflow = '';
  track.querySelectorAll('video').forEach(vid => vid.pause());
}

cards.forEach(card => {
  card.style.cursor = 'pointer';
  card.addEventListener('click', (e) => {
    e.stopPropagation();
    buildCarousel(card);
  });
});

closeBtn.addEventListener('click', closeCarousel);
prevBtn.addEventListener('click', () => goTo(current - 1));
nextBtn.addEventListener('click', () => goTo(current + 1));

overlay.addEventListener('click', e => {
  if (e.target === overlay) closeCarousel();
});

document.addEventListener('keydown', e => {
  if (!overlay.classList.contains('open')) return;
  if (e.key === 'ArrowRight') goTo(current + 1);
  if (e.key === 'ArrowLeft') goTo(current - 1);
  if (e.key === 'Escape') closeCarousel();
});