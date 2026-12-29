'use strict';

const token = location.hash.slice(1);
const projectUrl = globalThis.QuantumConfig?.url;
const validToken = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(token);
const form = document.querySelector('#unsubscribe-form');
const message = document.querySelector('#preferences-status');

if (validToken && projectUrl) {
  form.hidden = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const button = form.querySelector('button');
    button.disabled = true;
    try {
      const response = await fetch(new URL('/functions/v1/course-mail/unsubscribe', projectUrl), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
      if (!response.ok) throw new Error('The request could not be completed');
      form.hidden = true;
      history.replaceState(null, '', location.pathname);
      message.textContent = 'You’re unsubscribed from Day 01 reminders.';
    } catch {
      button.disabled = false;
      message.textContent = 'Could not save your preference. Please try again.';
    }
  });
} else {
  message.textContent = 'Open the unsubscribe link in your Day 01 reminder email.';
}
