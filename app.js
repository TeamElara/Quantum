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
  lab: document.querySelector('#lab-view')
};
const courseCards = document.querySelector('#course-cards');
const resourceCards = document.querySelector('#resource-cards');
const pageName = 'Quantum in Four';
const arrowIcon = '<svg class="ico" aria-hidden="true" viewBox="0 0 16 16"><path d="M1.5 8h12M9 3.5 13.5 8 9 12.5"/></svg>';
const plusIcon = '<span class="plus" aria-hidden="true"></span>';
const trackBody = document.querySelector('#track-body');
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

function courseRoute(course, week) {
  return '#' + course.id + (week ? '/' + week : '');
}

// The three courses stand beside the three lamps at the end of the film.
function buildCards() {
  courseCards.innerHTML = courses.map((course) => `
    <article class="door ${course.id}">
      <h3><a data-start="${course.id}" href="${dailyRoute(course, 1)}" aria-label="${course.level}: start">${course.level}</a></h3>
      <p>${course.pitch}</p>
      <div class="door-foot">
        <span class="btn btn-primary" aria-hidden="true"><span data-start-label="${course.id}">Start Day 1</span>${arrowIcon}</span>
        <a class="ref" href="${courseRoute(course)}">See all 30 days<span class="sr-only"> of ${course.level}</span></a>
      </div>
    </article>`).join('');
  Story.bindDoors(courseCards.querySelectorAll('.door'));
}

// The first lecture, playable on the homepage
function buildSample() {
  const course = courses[0];
  const lecture = dailyCourses[course.id][0].lectures[0];
  document.querySelector('#sample').innerHTML = `
    <h3>${escaped(lecture.title)}</h3>
    ${sentences(lecture.reading)}
    <p class="ask">${escaped(lecture.practice)}</p>
    <button type="button" class="btn btn-primary" id="sample-show">Show the answer</button>
    <div class="reply" id="sample-answer" hidden tabindex="-1"><p>${escaped(lecture.solution)}</p><a class="btn btn-primary" id="sample-next" href="${dailyRoute(course, 1, 2)}">Next lecture${arrowIcon}</a></div>`;
  document.querySelector('#sample-show').addEventListener('click', (event) => {
    event.currentTarget.hidden = true;
    const answer = document.querySelector('#sample-answer');
    answer.hidden = false;
    answer.focus({ preventScroll: true });
  });
  document.querySelector('#sample-next').addEventListener('click', () => storeTask(course.id, 1, 'lecture-1', true));
}

