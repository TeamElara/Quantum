'use strict';

const maxGates = 6;
const shots = 100;
const gates = [];
const circuit = document.querySelector('#circuit');
const addX = document.querySelector('#add-x');
const addH = document.querySelector('#add-h');
const undo = document.querySelector('#undo');
const reset = document.querySelector('#reset');
const run = document.querySelector('#run');
const resultDetail = document.querySelector('#result-detail');
const countZero = document.querySelector('#count-zero');
const countOne = document.querySelector('#count-one');
const barZero = document.querySelector('#bar-zero');
const barOne = document.querySelector('#bar-one');
const expected = document.querySelector('#expected');

function probabilityOfZero(sequence) {
  // X and H preserve real amplitudes. Square only after applying every gate.
  let zero = 1;
  let one = 0;
  for (const gate of sequence) {
    if (gate === 'X') {
      [zero, one] = [one, zero];
    } else {
      [zero, one] = [(zero + one) * Math.SQRT1_2, (zero - one) * Math.SQRT1_2];
    }
  }
  return Math.round(zero ** 2 * 100) / 100;
}

function renderCircuit() {
  const description = gates.length ? `, then ${gates.join(', ')}` : ' with no gates';
  circuit.setAttribute('aria-label', `Qubit starts in zero${description}, then is measured.`);
  circuit.replaceChildren(...['|0⟩', ...gates, 'M'].map((label, index) => {
    const part = document.createElement('span');
    part.className = 'circuit-part';
    if (index === gates.length + 1) part.classList.add('circuit-end');
    if (index > 0 && index <= gates.length) part.classList.add('circuit-gate');
    part.textContent = label;
    return part;
  }));
  addX.disabled = gates.length === maxGates;
  addH.disabled = gates.length === maxGates;
  undo.disabled = gates.length === 0;
  reset.disabled = gates.length === 0;
  resultDetail.textContent = gates.length === maxGates
    ? 'Circuit full. Undo a gate to add another, or measure the circuit.'
    : 'Run the circuit to sample its outcomes.';
  countZero.textContent = countOne.textContent = '—';
  barZero.value = barOne.value = 0;
  expected.textContent = '';
  // The Bloch sphere in sphere.js follows the circuit.
  document.dispatchEvent(new CustomEvent('circuit:change', { detail: { gates: [...gates] } }));
}

addX.addEventListener('click', () => { gates.push('X'); renderCircuit(); });
addH.addEventListener('click', () => { gates.push('H'); renderCircuit(); });
undo.addEventListener('click', () => { gates.pop(); renderCircuit(); });
reset.addEventListener('click', () => { gates.length = 0; renderCircuit(); });
run.addEventListener('click', () => {
  const probability = probabilityOfZero(gates);
  let zero = 0;
  for (let shot = 0; shot < shots; shot++) {
    if (Math.random() < probability) zero++;
  }
  const one = shots - zero;
  countZero.textContent = barZero.value = zero;
  countOne.textContent = barOne.value = one;
  resultDetail.textContent = `Observed counts from ${shots} runs.`;
  expected.textContent = `Expected probabilities · ${probability * 100}% for 0 and ${(1 - probability) * 100}% for 1.`;
});
renderCircuit();

const challenge = document.querySelector('#challenge');
const feedback = document.querySelector('#feedback');
const guestKey = 'quantum-in-four:first-qubit';
let progressKey;

function renderProgress(complete) {
  document.querySelector('.sim-label').textContent = complete ? 'Quiz passed' : 'Local simulator';
}

function loadProgress() {
  progressKey = activeName ? guestKey + ':' + activeName.toLowerCase() : guestKey;
  try {
    renderProgress(localStorage.getItem(progressKey) === 'complete');
  } catch {
    renderProgress(false);
  }
}

loadProgress();
window.addEventListener('profilechange', () => {
  gates.length = 0;
  renderCircuit();
  challenge.reset();
  feedback.textContent = '';
  loadProgress();
});

challenge.addEventListener('change', () => { feedback.textContent = ''; });
challenge.addEventListener('submit', (event) => {
  event.preventDefault();
  if (new FormData(challenge).get('answer') === 'zero') {
    feedback.textContent = 'Correct. Applying H twice returns the qubit to |0⟩. Try it in the circuit builder.';
    renderProgress(true);
    try { localStorage.setItem(progressKey, 'complete'); } catch { /* Current page still shows completion. */ }
  } else {
    feedback.textContent = 'Try again. Add H twice and compare the result with a circuit that has only one H.';
  }
});

