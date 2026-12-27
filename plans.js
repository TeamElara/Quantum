'use strict';

// Every level follows the same month-long schedule. Prices remain per level.

const CURRENCY = '₹';
const COURSE_DAYS = 30;
const COURSE_LENGTH = '1 month';
const plans = {
  beginner: { price: 0 },
  intermediate: { price: 999 }, // placeholder price
  advanced: { price: 1999 }, // placeholder price
};

// No payment provider is connected yet, so the checkout runs in test mode and takes no money.
// Real payments also need a server: anything stored only in the browser can be changed by the visitor.
const PAYMENTS_LIVE = false;

// Nothing sends email yet. The tick on the enroll page only remembers what the learner chose.
const MAIL_LIVE = false;

const PARTS = [[1, 7], [8, 14], [15, 21], [22, 28], [29, 30]];  // the first four end with a test

const priceOf = (id) => (plans[id].price ? CURRENCY + plans[id].price.toLocaleString('en-IN') : 'Free');
const freeCourse = (id) => !plans[id].price;
const topicName = (day) => `Day ${day}`;
const dayRange = (first, last) => first === last ? topicName(first) : `Days ${first}–${last}`;
const partName = (index) => index === PARTS.length - 1 ? 'Final review' : `Week ${index + 1}`;

/* ---------- Enrolment, one entry per learner ---------- */
const enrolKey = (id) => `quantum-in-four:enrolled:${activeName.toLowerCase()}:${id}`;

function isEnrolled(id) {
  if (cloud) return cloud.isEnrolled(id);
  if (!activeName) return false;
  try { return Boolean(localStorage.getItem(enrolKey(id))); } catch { return false; }
}

async function enrol(id) {
  if (cloud) return freeCourse(id) ? cloud.enrollBeginner() : false;
  if (!activeName) return false;
  try { localStorage.setItem(enrolKey(id), new Date().toISOString()); } catch { return false; }
  window.dispatchEvent(new Event('enrolchange'));
  return true;
}

/* ---------- Email, only for learners who tick the box ---------- */
const mailKey = () => `quantum-in-four:mail:${activeLearnerId()}`;

function mailChoice() {
  if (!activeName) return '';
  try { return localStorage.getItem(mailKey()) ?? ''; } catch { return ''; }
}

function saveMailChoice(address) {
  if (!activeName) return;
  try {
    if (address) localStorage.setItem(mailKey(), address);
    else localStorage.removeItem(mailKey());
  } catch { /* Enrolling works without it. */ }
}

// Signed-in learners can try the first lecture before enrolling.
const isTrial = (day, lecture) => day === 1 && lecture === 1;
const mayOpen = (id, day, lecture) => Boolean(activeName) && (isEnrolled(id) || isTrial(day, lecture));
