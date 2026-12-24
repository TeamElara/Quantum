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
const arrowShape = '<path d="M1 8h13M9 3l5 5-5 5"/>';
const arrowIcon = `<svg class="plain-arrow" aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4">${arrowShape}</svg>`;
const arrowPill = `<span class="arrow" aria-hidden="true">${`<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6">${arrowShape}</svg>`.repeat(2)}</span>`;
const plusIcon = '<span class="plus" aria-hidden="true"></span>';
const courseFields = { beginner: 'states', intermediate: 'gates', advanced: 'pair' };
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

function buildCards() {
  courseCards.innerHTML = courses.map((course, index) => `
    <a class="course-card ${course.id}" href="${courseRoute(course)}">
      <h3>${course.title} <span class="serif">${course.level}</span></h3>
      <div class="media" data-media style="--n: ${index}"><canvas data-field="${courseFields[course.id]}" aria-hidden="true"></canvas></div>
      <p>${course.pitch}</p>
      <p class="course-card-foot"><span data-card-progress="${course.id}">30 days · 120 lectures</span>${arrowIcon}</p>
    </a>`).join('');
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
  views.track.innerHTML = `
    <a class="back-link" href="#courses">${arrowIcon} All courses</a>
    <section class="grid track-overview" aria-labelledby="track-title">
      <h1 id="track-title" class="display" tabindex="-1" data-lines>${course.title} <span class="serif">${course.level}</span></h1>
      <div class="media ${course.id}" data-media><canvas data-field="${courseFields[course.id]}" aria-hidden="true"></canvas></div>
      <div class="track-side">
        <p>${course.pitch}</p>
        <a class="go title" id="resume-course" href="${dailyRoute(course, 1)}"><span>Start Day 1</span> ${arrowPill}</a>
        <dl><div><dt>Prerequisites</dt><dd>${course.prerequisites}</dd></div>
        <div><dt>What you’ll learn</dt><dd>${course.outcome}</dd></div></dl>
        <div class="track-progress"><label for="track-progress" id="track-count">0 of 120 lectures complete</label>
        <progress id="track-progress" max="120" value="0"></progress></div>
      </div>
    </section>
    <section class="section roadmap" aria-labelledby="roadmap-title">
      <div class="head-row"><h2 id="roadmap-title" class="title" data-lines>Your <span class="serif">30-day roadmap</span></h2></div>
      <div class="month-roadmap">
        ${[0, 7, 14, 21, 28].map((start, index) => {
          const end = Math.min(start + 7, days.length);
          const open = (next?.day ?? 1) > start && (next?.day ?? 1) <= end;
          return `<details class="roadmap-block" ${open ? 'open' : ''}>
            <summary><strong>${index === 4 ? 'Final review' : `Week ${index + 1}`}</strong><span>Days ${start + 1}–${end}</span>${plusIcon}</summary>
            <ol start="${start + 1}">${days.slice(start, end).map((day, offset) => {
              const number = start + offset + 1;
              return `<li><a href="${dailyRoute(course, number)}"><span class="day-number">Day ${number}</span><strong>${day.title}</strong><span class="day-progress" data-day="${number}"></span>${arrowIcon}</a></li>`;
            }).join('')}</ol>
          </details>`;
        }).join('')}
      </div>
      <details class="roadmap-block weekly-review"><summary><strong>Weekly review quizzes</strong><span>4 optional reviews</span>${plusIcon}</summary><ol class="weeks">
        ${course.lessons.map((lesson, index) => {
          const week = index + 1;
          return `<li class="week">
            <p class="week-index">Week ${week}</p>
            <div class="week-body">
              <h3>${lesson.title}</h3>
              <p>${lesson.objective}</p>
              ${taskList(course, week)}
              <div class="week-resources" data-week-resources="${week}"></div>
            </div>
            <a class="btn btn-secondary" href="${courseRoute(course, week)}">Open lesson <span class="sr-only">for Week ${week}</span></a>
          </li>`;
        }).join('')}
      </ol></details>
    </section>`;
  setUpWeekLinks(views.track);
}

