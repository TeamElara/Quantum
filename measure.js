'use strict';

// The home page qubit: an equal superposition, measured once per press.
(() => {
  const button = document.querySelector('#measure');
  if (!button) return;
  const reel = button.querySelector('.reel');
  const status = document.querySelector('#measure-status');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const counts = [0, 0];

  button.addEventListener('click', () => {
    const outcome = Math.random() < 0.5 ? 0 : 1;
    counts[outcome]++;
    status.textContent = `Measured ${outcome}. So far: ${counts[0]} × 0, ${counts[1]} × 1.`;

    // Roll a few digits past and land on the outcome.
    const from = reel.lastElementChild.textContent;
    const digits = [from, '1', '0', '1', String(outcome)];
    reel.replaceChildren(...digits.map((digit) => {
      const cell = document.createElement('span');
      cell.textContent = digit;
      return cell;
    }));
    const end = `translateY(-${((digits.length - 1) / digits.length) * 100}%)`;
    reel.getAnimations().forEach((animation) => animation.cancel());
    reel.style.transform = end;
    if (!still.matches) {
      reel.animate([{ transform: 'translateY(0)' }, { transform: end }], { duration: 1100, easing: 'cubic-bezier(.22, 1, .36, 1)' });
    }
  });
})();