const views = {
  home: document.querySelector('#home'),
  track: document.querySelector('#track-view'),
  lesson: document.querySelector('#lesson-view'),
  daily: document.querySelector('#daily-view'),
  enrol: document.querySelector('#enrol-view'),
  lab: document.querySelector('#lab-view')
};
const courseCards = document.querySelector('#course-cards');
const resourceCards = document.querySelector('#resource-cards');
const pageName = 'Quantum in Four';
const arrowIcon = '<svg class="ico" aria-hidden="true" viewBox="0 0 16 16"><path d="M1.5 8h12M9 3.5 13.5 8 9 12.5"/></svg>';
const plusIcon = '<span class="plus" aria-hidden="true"></span>';
const player = document.querySelector('#player');
const sessionProgress = new Map();

function taskKey(course, week, task) {
  const learner = activeName ? 'profile:' + activeName.toLowerCase() : 'guest';
  return `quantum-in-four:mechanics:${learner}:${course}:${week}:${task}`;
}

function completed(course, week, task) {
  const key = taskKey(course, week, task);
  if (sessionProgress.has(key)) return sessionProgress.get(key);
  try { return localStorage.getItem(key) === 'complete'; }
  catch { return false; }
}

function storeTask(course, week, task, done) {
  const key = taskKey(course, week, task);
  try {
    if (done) localStorage.setItem(key, 'complete');
    else localStorage.removeItem(key);
    sessionProgress.delete(key);
  } catch {
    sessionProgress.set(key, done);
  }
}

function dailyRoute(course, day, lecture = 1) {
  return `#${course.id}/day/${day}/${lecture}`;
}

function lectureDone(course, day, lecture) {
  return completed(course.id, day, `lecture-${lecture}`);
}

function dayProgress(course, day) {
  return dailyCourses[course.id][day - 1].lectures.filter((_, index) => lectureDone(course, day, index + 1)).length;
}

function courseProgress(course) {
  return dailyCourses[course.id].reduce((total, _, index) => total + dayProgress(course, index + 1), 0);
}

function nextLecture(course) {
  for (const [day, { lectures }] of dailyCourses[course.id].entries()) {
    const index = lectures.findIndex((_, lecture) => !lectureDone(course, day + 1, lecture + 1));
    if (index !== -1) return { day: day + 1, lecture: index + 1 };
  }
  return null;
}

const enrolRoute = (course) => `#${course.id}/enroll`;
const lockIcon = '<svg class="ico lock" aria-hidden="true" viewBox="0 0 16 16"><path d="M3.5 7.2h9v6.3h-9zM5.4 7V5a2.6 2.6 0 0 1 5.2 0v2"/></svg>';
const tickIcon = '<svg class="ico" aria-hidden="true" viewBox="0 0 16 16"><path d="m2.5 8.6 3.6 3.5 7.4-8"/></svg>';

function courseRoute(course, week) {
  return '#' + course.id + (week ? '/' + week : '');
}

// The three courses, one under each step. The price is written on the step itself.
function buildCards() {
  courseCards.innerHTML = courses.map((course) => `
    <article class="door ${course.id}">
      <h3><a href="${courseRoute(course)}">${course.level}</a></h3>
      <p>${course.pitch}</p>
      <p class="door-price"><strong>${priceOf(course.id)}</strong> <span>${plans[course.id].length}, four lectures a day</span></p>
      <div class="door-foot"><span class="btn btn-primary" aria-hidden="true"><span data-door="${course.id}">See the course</span>${arrowIcon}</span></div>
    </article>`).join('');
  document.querySelector('.home-map .map-scene').insertAdjacentHTML('beforeend', courses.map((course) => `<span class="on-step" aria-hidden="true">${priceOf(course.id)}</span>`).join(''));
  Roadmap.bindDoors(courseCards.querySelectorAll('.door'));
}

function buildResources(filter) {
  resourceCards.innerHTML = learningResources.filter(item => filter === 'All' || item.level === filter).slice(0, 3).map(item => `
    <article class="resource-card">
      <h3><a href="${item.url}" target="_blank" rel="noopener noreferrer">${item.title}</a><span class="card-meta">${item.provider}</span></h3>
      <p class="resource-about">${item.description}</p>
      <p class="resource-tags">${item.level}</p>
      ${arrowIcon}
    </article>`).join('');
}

