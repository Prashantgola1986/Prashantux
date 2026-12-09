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
