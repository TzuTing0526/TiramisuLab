const menuToggle = document.querySelector('.nav-toggle');
const menu = document.querySelector('#site-menu');

menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!open));
  menu.classList.toggle('is-open', !open);
});

menu.addEventListener('click', event => {
  if (!event.target.closest('a')) return;
  menuToggle.setAttribute('aria-expanded', 'false');
  menu.classList.remove('is-open');
});