function taskList(course, week) {
  return `<div class="task-list">
    <label><input type="checkbox" data-course="${course.id}" data-week="${week}" data-task="read"> Read the lesson</label>
    <label><input type="checkbox" data-course="${course.id}" data-week="${week}" data-task="practice"> Finish the practice</label>
    <span class="quiz-status" data-quiz-course="${course.id}" data-quiz-week="${week}">Quiz pending</span>
  </div>`;
}

/* The course page: the steps, with one part open at a time. roadmap.js places the steps. */
function renderTrack(course, wanted = 0) {
  const { id } = course;
  const plan = plans[id];
  const topics = dailyCourses[id];
  const here = isEnrolled(id);
  const next = nextLecture(course);
  views.track.className = `track-view ${id}`;
  const enrolButton = here
    ? `<a class="btn btn-primary" href="${dailyRoute(course, next?.day ?? 1, next?.lecture ?? 1)}">${next ? `${courseProgress(course) ? 'Continue' : 'Start'} ${topicName(id, next.day)}` : 'Revisit the start'}${arrowIcon}</a>`
    : `<a class="btn btn-primary" href="${enrolRoute(course)}">Enroll now${arrowIcon}</a>`;
  const trial = here ? '' : `<a class="btn btn-quiet" href="${dailyRoute(course, 1, 1)}">Try one lecture before enrolling</a>`;
  const topicRow = (topic, index) => {
    const number = index + 1;
    const done = here && dayProgress(course, number) === 4;
    const inner = `<b>${daysOf(id, number)}</b><span>${escaped(topic.title.replace(/^Month-end/, 'Final'))}</span>${done ? tickIcon : here ? '' : number === 1 ? '<i>Try it</i>' : lockIcon}`;
    return `<li class="topic${done ? ' is-done' : ''}${number === wanted ? ' is-wanted' : ''}">${mayOpen(id, number, 1) ? `<a href="${dailyRoute(course, number)}">${inner}</a>` : `<span class="shut">${inner}<span class="sr-only">, opens when you enroll</span></span>`}</li>`;
  };
  const testRow = (index) => {
    const lesson = course.lessons[index];
    const name = lesson ? `Test ${index + 1}` : 'Final test';
    const about = lesson ? lesson.title : 'Everything, once';
    const inner = `<b>${name}</b><span>${about}</span>`;
    if (!here) return `<p class="test"><span class="shut">${inner}${lockIcon}<span class="sr-only">, opens when you enroll</span></span></p>`;
    return lesson ? `<p class="test"><a href="${courseRoute(course, index + 1)}">${inner}${arrowIcon}</a></p>` : `<p class="test"><span class="shut">${inner}<em>Being prepared</em></span></p>`;
  };
  const span = (from, to) => `Days ${daysOf(id, from).split('–')[0]} to ${daysOf(id, to).split('–').pop()}`;
  views.track.innerHTML = `
    <section class="map track-map" aria-labelledby="track-title">
      <div class="map-intro">
        <h1 id="track-title" tabindex="-1">${course.level}</h1>
        <p class="offer">${plan.length}, ${freeCourse(id) ? 'free' : priceOf(id)}</p>
        <p class="lead">${course.pitch}</p>
        <div class="actions">${enrolButton}${trial}</div>
      </div>
      <div class="map-scene" data-steps>
        <div class="map-tabs" role="tablist" aria-label="Roadmap">
          ${PARTS.map((_, index) => `<button type="button" role="tab" id="step-${index}" aria-controls="part-${index}"><span class="on-step">${partName(id, index)}</span></button>`).join('')}
        </div>
      </div>
      <div class="map-panel">
        ${PARTS.map(([from, to], index) => `<section class="map-part" role="tabpanel" id="part-${index}" aria-labelledby="step-${index}">
          <h2>${partName(id, index)}<span>${span(from, to)}</span></h2>
          <ol start="${from}">${topics.slice(from - 1, to).map((topic, offset) => topicRow(topic, from - 1 + offset)).join('')}</ol>
          ${testRow(index)}
        </section>`).join('')}
      </div>
    </section>
    <section class="section shell split track-more">
      <div class="finish" data-rise>
        <h2 class="big">${here ? 'You’re enrolled.' : freeCourse(id) ? 'Start today. It’s free.' : 'That’s the whole road.'}</h2>
        <p>${here ? 'Your place is saved. Pick up where you stopped.' : freeCourse(id) ? 'All 30 days, every test, no card needed. You only need an account, so your streak has somewhere to live.' : `${plan.length} of lectures, five tests and your daily streak, for ${priceOf(id)}.`}</p>
        <div class="actions">${enrolButton}${trial}</div>
      </div>
      <dl class="facts" data-rise style="--n: 1">
        <div><dt>Length</dt><dd>${plan.days} days, four short lectures a day</dd></div>
        <div><dt>Tests</dt><dd>4 along the way, 1 at the end</dd></div>
        <div><dt>You need</dt><dd>${course.prerequisites}</dd></div>
        <div><dt>You’ll be able to</dt><dd>${course.outcome}</dd></div>
      </dl>
    </section>`;
  Roadmap.enter(course, wanted);
}

