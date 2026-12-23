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
  lab: document.querySelector('#lab-view')
};
const courseCards = document.querySelector('#course-cards');
const resourceCards = document.querySelector('#resource-cards');
const taskTypes = ['read', 'practice', 'quiz'];
const pageName = 'Quantum in Four';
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

function weekDone(course, week) {
  return taskTypes.every(task => completed(course, week, task));
}

function courseProgress(course) {
  return course.lessons.filter((_, index) => weekDone(course.id, index + 1)).length;
}

function courseRoute(course, week) {
  return '#' + course.id + (week ? '/' + week : '');
}

function buildCards() {
  courseCards.innerHTML = courses.map(course => `
    <a class="course-card ${course.id}" href="${courseRoute(course)}">
      <div class="card-art"><canvas width="800" height="300" id="${course.id}-art" aria-hidden="true"></canvas></div>
      <div class="course-card-body">
        <p class="course-level">${course.level}</p>
        <h3>${course.title}</h3>
        <p>${course.pitch}</p>
        <div class="course-card-foot">
          <span data-card-progress="${course.id}">4 weeks</span>
          <span class="text-link">View course <span aria-hidden="true">→</span></span>
        </div>
      </div>
    </a>`).join('');
}

function buildResources(filter) {
  resourceCards.innerHTML = learningResources.filter(item => filter === 'All' || item.level === filter).map(item => `
    <article class="resource-card">
      <p class="eyebrow">${item.level} · ${item.provider}</p>
      <h3>${item.title}</h3>
      <p>${item.description}</p>
      <a class="text-link" href="${item.url}" target="_blank" rel="noopener noreferrer">Open resource <span aria-hidden="true">↗</span></a>
    </article>`).join('');
}

function taskList(course, week) {
  return `<div class="task-list">
    <label><input type="checkbox" data-course="${course.id}" data-week="${week}" data-task="read"> Read the lesson</label>
    <label><input type="checkbox" data-course="${course.id}" data-week="${week}" data-task="practice"> Finish the practice</label>
    <span class="quiz-status" data-quiz-course="${course.id}" data-quiz-week="${week}">Quiz pending</span>
  </div>`;
}

function renderTrack(course) {
  views.track.innerHTML = `
    <a class="back-link" href="#courses">← All courses</a>
    <section class="track-overview ${course.id}" aria-labelledby="track-title">
      <div>
        <p class="course-level">${course.level} · Four weeks</p>
        <h1 id="track-title" tabindex="-1">${course.title}</h1>
        <p>${course.pitch}</p>
        <a class="btn btn-primary" id="resume-course" href="${courseRoute(course, 1)}">Start Week 1 <span aria-hidden="true">→</span></a>
      </div>
      <div class="course-info">
        <dl><div><dt>Prerequisites</dt><dd>${course.prerequisites}</dd></div>
        <div><dt>What you’ll learn</dt><dd>${course.outcome}</dd></div></dl>
        <label for="track-progress" id="track-count">0 of 4 weeks complete</label>
        <progress id="track-progress" max="4" value="0"></progress>
      </div>
    </section>
    <section class="roadmap" aria-labelledby="roadmap-title">
      <div class="section-title"><h2 id="roadmap-title">Four-week roadmap</h2><p>Check off reading and practice. Pass the quiz in each lesson to complete the week.</p></div>
      <ol class="weeks">
        ${course.lessons.map((lesson, index) => {
          const week = index + 1;
          return `<li class="week">
            <div class="week-index" aria-hidden="true">0${week}</div>
            <div class="week-body">
              <p class="eyebrow">Week ${week}</p>
              <h3>${lesson.title}</h3>
              <p>${lesson.objective}</p>
              ${taskList(course, week)}
            </div>
            <a class="btn btn-secondary" href="${courseRoute(course, week)}">Open lesson <span class="sr-only">for Week ${week}</span><span aria-hidden="true">→</span></a>
          </li>`;
        }).join('')}
      </ol>
    </section>`;
}

