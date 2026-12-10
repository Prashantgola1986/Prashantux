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

// Sparkle trail that follows the cursor
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduceMotion) {
  const cv = document.createElement('canvas');
  cv.className = 'sparkle-canvas';
  cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');
  let w, h, dpr;
  const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); addEventListener('resize', size);
  const colors = ['255,255,255', '165,243,252', '196,181,253'];
  const parts = [];
  let mx = -100, my = -100, sx = -100, sy = -100, last = 0, running = false;
  addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    if (sx < 0) { sx = mx; sy = my; }
    if (!running) { running = true; requestAnimationFrame(tick); }
  });
  function spawn(x, y) {
    parts.push({ x: x + (Math.random() - .5) * 10, y: y + (Math.random() - .5) * 10,
      vx: (Math.random() - .5) * .35, vy: Math.random() * .35 + .05,
      r: Math.random() * 2.4 + 1.6, life: 1, decay: Math.random() * .012 + .014,
      rot: Math.random() * Math.PI, c: colors[(Math.random() * colors.length) | 0] });
  }
  function star(p) {
    const a = p.life * .8, r = p.r * (0.6 + p.life * 0.4);
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.fillStyle = `rgba(${p.c},${a})`; ctx.shadowColor = `rgba(${p.c},${a})`; ctx.shadowBlur = 6;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.quadraticCurveTo(r * .18, r * .18, 0, r * 2); ctx.quadraticCurveTo(-r * .18, r * .18, 0, 0); }
    ctx.fill(); ctx.restore();
  }
  function tick(t) {
    // ease the emitter towards the pointer for a smooth trail
    const px = sx, py = sy;
    sx += (mx - sx) * .25; sy += (my - sy) * .25;
    const dist = Math.hypot(sx - px, sy - py);
    if (dist > .5 && t - last > 28) { spawn(sx, sy); if (dist > 12) spawn((sx + px) / 2, (sy + py) / 2); last = t; }
    ctx.clearRect(0, 0, w, h);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.x += p.vx; p.y += p.vy; p.rot += .02; p.life -= p.decay;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      star(p);
    }
    if (parts.length || dist > .5) requestAnimationFrame(tick); else running = false;
  }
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