/* Enrolling: an account, then a price if there is one, then in. */
function renderEnrol(course) {
  const { id } = course;
  const paid = !freeCourse(id);
  const done = isEnrolled(id);
  views.enrol.className = `player enrol-view ${id}`;
  const step = (state, title, body) => `<li class="${state}"><span class="dot" aria-hidden="true">${state === 'done' ? tickIcon : ''}</span><div><h2>${title}</h2>${body}</div></li>`;
  const account = activeName
    ? step('done', 'Your account', `<p>Signed in as ${escaped(activeName)}.</p>`)
    : step('now', 'Create your account', '<p>It keeps your progress and your streak.</p><div class="actions"><button type="button" class="btn btn-primary" data-account="new">Sign up</button><button type="button" class="btn btn-quiet" data-account="old">I have an account</button></div>');
  const ways = [['upi', 'UPI'], ['card', 'Card'], ['bank', 'Net banking']];
  const pay = !paid
    ? step(activeName ? 'now' : 'later', 'Nothing to pay', '<p>The Beginner course is free, all 30 days of it.</p>')
    : step(activeName ? 'now' : 'later', `Pay ${priceOf(id)}`, `<fieldset class="ways" ${activeName ? '' : 'disabled'}><legend class="sr-only">How would you like to pay?</legend>${ways.map(([key, name], i) => `<label><input type="radio" name="way" value="${key}"${i ? '' : ' checked'}> ${name}</label>`).join('')}</fieldset>
      ${PAYMENTS_LIVE ? '' : '<p class="test-note">Payments aren’t switched on yet. This is a test checkout, so no card details are asked for and no money moves.</p>'}`);
  document.querySelector('#enrol').innerHTML = `
    <div class="player-top"><a class="player-day" href="${courseRoute(course)}">${arrowIcon}<span>${course.level} course</span></a></div>
    <div class="card">
      ${done
        ? `<h1 tabindex="-1">You’re in.</h1><p>${course.level} is open for you, ${escaped(activeName)}. Four lectures a day, starting whenever you like.</p>`
        : `<h1 tabindex="-1">Enroll in ${course.level}</h1><p>${plans[id].length}. ${plans[id].days} days, four short lectures a day.</p><ol class="steps">${account}${pay}</ol>`}
    </div>
    <div class="player-actions">${done
      ? `<a class="btn btn-primary" href="${dailyRoute(course, 1)}">Start ${topicName(id, 1)}</a><a class="btn btn-quiet" href="${courseRoute(course)}">See the roadmap</a>`
      : `<button type="button" class="btn btn-primary" id="enrol-go" ${activeName ? '' : 'disabled'}>${paid ? `Pay ${priceOf(id)}${PAYMENTS_LIVE ? '' : ' (test)'}` : 'Enroll for free'}</button>`}</div>`;
  for (const button of views.enrol.querySelectorAll('[data-account]')) button.addEventListener('click', () => openAccount(button.dataset.account === 'new'));
  document.querySelector('#enrol-go')?.addEventListener('click', (event) => {
    // A real provider's checkout opens here once PAYMENTS_LIVE is true.
    event.currentTarget.disabled = true;
    event.currentTarget.textContent = paid ? 'Checking…' : 'Opening…';
    setTimeout(() => { if (enrol(id)) { renderEnrol(course); views.enrol.querySelector('h1').focus({ preventScroll: true }); } }, paid ? 900 : 350);
  });
  // The galaxy opens a little more with every step
  Scene.shine(done ? 1 : activeName ? 0.6 : 0.25);
}

