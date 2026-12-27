'use strict';

const navigation = document.querySelector('.top-nav');
const menuButton = navigation.querySelector('#sidebar-open');
const menu = navigation.querySelector('[data-toggle-target="toggleable"]');

function setMenuOpen(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('hidden', !open);
}

setMenuOpen(false);

menuButton.addEventListener('click', () => {
  setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true');
});

window.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || event.defaultPrevented) return;
  if (menuButton.getAttribute('aria-expanded') !== 'true') return;
  if (event.target !== document.body && !navigation.contains(event.target)) return;
  setMenuOpen(false);
  menuButton.focus();
});

navigation.addEventListener('click', (event) => {
  if (event.target.closest('.nav-container a, .nav-container button')) setMenuOpen(false);
});