/* ===== Hero: slow flight through space with shooting stars ===== */
(() => {
  const cv = document.querySelector('.hero__space');
  if (!cv) return;
  const hero = cv.parentElement, ctx = cv.getContext('2d');
  let w, h, dpr, stars = [], shooters = [], nextShot = 0, visible = true, last = 0, sky;
  const N = () => Math.round(Math.min(160, (w * h) / 8400));
  const tints = ['255,255,255', '200,235,255', '220,205,255'];
  function paintGalaxy() {                 // a still, soft galaxy band drawn once
    sky = document.createElement('canvas'); sky.width = w * dpr; sky.height = h * dpr;
    const g = sky.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.save(); g.translate(w * .5, h * .5); g.rotate(-.35);
    const blobs = [['124,92,255', .10], ['34,211,238', .07], ['236,72,153', .05]];
    for (let i = 0; i < 70; i++) {
      const [c, a] = blobs[i % 3], x = (Math.random() - .5) * w * 1.5, y = (Math.random() - .5) * h * .22, r = 40 + Math.random() * 110;
      const rg = g.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, `rgba(${c},${a})`); rg.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
    }
    for (let i = 0; i < 450; i++) {          // fine star dust along the band
      const x = (Math.random() - .5) * w * 1.5, y = (Math.random() + Math.random() + Math.random() - 1.5) * h * .1;
      g.fillStyle = `rgba(255,255,255,${Math.random() * .35})`; g.fillRect(x, y, .8, .8);
    }
    g.restore();
  }
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = hero.clientWidth; h = hero.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = Array.from({ length: N() }, () => ({ x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 1.1 + .3, c: tints[(Math.random() * 3) | 0], p: Math.random() * 6.283, sp: .0004 + Math.random() * .0009 }));
    paintGalaxy();
  }
  function shoot() {
    const fromLeft = Math.random() < .5;
    shooters.push({ x: fromLeft ? Math.random() * w * .5 : w * .5 + Math.random() * w * .5, y: Math.random() * h * .45,
      vx: (fromLeft ? 1 : -1) * (2 + Math.random() * 1), vy: .9 + Math.random() * .5, life: 1 });
  }
  function frame(t) {
    const dt = Math.min(50, t - (last || t)); last = t;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(sky, 0, 0, w, h);
    for (const st of stars) {                // still stars with a gentle twinkle
      const a = .35 + .55 * (.5 + .5 * Math.sin(st.p + t * st.sp));
      ctx.fillStyle = `rgba(${st.c},${a})`; ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, 6.283); ctx.fill();
    }
    if (t > nextShot) { shoot(); nextShot = t + 5000 + Math.random() * 4000; }
    for (let i = shooters.length - 1; i >= 0; i--) {
      const s = shooters[i]; s.x += s.vx * dt / 16.7; s.y += s.vy * dt / 16.7; s.life -= .0045 * dt / 16.7;
      if (s.life <= 0) { shooters.splice(i, 1); continue; }
      const len = 55, tx = s.x - s.vx * len, ty = s.y - s.vy * len;
      const g = ctx.createLinearGradient(s.x, s.y, tx, ty);
      g.addColorStop(0, `rgba(255,255,255,${.9 * s.life})`); g.addColorStop(.3, `rgba(165,243,252,${.4 * s.life})`); g.addColorStop(1, 'rgba(165,243,252,0)');
      ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(tx, ty); ctx.stroke();
      ctx.fillStyle = `rgba(255,255,255,${s.life})`; ctx.beginPath(); ctx.arc(s.x, s.y, 1.6, 0, 6.283); ctx.fill();
    }
    if (visible) requestAnimationFrame(frame);
  }
  size(); addEventListener('resize', size);
  if (reduceMotion) { last = 0; frame(0); visible = false; return; }   // one still frame of stars
  new IntersectionObserver(([e]) => { const was = visible; visible = e.isIntersecting; if (visible && !was) { last = 0; requestAnimationFrame(frame); } }).observe(hero);
  requestAnimationFrame(frame);
})();

/* Walking caricature: strolls across, stops in the middle to say "Contact me!", turns at the edges */
(() => {
  const stage = document.querySelector('.walker-stage');
  if (!stage) return;
  const el = stage.querySelector('.walker');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bubbleW = () => el.querySelector('.walker__bubble').offsetWidth;
  const range = () => Math.max(0, stage.clientWidth - el.offsetWidth * (innerWidth <= 600 ? .82 : 1) - bubbleW() * (innerWidth <= 600 ? .5 : .75));
  let x = 0, dir = 1, pause = 0, last = 0, visible = false, paused = false;
  const place = () => { el.style.transform = `translateX(${x}px)`; };
  if (reduce) { x = range() / 2; place(); el.classList.add('is-talking'); return; }
  function talk() { el.classList.remove('is-walking'); el.classList.remove('is-talking'); void el.offsetWidth; el.classList.add('is-talking'); pause = 3600; }
  function tick(t) {
    const dt = Math.min(50, t - (last || t)); last = t;
    const R = range(), mid = R / 2;
    if (pause > 0) { pause -= dt; if (pause <= 0) el.classList.add('is-walking'); }
    else {
      const prev = x; x += dir * 0.055 * dt;
      if ((prev - mid) * (x - mid) <= 0 && prev !== mid) { x = mid; talk(); }
      if (x >= R) { x = R; dir = -1; pause = 900; el.classList.remove('is-walking'); }
      if (x <= 0) { x = 0; dir = 1; pause = 900; el.classList.remove('is-walking'); }
    }
    place();
    if (visible) requestAnimationFrame(tick); else paused = true;
  }
  el.classList.add('is-walking');
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && (paused || !last)) { paused = false; last = 0; requestAnimationFrame(tick); } }).observe(stage);
})();