function escaped(text) {
  return String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

// One thought per paragraph is easier to take in than a block
function sentences(text) {
  return text.split(/(?<=[a-z0-9)²ₙπλ][.?!])\s+(?=[A-Z])/u).map((line, index) => `<p class="line" style="--n: ${index}">${escaped(line)}</p>`).join('');
}

/* The lecture player: one screen, one button. */
const play = { course: null, day: 1, lecture: 1, step: 0, answered: false, steps: [] };
let landAtEnd = false;

function lectureSteps(lectureNumber) {
  const steps = [];
  if (lectureNumber === 1) steps.push('goal');
  steps.push('idea', 'question');
  if (lectureNumber === 4) steps.push('example', 'finish');
  return steps;
}

function renderDaily(course, dayNumber, lectureNumber) {
  Object.assign(play, { course, day: dayNumber, lecture: lectureNumber, steps: lectureSteps(lectureNumber), answered: false });
  // Going back should land where the previous lecture ended, not at its start
  play.step = landAtEnd ? play.steps.indexOf('question') : 0;
  landAtEnd = false;
  views.daily.className = `player ${course.id}`;
  const day = dailyCourses[course.id][dayNumber - 1];
  player.innerHTML = `
    <div class="player-top">
      <a class="player-day" href="${courseRoute(course)}">${arrowIcon}<span>${course.level}, ${topicName(course.id, dayNumber)}</span></a>
      <nav class="player-nav" aria-label="Lectures for ${topicName(course.id, dayNumber)}">
        ${day.lectures.map((item, index) => `<a href="${dailyRoute(course, dayNumber, index + 1)}"${index + 1 === lectureNumber ? ' aria-current="page"' : ''} title="${escaped(item.title)}"><span class="sr-only">Lecture ${index + 1}: ${escaped(item.title)}<span class="lecture-state" data-lecture-course="${course.id}" data-lecture-day="${dayNumber}" data-lecture-index="${index + 1}"></span></span><i></i></a>`).join('')}
      </nav>
      <label class="check"><input type="checkbox" data-course="${course.id}" data-week="${dayNumber}" data-task="lecture-${lectureNumber}"> Done</label>
    </div>
    <article class="card" id="card" aria-live="polite"></article>
    <div class="player-actions">
      <button type="button" class="btn btn-quiet" id="player-back">Back</button>
      <button type="button" class="btn btn-primary" id="player-next"></button>
      <span class="key-hint" aria-hidden="true">or press space</span>
    </div>`;
  document.querySelector('#player-back').addEventListener('click', playBack);
  document.querySelector('#player-next').addEventListener('click', playNext);
  renderStep();
}

// Someone trying the free lecture has reached its end
const trialOver = () => !isEnrolled(play.course.id);

function renderStep() {
  const { course, day, lecture, step, steps, answered } = play;
  const today = dailyCourses[course.id][day - 1];
  const current = today.lectures[lecture - 1];
  const guide = monthlyGuides[course.id][day - 1];
  const media = lectureMedia[`${course.id}/${day}/${lecture}`];
  const kind = steps[step];
  const card = document.querySelector('#card');
  const title = `<h1 tabindex="-1">${escaped(current.title)}</h1>`;
  let label = 'Continue';
  let html = '';
  if (kind === 'goal') {
    html = `<h1 tabindex="-1">${escaped(today.title)}</h1>${sentences(guide.goal)}`;
    label = 'Begin';
  } else if (kind === 'idea') {
    html = `${title}${sentences(current.reading)}
      ${media?.video ? `<video controls preload="metadata" src="${escaped(media.video)}"></video>` : ''}
      ${media?.resources?.length ? `<ul class="media-links">${media.resources.map(resource => `<li><a href="${escaped(resource.url)}">${escaped(resource.title)}</a></li>`).join('')}</ul>` : ''}`;
  } else if (kind === 'question') {
    html = `<h1 tabindex="-1" class="quiet">${escaped(current.title)}</h1><p class="ask">${escaped(current.practice)}</p>
      <div class="reply"${answered ? '' : ' hidden'}><p>${escaped(current.solution)}</p></div>`;
    label = !answered ? 'Show the answer' : trialOver() ? 'Enroll to keep going' : lecture < 4 ? 'Next lecture' : 'Continue';
  } else if (kind === 'example') {
    html = `<h1 tabindex="-1">Today, in one example</h1>${sentences(guide.example)}`;
    label = 'Finish the day';
  } else {
    const total = courseProgress(course);
    const last = day === dailyCourses[course.id].length;
    html = `<h1 tabindex="-1">${topicName(course.id, day)} ${paceOf(course.id) === 1 ? 'is' : 'are'} done.</h1><p>That’s ${total} lectures finished in ${course.level}. ${last ? 'You’ve reached the end of the course.' : `Next up: ${escaped(dailyCourses[course.id][day].title)}.`}</p><p><a class="ref" href="${courseRoute(course)}">See your progress${arrowIcon}</a></p>`;
    label = last ? 'Back to the roadmap' : `Start ${topicName(course.id, day + 1)}`;
  }
  card.innerHTML = html;
  card.dataset.kind = kind;
  document.querySelector('#player-next').textContent = label;
  document.querySelector('#player-back').hidden = step === 0 && lecture === 1 && day === 1;
  // The galaxy lights up as the day goes on, and is whole when all four lectures are done
  const part = { goal: 0, idea: 0.2, question: answered ? 1 : 0.55, example: 1, finish: 1 }[kind];
  Scene.shine((lecture - 1 + part) / 4);
}

