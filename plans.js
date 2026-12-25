'use strict';

// What each course costs, how long it runs, and who may open it.
// Change a number here and every page, button and roadmap follows.

const CURRENCY = '₹';
const plans = {
  // `days` is the length of the course. The 30 topics are spread evenly over it.
  beginner: { price: 0, days: 30, length: '1 month' },
  intermediate: { price: 999, days: 60, length: '2 months' },     // placeholder price
  advanced: { price: 1999, days: 120, length: '4 months' },       // placeholder price
};

// No payment provider is connected yet, so the checkout runs in test mode and takes no money.
// Real payments also need a server: anything stored only in the browser can be changed by the visitor.
const PAYMENTS_LIVE = false;

const TOPICS = 30;
const PARTS = [[1, 7], [8, 14], [15, 21], [22, 28], [29, 30]];  // the first four end with a test

const priceOf = (id) => (plans[id].price ? CURRENCY + plans[id].price.toLocaleString('en-IN') : 'Free');
const freeCourse = (id) => !plans[id].price;
const paceOf = (id) => plans[id].days / TOPICS;

// The days a topic covers: "4" in the free course, "7–8" or "13–16" in the longer ones
function daysOf(id, topic) {
  const pace = paceOf(id);
  const first = (topic - 1) * pace + 1;
  return pace === 1 ? String(first) : `${first}–${first + pace - 1}`;
}

function topicName(id, topic) {
  return paceOf(id) === 1 ? `Day ${topic}` : `Days ${daysOf(id, topic)}`;
}

function partName(id, index) {
  if (index === PARTS.length - 1) return 'The finish';
  const pace = paceOf(id);
  if (pace === 1) return `Week ${index + 1}`;
  if (pace === 4) return `Month ${index + 1}`;
  return `Weeks ${index * pace + 1}–${(index + 1) * pace}`;
}

/* ---------- Enrolment, one entry per learner ---------- */
const enrolKey = (id) => `quantum-in-four:enrolled:${activeName.toLowerCase()}:${id}`;

function isEnrolled(id) {
  if (!activeName) return false;
  try { return Boolean(localStorage.getItem(enrolKey(id))); } catch { return false; }
}

function enrol(id) {
  if (!activeName) return false;
  try { localStorage.setItem(enrolKey(id), new Date().toISOString()); } catch { return false; }
  window.dispatchEvent(new Event('enrolchange'));
  return true;
}

// Before enrolling, the first lecture of every course is open
const isTrial = (day, lecture) => day === 1 && lecture === 1;
const mayOpen = (id, day, lecture) => isEnrolled(id) || isTrial(day, lecture);