function renderLesson(course, week) {
  const lesson = course.lessons[week - 1];
  views.lesson.innerHTML = `
    <a class="back-link" href="${courseRoute(course)}">← Course roadmap</a>
    <div class="lesson-layout">
      <nav class="lesson-nav" aria-label="Course weeks"><h2>${course.level} roadmap</h2>
        ${course.lessons.map((item, i) => `<a href="${courseRoute(course, i + 1)}"${i + 1 === week ? ' aria-current="page"' : ''}><span>Week ${i + 1}</span>${item.title}</a>`).join('')}
      </nav>
      <article class="lesson-material ${course.id}">
        <p class="course-level">${course.level} · Week ${week} of 4</p>
        <h1 id="lesson-heading" tabindex="-1">${lesson.title}</h1>
        <p class="lesson-objective">${lesson.objective}</p>
        <section class="lesson-reading" aria-labelledby="concept-title">
          <h2 id="concept-title">The concept</h2>
          ${lesson.reading.map(paragraph => `<p>${paragraph}</p>`).join('')}
        </section>
        <section class="lesson-example" aria-labelledby="example-title"><h2 id="example-title">Worked example</h2><p>${lesson.example}</p></section>
        <section class="lesson-practice" aria-labelledby="practice-title">
          <h2 id="practice-title">Try it yourself</h2><p>${lesson.practice}</p>
          <details class="practice-solution"><summary>Show solution</summary><p>${lesson.solution}</p></details>
        </section>
        <form class="challenge lesson-quiz" data-course="${course.id}" data-week="${week}">
          <fieldset><legend>Quick check</legend><p>${lesson.question}</p>
            <div class="answer-options">${lesson.options.map((option, index) => `<label><input type="radio" name="prediction" value="${index}" required> ${option}</label>`).join('')}</div>
          </fieldset>
          <button type="submit" class="btn btn-primary">Check answer</button>
          <p class="feedback" role="status"></p>
        </form>
        <section class="lesson-checklist" aria-labelledby="checklist-title"><h2 id="checklist-title">Week ${week} checklist</h2>${taskList(course, week)}</section>
        <nav class="lesson-actions" aria-label="Lesson navigation">
          <a class="btn btn-secondary" href="${week > 1 ? courseRoute(course, week - 1) : courseRoute(course)}">← ${week > 1 ? 'Previous week' : 'Roadmap'}</a>
          <a class="btn btn-primary" href="${week < 4 ? courseRoute(course, week + 1) : courseRoute(course)}">${week < 4 ? 'Next week' : 'Review progress'} →</a>
        </nav>
      </article>
    </div>`;
}

function refreshProgress() {
  for (const card of courseCards.querySelectorAll('[data-card-progress]')) {
    const course = courses.find(item => item.id === card.dataset.cardProgress);
    const count = courseProgress(course);
    card.textContent = count ? `${count} / 4 weeks complete` : '4 weeks · 4 lessons';
  }
  for (const input of document.querySelectorAll('[data-task]')) {
    input.checked = completed(input.dataset.course, input.dataset.week, input.dataset.task);
  }
  for (const label of document.querySelectorAll('[data-quiz-course]')) {
    const passed = completed(label.dataset.quizCourse, label.dataset.quizWeek, 'quiz');
    label.textContent = passed ? 'Quiz passed' : 'Quiz pending';
    label.classList.toggle('passed', passed);
  }
  const progress = document.querySelector('#track-progress');
  if (!progress || views.track.hidden) return;
  const course = courses.find(item => item.id === views.track.dataset.course);
  const count = courseProgress(course);
  const next = course.lessons.findIndex((_, index) => !weekDone(course.id, index + 1)) + 1;
  progress.value = count;
  document.querySelector('#track-count').textContent = `${count} of 4 weeks complete`;
  const resume = document.querySelector('#resume-course');
  resume.href = courseRoute(course, next || 1);
  resume.textContent = next ? `Open Week ${next} →` : 'Review Week 1 →';
}

function showPage(moveFocus = false) {
  const hash = location.hash.slice(1);
  const route = hash === 'foundations' || hash === 'roadmap' ? 'beginner' : hash;
  const [id, rawWeek] = route.split('/');
  const course = courses.find(item => item.id === id);
  const week = /^[1-4]$/.test(rawWeek) ? Number(rawWeek) : 0;
  const view = course ? (week ? 'lesson' : 'track') : hash === 'lesson' ? 'lab' : 'home';
  for (const [name, element] of Object.entries(views)) element.hidden = view !== name;
  setMenuOpen(false);
  if (view === 'track') {
    views.track.dataset.course = course.id;
    renderTrack(course);
  }
  if (view === 'lesson') renderLesson(course, week);
  document.title = course ? `${week ? course.lessons[week - 1].title : course.title} · ${pageName}` : `${pageName} · Learn quantum mechanics`;
  refreshProgress();
  const target = view === 'home' && ['courses', 'how', 'resources'].includes(hash)
    ? document.getElementById(hash) : null;
  if (target) target.scrollIntoView();
  else window.scrollTo(0, 0);
  if (moveFocus && course) views[view].querySelector('h1').focus({ preventScroll: true });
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

window.addEventListener('profilechange', () => {
  const lessonFeedback = views.lesson.querySelector('.feedback');
  if (lessonFeedback) {
    lessonFeedback.textContent = '';
    views.lesson.querySelector('form').reset();
  }
  refreshProgress();
});
window.addEventListener('storage', refreshProgress);
window.addEventListener('hashchange', () => showPage(true));

buildCards();
buildResources('All');
showPage();