function playNext() {
  const { course, day, lecture, step, steps } = play;
  if (steps[step] === 'question') {
    if (!play.answered) {
      play.answered = true;
      storeTask(course.id, day, `lecture-${lecture}`, true);
      const reply = player.querySelector('.reply');
      reply.hidden = false;
      document.querySelector('#player-next').textContent = trialOver() ? 'Enroll to keep going' : lecture < 4 ? 'Next lecture' : 'Continue';
      Scene.shine(lecture / 4);
      refreshProgress();
      return;
    }
    if (trialOver()) { location.hash = enrolRoute(course); return; }
    if (lecture < 4) { location.hash = dailyRoute(course, day, lecture + 1); return; }
  }
  if (step < steps.length - 1) {
    play.step++;
    renderStep();
    player.querySelector('h1').focus({ preventScroll: true });
  } else location.hash = day < dailyCourses[course.id].length ? dailyRoute(course, day + 1) : courseRoute(course);
}

function playBack() {
  const { course, day, lecture, step } = play;
  if (step > 0) {
    play.step--;
    play.answered = false;
    renderStep();
    player.querySelector('h1').focus({ preventScroll: true });
  } else {
    landAtEnd = true;
    location.hash = lecture > 1 ? dailyRoute(course, day, lecture - 1) : dailyRoute(course, day - 1, 4);
  }
}

