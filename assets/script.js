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

// Contact form -> opens email client (replace with Formspree for direct delivery)
const form = document.getElementById('contact-form');
if (form && !form.getAttribute('action')) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(form);
    const to = document.querySelector('.contact__list a[href^="mailto:"]').href.replace('mailto:', '');
    const subject = encodeURIComponent('Portfolio enquiry from ' + d.get('name'));
    const body = encodeURIComponent(d.get('message') + '\n\n— ' + d.get('name') + ' (' + d.get('email') + ')');
    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
  });
}

document.getElementById('year').textContent = new Date().getFullYear();

/* ===== Hover text animations ===== */
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Split text of [data-split] elements into per-letter spans (keeps nested tags like .gradient)
function splitChars(el) {
  [...el.childNodes].forEach(node => {
    if (node.nodeType === 3) {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(' '); return; }
        const word = document.createElement('span');
        word.style.whiteSpace = 'nowrap'; word.style.display = 'inline-block';
        [...part].forEach(ch => { const c = document.createElement('span'); c.className = 'char'; c.textContent = ch; word.append(c); });
        frag.append(word);
      });
      node.replaceWith(frag);
    } else if (node.nodeType === 1) splitChars(node);
  });
}
document.querySelectorAll('[data-split]').forEach(el => {
  el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
  splitChars(el);
  // neighbours of hovered letter lift slightly -> wave feel
  const chars = [...el.querySelectorAll('.char')];
  chars.forEach((c, i) => {
    c.setAttribute('aria-hidden', 'true');
    c.addEventListener('mouseenter', () => { [chars[i-1], chars[i+1]].forEach(n => n && n.classList.add('near')); });
    c.addEventListener('mouseleave', () => { [chars[i-1], chars[i+1]].forEach(n => n && n.classList.remove('near')); });
  });
});

// Scramble/decode effect on section headings
const glyphs = '!<>-_\\/[]{}—=+*^?#ABCDEFXYZ01';
document.querySelectorAll('.scramble').forEach(el => {
  const original = el.textContent;
  let frame, running = false;
  el.addEventListener('mouseenter', () => {
    if (running || reduceMotion) return;
    running = true;
    const queue = [...original].map((ch, i) => ({ ch, end: 6 + Math.floor(i * 0.9 + Math.random() * 10) }));
    let f = 0;
    const tick = () => {
      let out = '', done = 0;
      queue.forEach(q => {
        if (f >= q.end || q.ch === ' ') { out += q.ch; done++; }
        else out += `<span class="scr">${glyphs[Math.floor(Math.random() * glyphs.length)]}</span>`;
      });
      el.innerHTML = out;
      if (done === queue.length) { el.textContent = original; running = false; return; }
      f++; frame = requestAnimationFrame(tick);
    };
    tick();
  });
});

// Custom cursor ring
const cursor = document.querySelector('.cursor');
if (cursor && matchMedia('(hover: hover)').matches) {
  let x = 0, y = 0, cx = 0, cy = 0;
  addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; cursor.classList.add('on'); });
  document.addEventListener('mouseleave', () => cursor.classList.remove('on'));
  (function loop() { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%,-50%)`; requestAnimationFrame(loop); })();
  document.querySelectorAll('a, button, .card, .char, .scramble').forEach(el => {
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