function buildResources(filter) {
  resourceCards.innerHTML = learningResources.filter(item => filter === 'All' || item.level === filter).map(item => `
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

function renderTrack(course) {
  const days = dailyCourses[course.id];
  const next = nextLecture(course);
  views.track.className = `track-view ${course.id}`;
  trackBody.innerHTML = `
    <section class="split track-overview" aria-labelledby="track-title">
      <div>
        <h1 id="track-title" class="big" tabindex="-1">${course.title}</h1>
        <div class="track-progress"><label for="track-progress" id="track-count">0 of 120 lectures complete</label>
        <progress id="track-progress" max="120" value="0"></progress></div>
      </div>
      <div class="split-side">
        <p>${course.pitch}</p>
        <a class="btn btn-primary" id="resume-course" href="${dailyRoute(course, 1)}"><span>Start Day 1</span>${arrowIcon}</a>
        <dl><div><dt>You need</dt><dd>${course.prerequisites}</dd></div>
        <div><dt>You’ll be able to</dt><dd>${course.outcome}</dd></div></dl>
      </div>
    </section>
    <section class="split roadmap" aria-labelledby="roadmap-title">
      <h2 id="roadmap-title" class="mid">30 days, four short lectures each</h2>
      <div class="rows">
        ${[0, 7, 14, 21, 28].map((start, index) => {
          const end = Math.min(start + 7, days.length);
          const open = (next?.day ?? 1) > start && (next?.day ?? 1) <= end;
          return `<details class="roadmap-block" ${open ? 'open' : ''}>
            <summary><strong>${index === 4 ? 'Final review' : `Week ${index + 1}`}</strong><span>Days ${start + 1}–${end}</span>${plusIcon}</summary>
            <ol start="${start + 1}">${days.slice(start, end).map((day, offset) => {
              const number = start + offset + 1;
              return `<li><a href="${dailyRoute(course, number)}"><span class="day-number">${number}</span><strong>${day.title}</strong><span class="day-progress" data-day="${number}"></span></a></li>`;
            }).join('')}</ol>
          </details>`;
        }).join('')}
        <details class="roadmap-block weekly-review"><summary><strong>Weekly review quizzes</strong><span>4 optional reviews</span>${plusIcon}</summary><ol class="weeks">
          ${course.lessons.map((lesson, index) => {
            const week = index + 1;
            return `<li class="week">
              <h3>${lesson.title}</h3>
              <p>${lesson.objective}</p>
              ${taskList(course, week)}
              <div class="week-resources" data-week-resources="${week}"></div>
              <a class="btn btn-quiet" href="${courseRoute(course, week)}">Open lesson <span class="sr-only">for Week ${week}</span></a>
            </li>`;
          }).join('')}
        </ol></details>
      </div>
    </section>`;
  setUpWeekLinks(views.track);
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
      <a class="player-day" href="${courseRoute(course)}">${arrowIcon}<span>${course.level}, Day ${dayNumber}</span></a>
      <nav class="player-nav" aria-label="Lectures for Day ${dayNumber}">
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
    label = !answered ? 'Show the answer' : lecture < 4 ? 'Next lecture' : 'Continue';
  } else if (kind === 'example') {
    html = `<h1 tabindex="-1">Today, in one example</h1>${sentences(guide.example)}`;
    label = 'Finish the day';
  } else {
    const total = courseProgress(course);
    const last = day === dailyCourses[course.id].length;
    html = `<h1 tabindex="-1">Day ${day} is done.</h1><p>That’s ${total} of 120 lectures in ${course.level}. ${last ? 'You’ve reached the end of the month.' : `Next up: ${escaped(dailyCourses[course.id][day].title)}.`}</p><p><a class="ref" href="${courseRoute(course)}">See your progress${arrowIcon}</a></p>`;
    label = last ? 'Review the month' : `Start Day ${day + 1}`;
  }
  card.innerHTML = html;
  card.dataset.kind = kind;
  document.querySelector('#player-next').textContent = label;
  document.querySelector('#player-back').hidden = step === 0 && lecture === 1 && day === 1;
  // The word on the water sharpens as the lecture goes on
  const focus = { goal: 0.2, idea: 0.35, question: answered ? 1 : 0.62, example: 1, finish: 1 }[kind];
  Story.show(kind === 'goal' ? today.title : kind === 'finish' ? `Day ${day}` : current.title, kind === 'goal' ? 0.9 : focus, course.id);
}

function playNext() {
  const { course, day, lecture, step, steps } = play;
  if (steps[step] === 'question') {
    if (!play.answered) {
      play.answered = true;
      storeTask(course.id, day, `lecture-${lecture}`, true);
      const reply = player.querySelector('.reply');
      reply.hidden = false;
      document.querySelector('#player-next').textContent = lecture < 4 ? 'Next lecture' : 'Continue';
      Story.show(dailyCourses[course.id][day - 1].lectures[lecture - 1].title, 1, course.id);
      refreshProgress();
      return;
    }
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
      <nav class="lesson-nav" aria-label="Course weeks"><h2>${course.level} roadmap</h2>
        ${course.lessons.map((item, i) => `<a href="${courseRoute(course, i + 1)}"${i + 1 === week ? ' aria-current="page"' : ''}><span>Week ${i + 1}</span>${item.title}</a>`).join('')}
      </nav>
      <article class="lesson-material ${course.id}">
        <p class="course-level">${course.level} · Week ${week} of 4</p>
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
        <section class="part" aria-labelledby="checklist-title"><h2 id="checklist-title">Week ${week} checklist</h2><div class="part-body">${taskList(course, week)}</div></section>
        <nav class="lesson-actions" aria-label="Lesson navigation">
          <a class="btn btn-quiet back" href="${week > 1 ? courseRoute(course, week - 1) : courseRoute(course)}">${week > 1 ? 'Previous week' : 'Roadmap'}</a>
          <a class="btn btn-primary" href="${week < 4 ? courseRoute(course, week + 1) : courseRoute(course)}">${week < 4 ? 'Next week' : 'Review progress'}${arrowIcon}</a>
        </nav>
      </article>
    </div>`;
}

function refreshProgress() {
  for (const course of courses) {
    const next = nextLecture(course);
    const label = next ? `${courseProgress(course) ? 'Continue' : 'Start'} Day ${next.day}` : 'Revisit Day 1';
    const link = courseCards.querySelector(`[data-start="${course.id}"]`);
    link.href = dailyRoute(course, next?.day ?? 1, next?.lecture ?? 1);
    link.setAttribute('aria-label', `${course.level}: ${label}`);
    courseCards.querySelector(`[data-start-label="${course.id}"]`).textContent = label;
  }
  // The first button on the page always leads to the next unread lecture
  const furthest = courses.reduce((best, course) => (courseProgress(course) > courseProgress(best) ? course : best), courses[0]);
  const heroNext = nextLecture(furthest);
  const heroStart = document.querySelector('#hero-start');
  heroStart.href = dailyRoute(furthest, heroNext?.day ?? 1, heroNext?.lecture ?? 1);
  heroStart.firstElementChild.textContent = courseProgress(furthest) ? `Continue Day ${heroNext?.day ?? 1}` : 'Start Day 1';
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
  const progress = document.querySelector('#track-progress');
  if (!progress || views.track.hidden) return;
  const course = courses.find(item => item.id === views.track.dataset.course);
  const count = courseProgress(course);
  const next = nextLecture(course);
  for (const label of views.track.querySelectorAll('[data-day]')) {
    const done = dayProgress(course, Number(label.dataset.day));
    label.textContent = done === 4 ? 'Done' : done ? `${done} of 4` : '';
    label.classList.toggle('passed', done === 4);
  }
  progress.value = count;
  document.querySelector('#track-count').textContent = `${count} of 120 lectures complete`;
  const resume = document.querySelector('#resume-course');
  resume.href = dailyRoute(course, next?.day ?? 1, next?.lecture ?? 1);
  resume.firstElementChild.textContent = next ? `${count ? 'Continue' : 'Start'} Day ${next.day}` : 'Revisit Day 1';
  // The course name is still rippling at the start and settles once all 120 lectures are done
  Story.show(course.level, 0.88 + 0.12 * (count / 120), course.id);
}

function showPage(moveFocus = false) {
  const hash = location.hash.slice(1);
  const route = hash === 'foundations' || hash === 'roadmap' ? 'beginner' : hash;
  const [id, rawWeek, rawDay, rawLecture] = route.split('/');
  const course = courses.find(item => item.id === id);
  const week = /^[1-4]$/.test(rawWeek) ? Number(rawWeek) : 0;
  const day = rawWeek === 'day' && /^([1-9]|[12][0-9]|30)$/.test(rawDay) ? Number(rawDay) : 0;
  const lecture = /^[1-4]$/.test(rawLecture) ? Number(rawLecture) : 1;
  const view = course ? (day ? 'daily' : week ? 'lesson' : 'track') : hash === 'lesson' ? 'lab' : 'home';
  for (const [name, element] of Object.entries(views)) element.hidden = view !== name;
  document.body.dataset.view = view;
  Story.enter(view);
  setMenuOpen(false);
  if (view === 'track') {
    views.track.dataset.course = course.id;
    renderTrack(course);
  }
  if (view === 'lesson') renderLesson(course, week);
  if (view === 'daily') renderDaily(course, day, lecture);
  const title = view === 'daily' ? dailyCourses[id][day - 1].lectures[lecture - 1].title
    : view === 'lesson' ? course.lessons[week - 1].title : course?.title;
  document.title = title ? `${title} · ${pageName}` : `${pageName} · Learn quantum mechanics`;
  refreshProgress();
  const target = view === 'home' && ['courses', 'how', 'resources'].includes(hash)
    ? document.getElementById(hash) : null;
  if (target) target.scrollIntoView({ behavior: 'instant' });
  else window.scrollTo(0, 0);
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
buildSample();
buildResources('All');
showPage();