// Space, Enter and the arrow keys are enough for a whole lecture
document.addEventListener('keydown', (event) => {
  if (views.daily.hidden || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
  if (document.querySelector('dialog[open]')) return;
  const onControl = event.target.closest?.('a, button, input, select, summary, video');
  if (event.key === 'ArrowRight' || (!onControl && (event.key === ' ' || event.key === 'Enter'))) {
    event.preventDefault();
    if (!event.repeat) playNext();
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault();
    if (!event.repeat && !document.querySelector('#player-back').hidden) playBack();
  } else if (event.key === 'Escape' && !onControl) location.hash = courseRoute(play.course);
});

function renderLesson(course, week) {
  const lesson = course.lessons[week - 1];
  views.lesson.innerHTML = `
    <a class="back-link" href="${courseRoute(course)}">${arrowIcon}Course roadmap</a>
    <div class="lesson-layout">
      <nav class="lesson-nav" aria-label="Course tests"><h2>${course.level} roadmap</h2>
        ${course.lessons.map((item, i) => `<a href="${courseRoute(course, i + 1)}"${i + 1 === week ? ' aria-current="page"' : ''}><span>Test ${i + 1}</span>${item.title}</a>`).join('')}
      </nav>
      <article class="lesson-material ${course.id}">
        <p class="course-level">${course.level} · Test ${week} of 4</p>
        <h1 id="lesson-heading" class="big" tabindex="-1">${lesson.title}</h1>
        <p class="lesson-objective">${lesson.objective}</p>
        <section class="part lesson-reading" aria-labelledby="concept-title">
          <h2 id="concept-title">The concept</h2>
          <div class="part-body">${lesson.reading.map(paragraph => `<p>${paragraph}</p>`).join('')}</div>
        </section>
        <section class="part" aria-labelledby="example-title"><h2 id="example-title">Worked example</h2><div class="part-body"><p>${lesson.example}</p></div></section>
        <section class="part" aria-labelledby="practice-title">
          <h2 id="practice-title">Try it yourself</h2>
          <div class="part-body"><p>${lesson.practice}</p>
          <details class="practice-solution"><summary>Show solution ${plusIcon}</summary><p>${lesson.solution}</p></details></div>
        </section>
        <section class="part" aria-labelledby="quiz-title">
          <h2 id="quiz-title">Quick check</h2>
          <form class="challenge lesson-quiz part-body" data-course="${course.id}" data-week="${week}">
            <fieldset><legend>${lesson.question}</legend>
              <div class="answer-options">${lesson.options.map((option, index) => `<label><input type="radio" name="prediction" value="${index}" required> ${option}</label>`).join('')}</div>
              <button type="submit" class="btn btn-primary">Check answer</button>
              <p class="feedback" role="status"></p>
            </fieldset>
          </form>
        </section>
        <section class="part" aria-labelledby="checklist-title"><h2 id="checklist-title">Test ${week} checklist</h2><div class="part-body">${taskList(course, week)}</div></section>
        <nav class="lesson-actions" aria-label="Lesson navigation">
          <a class="btn btn-quiet back" href="${week > 1 ? courseRoute(course, week - 1) : courseRoute(course)}">${week > 1 ? 'Previous test' : 'Roadmap'}</a>
          <a class="btn btn-primary" href="${week < 4 ? courseRoute(course, week + 1) : courseRoute(course)}">${week < 4 ? 'Next test' : 'Review progress'}${arrowIcon}</a>
        </nav>
      </article>
    </div>`;
}

function refreshProgress() {
  for (const course of courses) {
    const label = courseCards.querySelector(`[data-door="${course.id}"]`);
    if (label) label.textContent = isEnrolled(course.id) ? 'Continue' : 'See the course';
  }
  // The first button on the page leads to the free course, or back to where the learner stopped
  const mine = courses.filter((course) => isEnrolled(course.id));
  const furthest = mine.reduce((best, course) => (!best || courseProgress(course) > courseProgress(best) ? course : best), null);
  const heroStart = document.querySelector('#hero-start');
  const spot = furthest && nextLecture(furthest);
  heroStart.href = spot ? dailyRoute(furthest, spot.day, spot.lecture) : courseRoute(furthest ?? courses[0]);
  heroStart.firstElementChild.textContent = spot ? `Continue ${topicName(furthest.id, spot.day)}` : 'Start free';
  document.querySelector('#learner').href = courseRoute(furthest ?? courses[0]);
  for (const input of document.querySelectorAll('[data-task]')) {
    input.checked = completed(input.dataset.course, input.dataset.week, input.dataset.task);
  }
  for (const label of document.querySelectorAll('[data-quiz-course]')) {
    const passed = completed(label.dataset.quizCourse, label.dataset.quizWeek, 'quiz');
    label.textContent = passed ? 'Quiz passed' : 'Quiz pending';
    label.classList.toggle('passed', passed);
  }
  if (!views.daily.hidden) {
    for (const label of views.daily.querySelectorAll('[data-lecture-course]')) {
      const done = completed(label.dataset.lectureCourse, label.dataset.lectureDay, `lecture-${label.dataset.lectureIndex}`);
      label.textContent = done ? ', complete' : '';
      label.closest('a').classList.toggle('is-done', done);
    }
  }
}

function showPage(moveFocus = false) {
  const hash = location.hash.slice(1);
  const route = hash === 'foundations' || hash === 'roadmap' ? 'beginner' : hash;
  const [id, rawWeek, rawDay, rawLecture] = route.split('/');
  const course = courses.find(item => item.id === id);
  const week = /^[1-4]$/.test(rawWeek) ? Number(rawWeek) : 0;
  const day = rawWeek === 'day' && /^([1-9]|[12][0-9]|30)$/.test(rawDay) ? Number(rawDay) : 0;
  const lecture = /^[1-4]$/.test(rawLecture) ? Number(rawLecture) : 1;
  const topic = rawWeek === 'topic' && /^([1-9]|[12][0-9]|30)$/.test(rawDay) ? Number(rawDay) : 0;
  // Lectures and tests open after enrolling. The first lecture is there to try.
  if (course && ((day && !mayOpen(id, day, lecture)) || (week && !isEnrolled(id)))) { location.replace(courseRoute(course)); return; }
  const view = course ? (rawWeek === 'enroll' ? 'enrol' : day ? 'daily' : week ? 'lesson' : 'track') : hash === 'lesson' ? 'lab' : 'home';
  for (const [name, element] of Object.entries(views)) element.hidden = view !== name;
  document.body.dataset.view = view;
  Scene.enter(view);
  Roadmap.page(view);
  setMenuOpen(false);
  if (view === 'track') {
    views.track.dataset.course = course.id;
    renderTrack(course, topic);
  }
  if (view === 'enrol') renderEnrol(course);
  if (view === 'lesson') renderLesson(course, week);
  if (view === 'daily') renderDaily(course, day, lecture);
  const title = view === 'daily' ? dailyCourses[id][day - 1].lectures[lecture - 1].title
    : view === 'lesson' ? course.lessons[week - 1].title : view === 'enrol' ? `Enroll in ${course.level}` : course?.title;
  document.title = title ? `${title} · ${pageName}` : `${pageName} · Learn quantum mechanics`;
  refreshProgress();
  const target = view === 'home' && ['courses', 'how', 'resources'].includes(hash)
    ? document.getElementById(hash) : null;
  if (target) target.scrollIntoView({ behavior: 'instant' });
  else window.scrollTo({ top: 0, behavior: 'instant' });
  // On a phone the topics sit below the steps, so go to the one that was asked for
  if (topic && window.innerWidth <= 820) views.track.querySelector('.is-wanted')?.scrollIntoView({ block: 'center', behavior: 'instant' });
  if (moveFocus && course) views[view].querySelector('h1').focus({ preventScroll: true });
  document.dispatchEvent(new Event('viewchange'));
}

document.addEventListener('change', event => {
  const input = event.target.closest('[data-task]');
  if (!input) return;
  storeTask(input.dataset.course, input.dataset.week, input.dataset.task, input.checked);
  refreshProgress();
});

views.lesson.addEventListener('submit', event => {
  const form = event.target;
  if (!form.matches('.lesson-quiz')) return;
  event.preventDefault();
  const { course: id, week } = form.dataset;
  const course = courses.find(item => item.id === id);
  const lesson = course.lessons[Number(week) - 1];
  const choice = Number(new FormData(form).get('prediction'));
  const correct = choice === lesson.answer;
  const message = form.querySelector('.feedback');
  message.textContent = correct ? `Correct. ${lesson.explanation}` : 'Try again. Review the worked example and make another choice.';
  message.classList.toggle('correct', correct);
  if (correct) {
    storeTask(id, week, 'quiz', true);
    refreshProgress();
  }
});

document.querySelector('#resource-filters').addEventListener('click', event => {
  const button = event.target.closest('[data-filter]');
  if (!button) return;
  for (const filter of event.currentTarget.querySelectorAll('button')) filter.setAttribute('aria-pressed', String(filter === button));
  buildResources(button.dataset.filter);
});

function redraw() {
  if (views.track.hidden && views.enrol.hidden) return;
  const course = courses.find((item) => item.id === location.hash.slice(1).split('/')[0]);
  if (!course) return;
  if (!views.enrol.hidden) renderEnrol(course); else renderTrack(course);
}
window.addEventListener('profilechange', redraw);
window.addEventListener('enrolchange', refreshProgress);

window.addEventListener('profilechange', () => {
  const lessonFeedback = views.lesson.querySelector('.feedback');
  if (lessonFeedback) {
    lessonFeedback.textContent = '';
    views.lesson.querySelector('form').reset();
  }
  refreshProgress();
});
window.addEventListener('storage', refreshProgress);
window.addEventListener('hashchange', () => {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lectureToLecture = !views.daily.hidden && location.hash.includes('/day/');
  if (document.startViewTransition && !still && !lectureToLecture) document.startViewTransition(() => showPage(true));
  else showPage(true);
});

buildCards();
for (const spot of document.querySelectorAll('[data-price]')) spot.textContent = `${priceOf(spot.dataset.price)}, ${plans[spot.dataset.price].length}`;
buildResources('All');
showPage();
