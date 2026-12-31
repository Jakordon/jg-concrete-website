const toggle = document.querySelector('.nav-toggle');
const mobileNav = document.querySelector('.nav-mobile');
if (toggle && mobileNav) {
  toggle.addEventListener('click', () => {
    const open = mobileNav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    if (!open) {
      mobileNav.querySelectorAll('.mobile-acc-btn').forEach((btn) => {
        btn.setAttribute('aria-expanded', 'false');
        const panel = document.getElementById(btn.getAttribute('aria-controls'));
        if (panel) {
          panel.hidden = true;
          panel.classList.remove('open');
        }
      });
    }
  });
  mobileNav.querySelectorAll('.mobile-acc-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const panel = document.getElementById(btn.getAttribute('aria-controls'));
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      if (panel) {
        panel.hidden = !open;
        panel.classList.toggle('open', open);
      }
    });
  });
}

document.querySelectorAll('.nav-links .drop').forEach((drop) => {
  const btn = drop.querySelector('button');
  if (!btn) return;
  const setOpen = (open) => btn.setAttribute('aria-expanded', String(open));
  drop.addEventListener('mouseenter', () => setOpen(true));
  drop.addEventListener('mouseleave', () => setOpen(false));
  drop.addEventListener('focusin', () => setOpen(true));
  drop.addEventListener('focusout', (e) => {
    if (!drop.contains(e.relatedTarget)) setOpen(false);
  });
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    setOpen(open);
    drop.classList.toggle('open', open);
  });
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setOpen(false);
      drop.classList.remove('open');
      btn.blur();
    }
  });
});

const form = document.getElementById('quoteForm');
if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const original = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Sending...';
    try {
      const response = await fetch(form.action, {
        method: form.method,
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) throw new Error('Submission failed');
      btn.textContent = 'Request Sent!';
      btn.style.background = '#1f7a3a';
      btn.style.borderColor = '#1f7a3a';
      setTimeout(() => {
        btn.textContent = original;
        btn.disabled = false;
        btn.style.background = '';
        btn.style.borderColor = '';
        form.reset();
      }, 4000);
    } catch (err) {
      btn.textContent = 'Something went wrong. Please try again';
      btn.style.background = '#a33';
      btn.style.borderColor = '#a33';
      setTimeout(() => {
        btn.textContent = original;
        btn.disabled = false;
        btn.style.background = '';
        btn.style.borderColor = '';
      }, 4000);
    }
  });
}

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

const ba = document.querySelector('[data-ba]');
if (ba) {
  const after = ba.querySelector('.ba-after');
  const handle = ba.querySelector('.ba-handle');
  const setPos = (clientX) => {
    const rect = ba.getBoundingClientRect();
    const pct = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
    after.style.clipPath = `inset(0 0 0 ${pct}%)`;
    handle.style.left = `${pct}%`;
    handle.setAttribute('aria-valuenow', String(Math.round(pct)));
  };
  const start = (e) => {
    const move = (ev) => setPos(ev.touches ? ev.touches[0].clientX : ev.clientX);
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
    move(e);
  };
  handle.addEventListener('pointerdown', start);
  ba.addEventListener('pointerdown', start);
}

const carousel = document.querySelector('[data-reviews]');
if (carousel) {
  const track = carousel.querySelector('[data-review-track]');
  const prev = carousel.querySelector('[data-review-prev]');
  const next = carousel.querySelector('[data-review-next]');
  fetch('data/reviews.json')
    .then((r) => r.json())
    .then((reviews) => {
      if (!Array.isArray(reviews) || reviews.length === 0) {
        track.innerHTML = `
          <article class="review-card">
            <div class="stars" aria-hidden="true">★★★★★</div>
            <p>Read our reviews on Google. The carousel will show verified Google reviews here once they are added to the site.</p>
            <p class="review-meta">From Google</p>
          </article>`;
        return;
      }
      let index = 0;
      const displayName = (name) => {
        const parts = String(name || 'Google reviewer').trim().split(/\s+/);
        if (parts.length === 1) return parts[0];
        return `${parts[0]} ${parts[parts.length - 1].charAt(0).toUpperCase()}.`;
      };
      const render = () => {
        const review = reviews[index];
        const stars = '★'.repeat(Math.max(0, Math.min(5, Number(review.rating) || 0)));
        const town = review.town ? ` · ${review.town}` : '';
        const date = review.date ? ` · ${review.date}` : '';
        const text = review.text || '';
        const long = text.length > 220;
        const shown = long ? `${text.slice(0, 220).trim()}…` : text;
        track.innerHTML = `
          <article class="review-card" aria-live="polite">
            <div class="stars" aria-label="${review.rating} out of 5 stars">${stars}</div>
            <p data-review-text>${escapeHtml(shown)}</p>
            ${long ? '<button type="button" class="text-btn" data-review-more>Read more</button>' : ''}
            <p class="review-meta">${escapeHtml(displayName(review.name))}${escapeHtml(town)}${escapeHtml(date)} · from Google</p>
          </article>`;
        const more = track.querySelector('[data-review-more]');
        if (more) {
          more.addEventListener('click', () => {
            track.querySelector('[data-review-text]').textContent = text;
            more.remove();
          });
        }
      };
      const go = (dir) => {
        index = (index + dir + reviews.length) % reviews.length;
        render();
      };
      prev?.addEventListener('click', () => go(-1));
      next?.addEventListener('click', () => go(1));
      let startX = 0;
      track.addEventListener('touchstart', (e) => { startX = e.changedTouches[0].clientX; }, { passive: true });
      track.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      }, { passive: true });
      render();
      if (reviews.length > 1) setInterval(() => go(1), 7000);
    })
    .catch(() => {
      track.innerHTML = `
        <article class="review-card">
          <p>Read our reviews on Google.</p>
        </article>`;
    });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

const lightbox = document.getElementById('lightbox');
if (lightbox) {
  const images = Array.from(document.querySelectorAll('.lightbox-trigger'));
  const lightboxImg = lightbox.querySelector('.lightbox-img');
  let currentIndex = 0;
  const show = (index) => {
    currentIndex = (index + images.length) % images.length;
    lightboxImg.src = images[currentIndex].src;
    lightboxImg.alt = images[currentIndex].alt;
  };
  images.forEach((img, index) => img.addEventListener('click', () => {
    show(index);
    lightbox.classList.add('open');
  }));
  lightbox.querySelector('.lightbox-prev')?.addEventListener('click', () => show(currentIndex - 1));
  lightbox.querySelector('.lightbox-next')?.addEventListener('click', () => show(currentIndex + 1));
  lightbox.querySelector('.lightbox-close')?.addEventListener('click', () => lightbox.classList.remove('open'));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.classList.remove('open'); });
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') lightbox.classList.remove('open');
    if (e.key === 'ArrowLeft') show(currentIndex - 1);
    if (e.key === 'ArrowRight') show(currentIndex + 1);
  });
}