function escaped(text) {
  return String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function renderDaily(course, dayNumber, lectureNumber) {
  const days = dailyCourses[course.id];
  const day = days[dayNumber - 1];
  const lecture = day.lectures[lectureNumber - 1];
  const guide = monthlyGuides[course.id][dayNumber - 1];
  const key = `${course.id}/${dayNumber}/${lectureNumber}`;
  const media = lectureMedia[key];
  const previous = lectureNumber > 1 ? dailyRoute(course, dayNumber, lectureNumber - 1)
    : dayNumber > 1 ? dailyRoute(course, dayNumber - 1, 4) : courseRoute(course);
  const next = lectureNumber < 4 ? dailyRoute(course, dayNumber, lectureNumber + 1)
    : dayNumber < days.length ? dailyRoute(course, dayNumber + 1) : courseRoute(course);
  const nextLabel = lectureNumber < 4 ? 'Next lecture' : dayNumber < days.length ? 'Next day' : 'Review progress';
  views.daily.innerHTML = `
    <a class="back-link" href="${courseRoute(course)}">${arrowIcon} Course roadmap</a>
    <div class="grid lesson-layout">
      <nav class="lesson-nav daily-nav" aria-label="Lectures for Day ${dayNumber}">
        <h2>Day ${dayNumber} · ${escaped(day.title)}</h2>
        ${day.lectures.map((item, index) => `<a href="${dailyRoute(course, dayNumber, index + 1)}"${index + 1 === lectureNumber ? ' aria-current="page"' : ''}><span>Lecture ${index + 1}<span class="lecture-state" data-lecture-course="${course.id}" data-lecture-day="${dayNumber}" data-lecture-index="${index + 1}"></span></span>${escaped(item.title)}</a>`).join('')}
      </nav>
      <article class="lesson-material ${course.id}">
        <p class="course-level">${course.level} · Day ${dayNumber} of 30 · Lecture ${lectureNumber} of 4</p>
        <h1 class="display" tabindex="-1" data-lines>${escaped(lecture.title)}</h1>
        <section class="part lesson-reading" aria-labelledby="daily-reading"><h2 id="daily-reading">Lecture</h2><div class="part-body"><p data-rise>${escaped(lecture.reading)}</p></div></section>
        <section class="part lesson-practice" aria-labelledby="daily-practice">
          <h2 id="daily-practice">Check your understanding</h2>
          <div class="part-body"><p>${escaped(lecture.practice)}</p>
          <details class="practice-solution"><summary>Show explanation ${plusIcon}</summary><p>${escaped(lecture.solution)}</p></details></div>
        </section>
        <section class="part day-guide" aria-labelledby="daily-guide">
          <h2 id="daily-guide">Day ${dayNumber} guide</h2>
          <div class="part-body"><details ${lectureNumber === 1 ? 'open' : ''}><summary>Goal and worked example ${plusIcon}</summary><p>${escaped(guide.goal)}</p><p>${escaped(guide.example)}</p></details></div>
        </section>
        ${media?.video ? `<section class="part lesson-media"><h2>Animated lecture</h2><div class="part-body"><video controls preload="metadata" src="${escaped(media.video)}"></video></div></section>` : ''}
        ${media?.resources?.length ? `<section class="part lesson-media"><h2>Resources</h2><ul class="part-body">${media.resources.map(resource => `<li><a href="${escaped(resource.url)}">${escaped(resource.title)}</a></li>`).join('')}</ul></section>` : ''}
        <div class="part"><h2>Progress</h2><div class="part-body"><label class="check"><input type="checkbox" data-course="${course.id}" data-week="${dayNumber}" data-task="lecture-${lectureNumber}"> Mark lecture complete</label></div></div>
        <nav class="lesson-actions" aria-label="Lecture navigation">
          <a class="go back" href="${previous}">${arrowPill} ${dayNumber === 1 && lectureNumber === 1 ? 'Roadmap' : 'Previous'}</a>
          <a class="go" href="${next}">${nextLabel} ${arrowPill}</a>
        </nav>
      </article>
    </div>`;
}

function renderLesson(course, week) {
  const lesson = course.lessons[week - 1];
  views.lesson.innerHTML = `
    <a class="back-link" href="${courseRoute(course)}">${arrowIcon} Course roadmap</a>
    <div class="grid lesson-layout">
      <nav class="lesson-nav" aria-label="Course weeks"><h2>${course.level} roadmap</h2>
        ${course.lessons.map((item, i) => `<a href="${courseRoute(course, i + 1)}"${i + 1 === week ? ' aria-current="page"' : ''}><span>Week ${i + 1}</span>${item.title}</a>`).join('')}
      </nav>
      <article class="lesson-material ${course.id}">
        <p class="course-level">${course.level} · Week ${week} of 4</p>
        <h1 id="lesson-heading" class="display" tabindex="-1" data-lines>${lesson.title}</h1>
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
          <a class="go back" href="${week > 1 ? courseRoute(course, week - 1) : courseRoute(course)}">${arrowPill} ${week > 1 ? 'Previous week' : 'Roadmap'}</a>
          <a class="go" href="${week < 4 ? courseRoute(course, week + 1) : courseRoute(course)}">${week < 4 ? 'Next week' : 'Review progress'} ${arrowPill}</a>
        </nav>
      </article>
    </div>`;
}

function refreshProgress() {
  for (const card of courseCards.querySelectorAll('[data-card-progress]')) {
    const course = courses.find(item => item.id === card.dataset.cardProgress);
    const count = courseProgress(course);
    card.textContent = count ? `${count} / 120 lectures complete` : '30 days · 120 lectures';
  }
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
      label.textContent = done ? ' · Complete' : '';
    }
  }
  const progress = document.querySelector('#track-progress');
  if (!progress || views.track.hidden) return;
  const course = courses.find(item => item.id === views.track.dataset.course);
  const count = courseProgress(course);
  const next = nextLecture(course);
  for (const label of views.track.querySelectorAll('[data-day]')) {
    const done = dayProgress(course, Number(label.dataset.day));
    label.textContent = `${done} / 4 complete`;
    label.classList.toggle('passed', done === 4);
  }
  progress.value = count;
  document.querySelector('#track-count').textContent = `${count} of 120 lectures complete`;
  const resume = document.querySelector('#resume-course');
  resume.href = dailyRoute(course, next?.day ?? 1, next?.lecture ?? 1);
  resume.firstElementChild.textContent = next ? `${count ? 'Continue' : 'Start'} Day ${next.day}` : 'Revisit Day 1';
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
  if (target) target.scrollIntoView();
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
  if (document.startViewTransition && !still) document.startViewTransition(() => showPage(true));
  else showPage(true);
});

buildCards();
buildResources('All');
showPage();
