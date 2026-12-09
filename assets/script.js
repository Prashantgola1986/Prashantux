// Mobile menu
const nav = document.querySelector('.nav');
const toggle = document.querySelector('.nav__toggle');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
});
document.querySelectorAll('.nav__links a').forEach(a =>
  a.addEventListener('click', () => { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', false); })
);

// Nav border on scroll + active link
const sections = document.querySelectorAll('main section[id]');
const links = document.querySelectorAll('.nav__links a:not(.btn)');
const onScroll = () => {
  nav.classList.toggle('scrolled', window.scrollY > 10);
  let current = '';
  sections.forEach(s => { if (window.scrollY >= s.offsetTop - 120) current = s.id; });
  links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + current));
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Reveal on scroll
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// Copy buttons in contact cards
document.querySelectorAll('[data-copy]').forEach(btn => {
  btn.addEventListener('click', async () => {
    const text = btn.dataset.copy;
    try { await navigator.clipboard.writeText(text); }
    catch { const t = document.createElement('textarea'); t.value = text; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); }
    btn.textContent = 'Copied ✓'; btn.classList.add('done');
    setTimeout(() => { btn.textContent = 'Copy'; btn.classList.remove('done'); }, 1800);
  });
});

document.getElementById('year').textContent = new Date().getFullYear();

/* ===== Hover text animations ===== */
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Custom cursor ring
const cursor = document.querySelector('.cursor');
if (cursor && matchMedia('(hover: hover)').matches) {
  let x = 0, y = 0, cx = 0, cy = 0;
  addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; cursor.classList.add('on'); });
  document.addEventListener('mouseleave', () => cursor.classList.remove('on'));
  (function loop() { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%,-50%)`; requestAnimationFrame(loop); })();
  document.querySelectorAll('a, button, .card').forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('big'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('big'));
  });
}

// Magnetic buttons
if (!reduceMotion && matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('.btn').forEach(b => {
    b.addEventListener('mousemove', e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
    });
    b.addEventListener('mouseleave', () => { b.style.transform = ''; });
  });
}

/* ===== Case study pages: reading progress + contents highlight ===== */
const bar = document.querySelector('.progress');
const tocLinks = document.querySelectorAll('.toc a');
if (bar || tocLinks.length) {
  const blocks = [...tocLinks].map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const update = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%';
    let cur = blocks[0];
    blocks.forEach(b => { if (b.getBoundingClientRect().top < 160) cur = b; });
    tocLinks.forEach(a => a.classList.toggle('active', cur && a.getAttribute('href') === '#' + cur.id));
  };
  addEventListener('scroll', update, { passive: true }); update();
}

// Whole case-study card is clickable
document.querySelectorAll('.card[data-href]').forEach(card => {
  const link = card.querySelector('a.link');
  if (!link) return;
  card.style.cursor = 'pointer';
  card.addEventListener('click', e => { if (!e.target.closest('a')) location.href = link.href; });
});

// Lightbox for case study screens
const lb = document.querySelector('.lightbox');
if (lb) {
  const img = lb.querySelector('img');
  const close = () => { lb.hidden = true; img.src = ''; document.body.style.overflow = ''; };
  document.querySelectorAll('[data-lightbox]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); img.src = a.href; img.alt = a.querySelector('img')?.alt || ''; lb.hidden = false; lb.scrollTop = 0; document.body.style.overflow = 'hidden';
  }));
  lb.addEventListener('click', close);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) close(); });
}

// Count-up for hero stats
document.querySelectorAll('.count').forEach(el => {
  if (reduceMotion) return;
  const to = +el.dataset.to; let start = null; el.textContent = '0';
  const step = t => { if (!start) start = t; const p = Math.min((t - start) / 1400, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
  setTimeout(() => requestAnimationFrame(step), 400);
});
