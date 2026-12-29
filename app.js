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
  progressKey = activeName ? guestKey + ':' + activeLearnerId() : guestKey;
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
  schedule: document.querySelector('#schedule-view'),
  chapter: document.querySelector('#chapter-view'),
  notes: document.querySelector('#notes-view'),
  login: document.querySelector('#login-view'),
  cloud: document.querySelector('#cloud-view'),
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
  if (cloud) return cloud.completed(course, week, task);
  const key = taskKey(course, week, task);
  if (sessionProgress.has(key)) return sessionProgress.get(key);
  try { return localStorage.getItem(key) === 'complete'; }
  catch { return false; }
}

function storeTask(course, week, task, done) {
  if (cloud) {
    if (done) cloud.markComplete(course, week, task);
    return;
  }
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

const chapterRoute = (course, number) => `#${course.id}/chapter/${number}`;
const reviewRoute = (course) => `#${course.id}/review`;
const roadmapRoute = (course, day) => `#${course.id}/roadmap/${PARTS.findIndex(([first, last]) => day >= first && day <= last) + 1}`;
const fullRoadmapRoute = (course) => `#${course.id}/roadmap`;
const notesRoute = (course, chapter, topic) => `#${course.id}/notes/${chapter}/${topic}`;

function notesLink(course, chapter, topic, title) {
  return `<a class="ref topic-notes-link" href="${notesRoute(course, chapter, topic)}" aria-label="Read notes for ${escaped(title)}">Read notes${arrowIcon}</a>`;
}

// The three courses, one under each step. The price is written on the step itself.
function buildCards() {
  courseCards.innerHTML = courses.map((course) => `
    <article class="door ${course.id}">
      <h3><a href="${courseRoute(course)}">${course.level}</a></h3>
      <p>${course.pitch}</p>
      <p class="door-price"><strong>${priceOf(course.id)}</strong> <span>${COURSE_LENGTH}, four lectures a day</span></p>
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
    <span class="auto-task" data-course="${course.id}" data-week="${week}" data-task="read">Read the lesson to the end</span>
    <span class="auto-task" data-course="${course.id}" data-week="${week}" data-task="practice">Open the practice solution</span>
    <span class="quiz-status" data-quiz-course="${course.id}" data-quiz-week="${week}">Quiz pending</span>
  </div>`;
}

// The four things people ask before they join, in one strip under the steps
const NEEDED = {
  beginner: ['Introductory', 'No prior quantum experience required'],
  intermediate: ['Intermediate', 'Take it after Beginner'],
  advanced: ['Advanced', 'Take it after Intermediate'],
};
const glanceIcon = (paths) => `<svg aria-hidden="true" viewBox="0 0 24 24">${paths}</svg>`;

function glance(course) {
  const facts = [
    [glanceIcon('<path d="M4.6 18.5a9 9 0 1 1 14.8 0zM12 14l4.2-5"/>'), ...NEEDED[course.id]],
    [glanceIcon('<circle cx="12" cy="7.6" r="3.8"/><path d="M4.5 20.2c.5-4 3.5-6 7.5-6s7 2 7.5 6z"/>'), 'Self-paced', 'Progress at your own speed'],
    [glanceIcon('<circle cx="12" cy="12" r="8.8"/><path d="M12 6.8V12l3.6 2.3"/>'), COURSE_LENGTH, 'Four short lectures a day'],
    [glanceIcon('<path d="M5.5 3.5h13v17h-13zM8.6 9.2l1.4 1.4 2.4-2.7M8.6 15.2l1.4 1.4 2.4-2.7M14.6 9.8h1M14.6 15.8h1"/>'), ...(hasQuiz(course.id) ? ['Earn a certificate', 'Pass four tests and a final test'] : ['Weekly tests', 'Four tests and a final self-check'])],
  ];
  return `<section class="shell glance" aria-label="This course at a glance"><ul>${facts.map(([icon, title, line]) => `
    <li>${icon}<div><strong>${title}</strong><p>${line}</p></div></li>`).join('')}</ul></section>`;
}

/* The course page: the steps, with one part open at a time. roadmap.js places the steps. */
const accessDate = new Intl.DateTimeFormat('en', { dateStyle: 'long', timeStyle: 'short' });

function renderTrack(course, wanted = 0, part = -1) {
  const { id } = course;
  const topics = dailyCourses[id];
  const chapters = chapterPlan[id];
  const here = isEnrolled(id);
  const deadline = cloud?.enrollmentDeadline(id);
  const next = nextLecture(course);
  const nextChapter = chapters.findIndex((_, index) => !chapterDone(id, index + 1)) + 1;
  views.track.className = `track-view ${id}`;
  const written = hasNotes(id);
  const enrolButton = here && written
    ? `<a class="btn btn-primary" href="${next ? dailyRoute(course, next.day, next.lecture) : reviewRoute(course)}">${next ? `${next.day === 1 && next.lecture === 1 ? 'Start' : 'Continue'} Day ${next.day}, Lecture ${next.lecture}` : 'Open final review'}${arrowIcon}</a>`
    : here
    ? `<a class="btn btn-primary" href="${nextChapter ? chapterRoute(course, nextChapter) : reviewRoute(course)}">${nextChapter ? `${nextChapter === 1 ? 'Start' : 'Continue to'} Chapter ${nextChapter}` : 'Open final review'}${arrowIcon}</a>`
    : `<a class="btn btn-primary" href="${enrolRoute(course)}">${deadline ? 'View access status' : 'Enroll now'}${arrowIcon}</a>`;
  const practiceButton = here && written ? pdfLink(id) : here
    ? `<a class="btn btn-quiet" href="${dailyRoute(course, next?.day ?? 1, next?.lecture ?? 1)}">${next ? `Practice · ${topicName(next.day)}` : 'Revisit practice'}</a>`
    : `<a class="btn btn-quiet" href="${dailyRoute(course, 1)}">${activeName ? 'Try one lecture before enrolling' : 'Log in to try a lecture'}</a>`;
  const topicRow = (topic, index) => {
    const number = index + 1;
    const done = here && dayProgress(course, number) === 4;
    const inner = `<b>${number}</b><span>${escaped(topic.title.replace(/^Month-end/, 'Final'))}</span>${done ? tickIcon : here ? '' : number === 1 ? '<i>Try it</i>' : lockIcon}`;
    return `<li class="topic${done ? ' is-done' : ''}${number === wanted ? ' is-wanted' : ''}">${here || isTrial(number, 1) ? `<a href="${dailyRoute(course, number)}">${inner}</a>` : `<span class="shut">${inner}<span class="sr-only">, opens when you enroll</span></span>`}</li>`;
  };
  const testRow = (index) => {
    const lesson = course.lessons[index];
    if (!lesson) return '';
    const inner = `<b>Test ${index + 1}</b><span>${escaped(lesson.title)}</span>`;
    if (!here) return `<p class="test"><span class="shut">${inner}${lockIcon}<span class="sr-only">, opens when you enroll</span></span></p>`;
    return `<p class="test"><a href="${courseRoute(course, index + 1)}">${inner}${arrowIcon}</a></p>`;
  };
  const chapterRows = (from, to) => chapters.map((chapter, index) => {
    if (chapter.first > to || chapter.last < from) return '';
    const number = index + 1;
    const days = dayRange(Math.max(from, chapter.first), Math.min(to, chapter.last));
    const done = here && chapterDone(id, number);
    return `<li><a href="${chapterRoute(course, number)}">
      <span><small>Chapter ${number}${chapter.first < from ? ' · continued' : ''} · ${days}</small><strong>${escaped(chapter.title)}</strong></span>
      ${done ? `${tickIcon}<span class="sr-only">Completed</span>` : arrowIcon}
    </a></li>`;
  }).join('');
  views.track.innerHTML = `
    <section class="map track-map" aria-labelledby="track-title">
      <div class="map-intro">
        <h1 id="track-title" tabindex="-1">${course.level}</h1>
        <p class="offer">${COURSE_LENGTH}, ${freeCourse(id) ? 'free' : priceOf(id)}</p>
        <p class="lead">${course.pitch}</p>
        ${deadline ? `<p class="quiet">Access ${here ? 'ends' : 'ended'} ${accessDate.format(deadline)}.</p>` : ''}
        <div class="actions">
          ${enrolButton}
          <a class="btn btn-quiet full-roadmap-link" href="${fullRoadmapRoute(course)}">View full roadmap${arrowIcon}</a>
          ${practiceButton}
        </div>
      </div>
      <div class="map-scene" data-steps>
        <div class="map-tabs" role="tablist" aria-label="Roadmap">
          ${PARTS.map((_, index) => `<button type="button" role="tab" id="step-${index}" aria-controls="part-${index}"><span class="on-step">${partName(index)}</span><span class="step-hint" aria-hidden="true" data-name="${index === PARTS.length - 1 ? 'final review' : partName(index)}"></span></button>`).join('')}
        </div>
      </div>
      <div class="map-panel">
        ${PARTS.map(([from, to], index) => `<section class="map-part" role="tabpanel" id="part-${index}" aria-labelledby="step-${index}"${index !== 0 ? ' hidden' : ''}>
          <h2>${partName(index)}<span>${dayRange(from, to)}</span></h2>
          ${index === PARTS.length - 1
            ? `<ul class="chapter-links"><li><a href="${reviewRoute(course)}"><span><strong>${hasQuiz(id) ? 'Revision' : 'Revision and final self-check'}</strong></span>${arrowIcon}</a></li>
              ${hasQuiz(id) ? `<li><a href="${finalRoute(course)}"><span><strong>Final test</strong></span>${here ? arrowIcon : lockIcon}</a></li><li><a href="${certificateRoute(course)}"><span><strong>Your certificate</strong></span>${here ? arrowIcon : lockIcon}</a></li>` : ''}</ul>`
            : `<ul class="chapter-links">${chapterRows(from, to)}</ul>`}
          <details class="practice-plan"${wanted >= from && wanted <= to ? ' open' : ''}>
            <summary>${written ? 'Day by day' : 'Daily practice lectures'}</summary>
            <ol start="${from}">${topics.slice(from - 1, to).map((topic, offset) => topicRow(topic, from - 1 + offset)).join('')}</ol>
          </details>
          ${testRow(index)}
        </section>`).join('')}
      </div>
    </section>
    ${glance(course)}
    <section class="section shell split checklist" id="checklist" aria-labelledby="checklist-title"></section>
    <section class="section shell split track-more">
      <div class="finish" data-rise>
        <h2 class="big">${here ? 'You’re enrolled.' : freeCourse(id) ? 'Start today. It’s free.' : 'That’s the whole road.'}</h2>
        <p>${here ? 'Your place is saved. Pick up where you stopped.' : `Study ${chapters.length} chapters over four weeks, then use Days 29–30 to review and check what you’ve learned.`}</p>
        <div class="actions">${enrolButton}${practiceButton}</div>
      </div>
      <dl class="facts" data-rise style="--n: 1">
        <div><dt>Length</dt><dd>${COURSE_DAYS} days per level</dd></div>
        <div><dt>Chapters</dt><dd>${chapters.length} chapters and four ${written ? '' : 'practice '}lectures a day</dd></div>
        <div><dt>Tests</dt><dd>${hasQuiz(id) ? 'Four weekly tests, a final test and a certificate' : 'Four weekly tests and a final self-check'}</dd></div>
        <div><dt>You need</dt><dd>${course.prerequisites}</dd></div>
        <div><dt>You’ll be able to</dt><dd>${course.outcome}</dd></div>
      </dl>
    </section>`;
  Roadmap.enter(course, wanted, part);
}

const reviewDays = [
  { title: 'Revision', summary: 'Summarize the chapters from memory and rework the examples you found hardest.' },
  { title: 'Final self-check', summary: 'Answer six questions across the course, then compare your answers and revisit any gaps.' },
];

function renderSchedule(course) {
  const { id, level } = course;
  const chapters = chapterPlan[id];
  const practice = dailyCourses[id];
  const here = isEnrolled(id);
  const practiceCount = practice.reduce((total, day) => total + day.lectures.length, 0);

  function dayRow(day, content) {
    const { title: dayTitle, lectures } = practice[day - 1];
    if (hasNotes(id)) return `<li class="schedule-day">
      <p class="schedule-day-label">${topicName(day)}</p>
      <div>
        <p class="schedule-review-title">${escaped(dayTitle)}</p>
        ${lectureList(course, day)}
      </div>
    </li>`;
    return `<li class="schedule-day">
      <p class="schedule-day-label">${topicName(day)}</p>
      <div>
        ${content}
        <details class="schedule-practice">
          <summary>${lectures.length} supplementary practice lectures${plusIcon}</summary>
          <ol>${lectures.map(({ title }, index) => {
            const lecture = index + 1;
            if (!here && !isTrial(day, lecture)) return `<li>${escaped(title)}</li>`;
            return `<li><a class="ref" href="${dailyRoute(course, day, lecture)}">${escaped(title)}</a>${isTrial(day, lecture) && !here ? ' <small>Free preview</small>' : ''}</li>`;
          }).join('')}</ol>
        </details>
      </div>
    </li>`;
  }

  function chapterGroup(chapter, number, from, to) {
    const first = Math.max(chapter.first, from);
    const last = Math.min(chapter.last, to);
    if (first > last) return '';
    const done = here && chapterDone(id, number);
    return `<div class="schedule-chapter">
      <h3><a class="schedule-chapter-link" href="${chapterRoute(course, number)}">
        <span class="schedule-chapter-number">Chapter ${number}${first > chapter.first ? ' · continued' : ''}</span>
        <span>${escaped(chapter.title)}</span>
        ${done ? `${tickIcon}<span class="sr-only">Completed</span>` : arrowIcon}
      </a></h3>
      <ol class="schedule-days" start="${first}">${Array.from({ length: last - first + 1 }, (_, offset) => {
        const day = first + offset;
        const { start, topics } = topicsForDay(chapter, day);
        return dayRow(day, `<ul class="schedule-topics">${topics.map(({ title }, i) => `
          <li><span>${escaped(title)}</span>${notesLink(course, number, start + i + 1, title)}</li>`).join('')}</ul>`);
      }).join('')}</ol>
    </div>`;
  }

  views.schedule.className = `shell schedule-view ${id}`;
  views.schedule.innerHTML = `
    <div class="schedule-page">
      <a class="back-link" href="${courseRoute(course)}">${arrowIcon}Back to ${level}</a>
      <header class="schedule-heading">
        <h1 class="big" tabindex="-1">${level} roadmap</h1>
        <p>${COURSE_DAYS} days · ${chapters.length} chapters · ${hasNotes(id) ? '' : `${chapters.reduce((total, chapter) => total + chapter.topics.length, 0)} topics · `}${practiceCount} ${hasNotes(id) ? '' : 'practice '}lectures</p>
      </header>
      <div class="schedule-layout">
        <nav class="schedule-index" aria-label="Jump within the roadmap">
          ${PARTS.map(([from, to], index) => `<button type="button" data-jump-part="${index}" aria-controls="schedule-part-${index}">
            <span>${partName(index)}</span><small>${dayRange(from, to)}</small>
          </button>`).join('')}
        </nav>
        <div class="schedule-content">
          ${PARTS.map(([from, to], index) => {
            const test = course.lessons[index];
            const title = `schedule-part-title-${index}`;
            return `<section class="schedule-part" id="schedule-part-${index}" aria-labelledby="${title}">
              <header><h2 id="${title}" tabindex="-1">${partName(index)}</h2><p>${dayRange(from, to)}</p></header>
              ${test ? `
                ${chapters.map((chapter, i) => chapterGroup(chapter, i + 1, from, to)).join('')}
                <div class="schedule-test">
                  <p><strong>Test ${index + 1}</strong> ${escaped(test.title)}</p>
                  <a class="ref" href="${here ? courseRoute(course, index + 1) : enrolRoute(course)}">${here ? `Open Test ${index + 1}` : 'Enroll to take the test'}${arrowIcon}</a>
                </div>` : `
                <div class="schedule-chapter">
                  <ol class="schedule-days" start="${from}">${reviewDays.map(({ title, summary }, day) =>
                    dayRow(from + day, `<p class="schedule-review-title">${title}</p><p>${summary}</p>`)).join('')}</ol>
                </div>
                <div class="schedule-test"><a class="ref" href="${reviewRoute(course)}">Open final review${arrowIcon}</a>${hasQuiz(id) ? `<a class="ref" href="${finalRoute(course)}">Final test${arrowIcon}</a>` : ''}</div>`}
            </section>`;
          }).join('')}
        </div>
      </div>
    </div>`;
}

// The four lectures of a day, as links where the learner may open them
function lectureList(course, day, withLead = false) {
  return `<ol class="lecture-list">${dailyCourses[course.id][day - 1].lectures.map((item, index) => {
    const lecture = index + 1;
    const done = isEnrolled(course.id) && lectureDone(course, day, lecture);
    const inner = `<b>${lecture}</b><span><strong>${escaped(item.title)}</strong>${withLead && item.reading && isEnrolled(course.id) ? `<small>${inlineNotes(item.reading)}</small>` : ''}</span>`;
    if (!isEnrolled(course.id) && !isTrial(day, lecture)) return `<li><span class="shut">${inner}${lockIcon}<span class="sr-only">, opens when you enroll</span></span></li>`;
    return `<li class="${done ? 'is-done' : ''}"><a href="${dailyRoute(course, day, lecture)}">${inner}${done ? `${tickIcon}<span class="sr-only">Done</span>` : arrowIcon}</a></li>`;
  }).join('')}</ol>`;
}

function selfChecks(questions) {
  return `<ol class="chapter-checks">${questions.map(([question, answer]) => `
    <li><details><summary>${escaped(question)}</summary><p>${escaped(answer)}</p></details></li>`).join('')}</ol>`;
}

function renderChapter(course, number, reading) {
  const { id, level } = course;
  const chapters = chapterPlan[id];
  const chapter = chapters[number - 1];
  const details = reading ?? chapter;
  const here = isEnrolled(id);
  const previousLevel = number === 1 ? courses[courses.indexOf(course) - 1] : null;
  const days = chapter.last - chapter.first + 1;
  const written = hasNotes(id);
  const schedule = Array.from({ length: days }, (_, offset) => {
    const day = chapter.first + offset;
    const { start, topics } = topicsForDay(chapter, day);
    return `<section class="chapter-day">
      <div class="note-top"><h2>${topicName(day)}</h2>${written ? pdfLink(id, day) : ''}</div>
      ${written ? '' : topics.map(({ title }, i) => `
        <div class="chapter-topic">
          <h3><span>${number}.${start + i + 1}</span> ${escaped(title)}</h3>
          ${notesLink(course, number, start + i + 1, title)}
        </div>`).join('')}
      ${written ? `<h3 class="chapter-day-title">${escaped(dailyCourses[id][day - 1].title)}</h3>${lectureList(course, day, true)}` : ''}
    </section>`;
  }).join('');
  views.chapter.className = `shell chapter-view ${id}`;
  views.chapter.innerHTML = `
    <article class="chapter-reader">
      <a class="back-link" href="${roadmapRoute(course, chapter.first)}">${arrowIcon}${level} roadmap</a>
      <header>
        <p class="chapter-meta">Chapter ${number} of ${chapters.length} · ${dayRange(chapter.first, chapter.last)}</p>
        <h1 class="big" tabindex="-1">${escaped(chapter.title)}</h1>
        <p class="chapter-goal">${escaped(chapter.goal)}</p>
      </header>
      ${previousLevel ? `<section class="chapter-box">
        <h2>Readiness check</h2>
        <p>Answer each question before opening it to check your work. If you need a refresher, review the <a class="ref" href="${courseRoute(previousLevel)}">${previousLevel.level} course</a>.</p>
        ${selfChecks(chapter.readiness)}
      </section>` : ''}
      ${here ? '' : `<div class="chapter-box chapter-preview">
        <p>Enroll to read the lessons and worked examples in this chapter.</p>
        <div class="actions"><a class="btn btn-primary" href="${enrolRoute(course)}">Enroll in ${level}</a><a class="btn btn-quiet" href="${dailyRoute(course, 1)}">${activeName ? 'Try a free lecture' : 'Log in to try a lecture'}</a></div>
      </div>`}
      ${here ? chapterMediaMarkup(id, number) : ''}
      ${schedule}
      ${here ? `<section class="chapter-box">
        <h2>Worked example</h2><p>${escaped(details.example)}</p>
        <h2>Common mistake</h2><p>${escaped(details.mistake)}</p>
        <h2>Check your understanding</h2>${selfChecks(details.checks)}
      </section>` : ''}
      <nav class="chapter-nav" aria-label="Chapter navigation">
        <a class="btn btn-quiet" href="${number > 1 ? chapterRoute(course, number - 1) : roadmapRoute(course, chapter.first)}">${number > 1 ? `Chapter ${number - 1}` : 'Roadmap'}</a>
        <a class="btn btn-primary" href="${number < chapters.length ? chapterRoute(course, number + 1) : reviewRoute(course)}">${number < chapters.length ? `Chapter ${number + 1}` : 'Final review'}${arrowIcon}</a>
      </nav>
    </article>`;
  if (here) followChapter(id, number);
}

function renderTopicNotes(course, chapter, chapterNumber, noteNumber, reading) {
  const { id, level } = course;
  const { title, pages } = chapter.topics[noteNumber - 1];
  const body = reading?.body ?? chapter.topics[noteNumber - 1].body;
  const [firstPage, lastPage] = pages;
  const sourcePages = firstPage === lastPage ? `page ${firstPage}` : `pages ${firstPage}–${lastPage}`;
  const previous = noteNumber > 1 ? notesRoute(course, chapterNumber, noteNumber - 1) : chapterRoute(course, chapterNumber);
  const next = noteNumber < chapter.topics.length ? notesRoute(course, chapterNumber, noteNumber + 1) : chapterRoute(course, chapterNumber);
  views.notes.className = `shell chapter-view ${id}`;
  views.notes.innerHTML = `
    <article class="chapter-reader">
      <a class="back-link" href="${chapterRoute(course, chapterNumber)}">${arrowIcon}Back to Chapter ${chapterNumber}</a>
      <header>
        <p class="chapter-meta">${level} · Topic ${chapterNumber}.${noteNumber} · Text notes</p>
        <h1 class="big" tabindex="-1">${escaped(title)}</h1>
      </header>
      <div class="topic-notes-content">${body.join('')}</div>
      <p class="note-attribution">${level} course PDF · ${sourcePages}</p>
      <p class="auto-note" id="notes-end" role="status" data-course="${id}" data-week="${chapter.progressId}" data-task="${topicNotesTask(noteNumber)}" data-done="Topic notes read.">End of topic notes.</p>
      <nav class="chapter-nav" aria-label="Topic notes navigation">
        <a class="btn btn-quiet" href="${previous}">${noteNumber > 1 ? 'Previous topic' : 'Chapter topics'}</a>
        <a class="btn btn-primary" href="${next}">${noteNumber < chapter.topics.length ? 'Next topic' : 'Finish reading'}${arrowIcon}</a>
      </nav>
    </article>`;
  followTopicNotes(id, chapter.progressId, noteNumber);
}

function renderReview(course, reading) {
  const { id, level } = course;
  const chapters = chapterPlan[id];
  const [from, to] = PARTS[PARTS.length - 1];
  const here = isEnrolled(id);
  const questions = here ? reading?.questions ?? Array.from({ length: 6 }, (_, index) => {
    const chapter = chapters[Math.round(index * (chapters.length - 1) / 5)];
    return chapter.checks[index % chapter.checks.length];
  }) : [];
  views.chapter.className = `shell chapter-view ${id}`;
  views.chapter.innerHTML = `
    <article class="chapter-reader">
      <a class="back-link" href="${roadmapRoute(course, from)}">${arrowIcon}${level} roadmap</a>
      <header>
        <p class="chapter-meta">${dayRange(from, to)}</p>
        <h1 class="big" tabindex="-1">Final review</h1>
        <p class="chapter-goal">Consolidate what you know and identify what to revisit.</p>
      </header>
      <section class="chapter-box">
        <h2>${topicName(from)} · Revision</h2>
        <p>Write a brief summary of each chapter from memory. Rework the examples you found hardest, then compare your answers to the chapter solutions.</p>
        ${hasNotes(id) ? lectureList(course, from) : ''}
        <ul class="review-chapters">${chapters.map((chapter, index) => `
          <li><a class="ref" href="${chapterRoute(course, index + 1)}">Chapter ${index + 1} · ${escaped(chapter.title)}</a></li>`).join('')}</ul>
      </section>
      <section class="chapter-box">
        <h2>${topicName(to)} · ${hasQuiz(id) ? 'Final test' : 'Final self-check'}</h2>
        ${hasNotes(id) ? lectureList(course, to) : ''}
        ${hasQuiz(id) ? `<p>One test on the whole course. Pass it, the four weekly tests and all the lectures, and you earn a certificate with your name on it.</p>
        <div class="actions"><a class="btn btn-primary" href="${here ? finalRoute(course) : enrolRoute(course)}">${here ? 'Open the final test' : `Enroll in ${level}`}</a><a class="btn btn-quiet" href="${certificateRoute(course)}">Your certificate</a></div>`
        : here ? `<p>Answer all six questions from memory, then open them to compare your answers.</p><div class="final-check">${selfChecks(questions)}</div>
        <p class="auto-note" id="review-note" role="status"></p>`
      : `<p>Enroll to unlock the six questions and their answers.</p><div class="actions"><a class="btn btn-primary" href="${enrolRoute(course)}">Enroll in ${level}</a></div>`}
      </section>
      <nav class="chapter-nav" aria-label="Review navigation">
        <a class="btn btn-quiet" href="${chapterRoute(course, chapters.length)}">Chapter ${chapters.length}</a>
        <a class="btn btn-primary" href="${roadmapRoute(course, from)}">Back to roadmap${arrowIcon}</a>
      </nav>
    </article>`;
  if (here && !hasQuiz(id)) followReview(id, to);
}

function renderLoginGate(course, activity, title) {
  views.login.className = `shell chapter-view ${course.id}`;
  views.login.innerHTML = `
    <div class="chapter-reader">
      <a class="back-link" href="${courseRoute(course)}">${arrowIcon}Back to ${course.level}</a>
      <header>
        <p class="chapter-meta">${course.level} · ${activity}</p>
        <h1 class="big" tabindex="-1">Sign in to continue</h1>
        <p class="chapter-goal">${escaped(title)}</p>
      </header>
      <div class="actions">
        <button type="button" class="btn btn-primary" data-account="old">Sign in</button>
        ${cloud ? '' : '<button type="button" class="btn btn-quiet" data-account="new">Sign up</button>'}
      </div>
    </div>`;
}

function renderCloudStatus(course, title, message, retry) {
  views.cloud.className = `shell chapter-view ${course.id}`;
  views.cloud.innerHTML = `
    <article class="chapter-reader">
      <a class="back-link" href="${courseRoute(course)}">${arrowIcon}Back to ${course.level}</a>
      <header><h1 class="big" tabindex="-1">${escaped(title)}</h1><p class="chapter-goal" role="status">${escaped(message)}</p></header>
      ${retry ? '<button type="button" class="btn btn-primary">Try again</button>' : ''}
    </article>`;
  if (retry) views.cloud.querySelector('button').addEventListener('click', retry);
}

/* Enrolling: an account, then a price if there is one, then in. */
function renderEnrol(course, resume = false) {
  const { id } = course;
  const paid = !freeCourse(id);
  const done = isEnrolled(id);
  const deadline = cloud?.enrollmentDeadline(id);
  views.enrol.className = `player enrol-view ${id}`;
  if (deadline && !done) {
    views.enrol.innerHTML = `
      <div class="player-top"><a class="player-day" href="${courseRoute(course)}">${arrowIcon}<span>${course.level} course</span></a></div>
      <div class="card">
        <h1 tabindex="-1">Course access ended</h1>
        <p>Your two-month access period ended ${accessDate.format(deadline)}. Your checklist progress is saved in your account.</p>
      </div>
      <div class="player-actions"><a class="btn btn-quiet" href="${courseRoute(course)}">Back to the course</a></div>`;
    return;
  }
  const step = (state, title, body) => `<li class="${state}"><span class="dot" aria-hidden="true">${state === 'done' ? tickIcon : ''}</span><div><h2>${title}</h2>${body}</div></li>`;
  const accountStep = activeName
    ? step('done', 'Your account', `<p>Signed in as ${escaped(activeName)}.</p>`)
    : step('now', 'Your account', cloud
      ? '<p>Sign in to save your enrollment and checklist progress.</p><div class="actions"><button type="button" class="btn btn-primary" data-account="old">Sign in</button></div>'
      : '<p>It keeps your progress and your streak.</p><div class="actions"><button type="button" class="btn btn-primary" data-account="new">Sign up</button><button type="button" class="btn btn-quiet" data-account="old">I have an account</button></div>');
  const ways = [['upi', 'UPI'], ['card', 'Card'], ['bank', 'Net banking']];
  const pay = !paid
    ? step(activeName ? 'now' : 'later', 'Nothing to pay', cloud ? '<p>Beginner is free. You’ll have two months from enrollment to finish the 30-day course.</p>' : '<p>The Beginner course is free, all 30 days of it.</p>')
    : cloud ? step('later', 'Enrollment', '<p>Paid enrollment will open when checkout is available. Access lasts two months from purchase.</p>')
    : step(activeName ? 'now' : 'later', `Pay ${priceOf(id)}`, `<fieldset class="ways" ${activeName ? '' : 'disabled'}><legend class="sr-only">How would you like to pay?</legend>${ways.map(([key, name], i) => `<label><input type="radio" name="way" value="${key}"${i ? '' : ' checked'}> ${name}</label>`).join('')}</fieldset>
      ${PAYMENTS_LIVE ? '' : '<p class="test-note">Payments aren’t switched on yet. This is a test checkout, so no card details are asked for and no money moves.</p>'}`);
  document.querySelector('#enrol').innerHTML = `
    <div class="player-top"><a class="player-day" href="${courseRoute(course)}">${arrowIcon}<span>${course.level} course</span></a></div>
    <div class="card">
      ${done
        ? `<h1 tabindex="-1">You’re in.</h1><p>${course.level} is open for you, ${escaped(activeName)}. ${deadline ? `Your access ends ${accessDate.format(deadline)}.` : 'Four lectures a day, starting whenever you like.'}</p>`
        : `<h1 tabindex="-1">Enroll in ${course.level}</h1><p>${resume ? 'Enroll to open the activity you selected.' : `${COURSE_LENGTH}. ${COURSE_DAYS} days, four short lectures a day.`}</p><ol class="steps">${accountStep}${pay}</ol><p id="enrollment-error" class="feedback" role="status"></p>`}
    </div>
    <div class="player-actions">${done
      ? `<a class="btn btn-primary" href="${hasNotes(id) ? dailyRoute(course, 1) : chapterRoute(course, 1)}">${hasNotes(id) ? 'Start Day 1' : 'Start Chapter 1'}</a><a class="btn btn-quiet" href="${courseRoute(course)}">See the roadmap</a>`
      : cloud && paid ? `<a class="btn btn-quiet" href="${dailyRoute(course, 1)}">Try the first lecture</a>`
      : `<button type="button" class="btn btn-primary" id="enrol-go" ${activeName ? '' : 'disabled'}>${paid ? `Pay ${priceOf(id)}${PAYMENTS_LIVE ? '' : ' (test)'}` : 'Enroll for free'}</button>`}</div>`;
  for (const button of views.enrol.querySelectorAll('[data-account]')) button.addEventListener('click', () => openAccount(button.dataset.account === 'new'));
  document.querySelector('#enrol-go')?.addEventListener('click', async (event) => {
    const learner = activeLearnerId();
    const request = location.hash;
    const button = event.currentTarget;
    const label = button.textContent;
    button.disabled = true;
    button.textContent = paid ? 'Checking…' : 'Opening…';
    try {
      if (!cloud) await new Promise(resolve => setTimeout(resolve, paid ? 900 : 350));
      if (activeLearnerId() !== learner || location.hash !== request) return;
      const enrolled = await enrol(id);
      if (activeLearnerId() !== learner || location.hash !== request) return;
      if (!enrolled) throw new Error('Could not save your enrollment. Please try again.');
      if (resume) showPage(true);
      else {
        renderEnrol(course);
        views.enrol.querySelector('h1').focus({ preventScroll: true });
      }
    } catch (error) {
      if (!button.isConnected || views.enrol.hidden) return;
      button.disabled = false;
      button.textContent = label;
      views.enrol.querySelector('#enrollment-error').textContent = error.message;
    }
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

function lectureSteps(id, lectureNumber) {
  if (hasNotes(id)) return lectureNumber === 4 ? ['notes', 'finish'] : ['notes'];
  const steps = [];
  if (lectureNumber === 1) steps.push('goal');
  steps.push('idea', 'question');
  if (lectureNumber === 4) steps.push('example', 'finish');
  return steps;
}

const isPrivateLectureVideo = (media) => media?.video?.startsWith('private-media/');

function showDailyVideo(course, day, lecture) {
  const media = lectureMedia[`${course}/${day}/${lecture}`];
  if (!isPrivateLectureVideo(media)) return renderLectureMedia(course, day, lecture);
  const slot = document.querySelector('#lecture-media');
  const bar = document.querySelector('#media-bar');
  slot.parentElement.classList.add('has-media');
  bar.innerHTML = '<span>Video</span><span class="auto-note" id="video-note"></span>';
  showPrivateDailyVideo(slot, media, course, day, lecture);
}

function showPrivateDailyVideo(container, media, course, day, lecture) {
  if (!globalThis.QuantumCloud || typeof mountPrivateCourseVideo !== 'function') {
    container.textContent = 'Sign in on the hosted site to watch this video.';
    return;
  }
  const title = dailyCourses[course][day - 1].lectures[lecture - 1].title;
  mountPrivateCourseVideo(container, { course, day, lecture, title, media, label: document.querySelector('#video-note') });
}

function renderDaily(course, dayNumber, lectureNumber, reading) {
  Object.assign(play, { course, day: dayNumber, lecture: lectureNumber, steps: lectureSteps(course.id, lectureNumber), answered: false, reading });
  // Going back should land where the previous lecture ended, not at its start
  play.step = landAtEnd ? Math.max(0, play.steps.indexOf('question')) : 0;
  landAtEnd = false;
  const written = hasNotes(course.id);
  views.daily.className = `player ${course.id}${written ? ' has-notes' : ''}`;
  const day = dailyCourses[course.id][dayNumber - 1];
  // Beside written lectures: the day, its video or animation, and its four lectures
  document.querySelector('#day-head').innerHTML = written ? `<p class="chapter-meta">${topicName(dayNumber)} of ${COURSE_DAYS}</p><p class="day-title">${escaped(day.title)}</p>` : '';
  document.querySelector('#day-aside').innerHTML = written ? lectureList(course, dayNumber) : '';
  if (!written || mediaHidden) { clearLectureMedia(); document.querySelector('#media-bar').replaceChildren(); }
  else showDailyVideo(course.id, dayNumber, lectureNumber);
  document.querySelectorAll('#day-aside li')[lectureNumber - 1]?.classList.add('is-here');
  player.innerHTML = `
    <div class="player-top">
      <a class="player-day" href="${courseRoute(course)}">${arrowIcon}<span><span class="level-name">${course.level}, </span>${topicName(dayNumber)}</span></a>
      <nav class="player-nav" aria-label="Lectures for ${topicName(dayNumber)}">
        ${day.lectures.map((item, index) => `<a href="${dailyRoute(course, dayNumber, index + 1)}"${index + 1 === lectureNumber ? ' aria-current="page"' : ''} title="${escaped(item.title)}"><span class="sr-only">Lecture ${index + 1}: ${escaped(item.title)}<span class="lecture-state" data-lecture-course="${course.id}" data-lecture-day="${dayNumber}" data-lecture-index="${index + 1}"></span></span><i></i></a>`).join('')}
      </nav>
      <span class="auto-task" data-course="${course.id}" data-week="${dayNumber}" data-task="lecture-${lectureNumber}">Done</span>
      ${written ? '<button type="button" class="media-toggle" id="media-toggle" aria-controls="lecture-media"><svg class="ico" aria-hidden="true" viewBox="0 0 16 16"><rect x="1.5" y="3" width="13" height="10" rx="2"/><path d="M6.6 5.9v4.2L10.3 8z"/></svg><span></span></button>' : ''}
    </div>
    <article class="card" id="card"${written ? '' : ' aria-live="polite"'}></article>
    <div class="player-actions">
      <button type="button" class="btn btn-quiet" id="player-back">Back</button>
      <button type="button" class="btn btn-primary" id="player-next"></button>
      ${written ? '<button type="button" class="btn btn-quiet ask-qubit" id="ask-qubit" aria-label="Ask Qubit about this lecture"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4.5 11V4.5l4.3 2.9h6.4l4.3-2.9V11a7.5 7.5 0 0 1-15 0Z"/><path d="M9 11.2v.6M15 11.2v.6"/></svg><span>Ask Qubit</span></button>' : '<span class="key-hint" aria-hidden="true">or press space</span>'}
    </div>`;
  document.querySelector('#media-toggle')?.addEventListener('click', () => {
    if (!isPrivateLectureVideo(lectureMedia[`${course.id}/${dayNumber}/${lectureNumber}`])) {
      toggleMedia(course.id, dayNumber, lectureNumber);
      return;
    }
    mediaHidden = !mediaHidden;
    try { localStorage.setItem(mediaChoiceKey, mediaHidden ? 'hidden' : 'shown'); } catch { /* Kept for this visit. */ }
    if (mediaHidden) {
      clearLectureMedia();
      document.querySelector('#media-bar').replaceChildren();
    } else showDailyVideo(course.id, dayNumber, lectureNumber);
    showMediaChoice();
  });
  if (written) showMediaChoice();
  document.querySelector('#player-back').addEventListener('click', playBack);
  document.querySelector('#player-next').addEventListener('click', playNext);
  renderStep();
}

// Someone trying the free lecture has reached its end
const trialOver = () => !isEnrolled(play.course.id);

function renderStep() {
  const { course, day, lecture, step, steps, answered, reading } = play;
  const today = dailyCourses[course.id][day - 1];
  const current = reading?.lecture ?? today.lectures[lecture - 1];
  const guide = reading?.guide ?? monthlyGuides[course.id]?.[day - 1];
  const media = reading?.media ?? lectureMedia[`${course.id}/${day}/${lecture}`];
  const privateVideo = isPrivateLectureVideo(media);
  const kind = steps[step];
  const card = document.querySelector('#card');
  const title = `<h1 tabindex="-1">${escaped(current.title)}</h1>`;
  let label = 'Continue';
  let html = '';
  if (kind === 'goal') {
    html = `<h1 tabindex="-1">${escaped(today.title)}</h1>${sentences(guide.goal)}`;
    label = 'Begin';
  } else if (kind === 'idea') {
    const video = privateVideo ? '<div id="private-lecture-video"></div>'
      : media?.video ? `<video controls preload="metadata" src="${escaped(media.video)}"></video>` : '';
    html = `${title}${sentences(current.reading)}
      ${video ? `${video}<p class="auto-note" id="video-note"></p>` : ''}
      ${media?.resources?.length ? `<ul class="media-links">${media.resources.map(resource => `<li><a href="${escaped(resource.url)}">${escaped(resource.title)}</a></li>`).join('')}</ul>` : ''}`;
  } else if (kind === 'notes') {
    html = lectureNotes(course.id, day, lecture, current);
    label = trialOver() ? 'Enroll to keep going' : lecture < 4 ? 'Next lecture' : 'Finish the day';
  } else if (kind === 'question') {
    html = `<h1 tabindex="-1" class="quiet">${escaped(current.title)}</h1><p class="ask">${escaped(current.practice)}</p>
      <div class="reply"${answered ? '' : ' hidden'}><p>${escaped(current.solution)}</p></div>
      <p class="auto-note" id="video-left" hidden>Watch at least 80% of this lecture’s video to tick it off. Go back to find it.</p>`;
    label = !answered ? 'Show the answer' : trialOver() ? 'Enroll to keep going' : lecture < 4 ? 'Next lecture' : 'Continue';
  } else if (kind === 'example') {
    html = `<h1 tabindex="-1">Today, in one example</h1>${sentences(guide.example)}`;
    label = 'Finish the day';
  } else {
    const total = courseProgress(course);
    const last = day === dailyCourses[course.id].length;
    const left = 4 - dayProgress(course, day);
    html = `<h1 tabindex="-1">${left ? `That was ${topicName(day)}.` : `${topicName(day)} is done.`}</h1>${left ? `<p>${left === 1 ? 'One lecture is' : `${left} lectures are`} not ticked yet. Open the answer at the end of a lecture to tick it.</p>` : ''}<p>That’s ${total} ${total === 1 ? 'lecture' : 'lectures'} finished in ${course.level}. ${last ? 'You’ve reached the end of the course.' : `Next up: ${escaped(dailyCourses[course.id][day].title)}.`}</p><p><a class="ref" href="${courseRoute(course)}">See your progress${arrowIcon}</a></p>`;
    label = last ? 'Back to the roadmap' : `Start ${topicName(day + 1)}`;
  }
  card.innerHTML = html;
  card.dataset.kind = kind;
  card.scrollTop = 0;
  if (kind === 'notes') followNotes(course, day, lecture);
  const video = card.querySelector('video');
  if (video) followLecture(video, card.querySelector('#video-note'), course.id, day, lecture);
  const privateContainer = card.querySelector('#private-lecture-video');
  if (privateContainer) showPrivateDailyVideo(privateContainer, { ...media, captions: lectureMedia[`${course.id}/${day}/${lecture}`]?.captions }, course.id, day, lecture);
  document.querySelector('#player-next').textContent = label;
  document.querySelector('#player-back').hidden = step === 0 && lecture === 1 && day === 1;
  // The galaxy lights up as the day goes on, and is whole when all four lectures are done
  const part = { goal: 0, notes: lectureDone(course, day, lecture) ? 1 : 0.3, idea: 0.2, question: answered ? 1 : 0.55, example: 1, finish: 1 }[kind];
  Scene.shine((lecture - 1 + part) / 4);
}

// A written lecture is ticked when the answer to its question is opened
function followNotes(course, day, lecture) {
  const answer = document.querySelector('#note-answer');
  const note = document.querySelector('#note-tick');
  const say = () => {
    const done = lectureDone(course, day, lecture);
    note.textContent = done ? 'Lecture done. It’s ticked on your checklist.'
      : answer.open ? 'Watch at least 80% of this lecture’s video to tick it off.' : 'Think first, then open the answer. That ticks this lecture off.';
    note.classList.toggle('is-done', done);
  };
  answer.addEventListener('toggle', () => {
    if (!answer.open || lectureDone(course, day, lecture)) return;
    finishLecture(course.id, day, lecture);
    say();
    Scene.shine(lecture / 4);
    document.querySelectorAll('#day-aside li')[lecture - 1]?.classList.toggle('is-done', lectureDone(course, day, lecture));
    refreshProgress();
  });
  say();
}

function playNext() {
  const { course, day, lecture, step, steps } = play;
  if (steps[step] === 'notes') {
    if (trialOver()) { location.hash = enrolRoute(course); return; }
    if (lecture < 4) { location.hash = dailyRoute(course, day, lecture + 1); return; }
  }
  if (steps[step] === 'question') {
    if (!play.answered) {
      play.answered = true;
      player.querySelector('#video-left').hidden = finishLecture(course.id, day, lecture);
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
  if (event.target.closest?.('video')) return;           // the arrows belong to the video there
  const reading = play.steps[play.step] === 'notes';   // here the space bar scrolls, as on any page
  if (reading && event.target.closest?.('.note-table')) return;
  if (event.key === 'ArrowRight' || (!onControl && !reading && (event.key === ' ' || event.key === 'Enter'))) {
    event.preventDefault();
    if (!event.repeat) playNext();
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault();
    if (!event.repeat && !document.querySelector('#player-back').hidden) playBack();
  } else if (event.key === 'Escape' && !onControl) location.hash = courseRoute(play.course);
});

function renderLesson(course, week, reading) {
  // Until the database has the new questions, the hosted site keeps the short check
  if (hasQuiz(course.id) && (reading?.quiz || quizzes[`${course.id}/${week}`])) { renderQuiz(course, String(week), reading); return; }
  views.lesson.className = 'shell lesson-view';
  const lesson = reading ?? course.lessons[week - 1];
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
          <a class="btn btn-primary" href="${week < 4 ? courseRoute(course, week + 1) : reviewRoute(course)}">${week < 4 ? 'Next test' : 'Final review'}${arrowIcon}</a>
        </nav>
      </article>
    </div>`;
  const mark = (task) => { storeTask(course.id, week, task, true); refreshProgress(); };
  if (!completed(course.id, week, 'read')) trackReading(views.lesson.querySelector('.task-list'), () => mark('read'));
  views.lesson.querySelector('.practice-solution').addEventListener('toggle', () => mark('practice'), { once: true });
}

function refreshProgress() {
  for (const course of courses) {
    const label = courseCards.querySelector(`[data-door="${course.id}"]`);
    if (label) label.textContent = isEnrolled(course.id) ? 'Continue' : 'See the course';
  }
  // The first button on the page leads to the free course, or back to where the learner stopped
  const mine = courses.filter((course) => isEnrolled(course.id));
  const furthest = mine.reduce((best, course) => (!best || courseProgress(course) > courseProgress(best) ? course : best), null);
  const spot = furthest && nextLecture(furthest);
  for (const start of document.querySelectorAll('[data-start]')) {
    start.href = spot ? dailyRoute(furthest, spot.day, spot.lecture) : courseRoute(furthest ?? courses[0]);
    start.firstElementChild.textContent = spot ? `Continue ${topicName(spot.day)}` : 'Start free';
  }
  document.querySelector('#learner').href = courseRoute(furthest ?? courses[0]);
  for (const item of document.querySelectorAll('[data-task]')) {
    const done = completed(item.dataset.course, item.dataset.week, item.dataset.task);
    item.classList.toggle('is-done', done);
    if (done && item.dataset.done) item.textContent = item.dataset.done;
    else if (!item.dataset.done) item.role = 'img', item.setAttribute('aria-label', `${item.textContent}: ${done ? 'yes' : 'not yet'}`);
  }
  if (!views.track.hidden) renderChecklist(courses.find((course) => course.id === views.track.dataset.course));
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

function renderCloudResource(course, resource) {
  renderCloudStatus(course, 'Opening course material', 'Loading your course material…');
  const route = location.hash;
  const learner = activeLearnerId();
  const stillHere = () => location.hash === route && activeLearnerId() === learner && !views.cloud.hidden;
  cloud.loadContent(course.id, resource).then(() => {
    if (stillHere()) showPage(true);
  }).catch(error => {
    if (!stillHere()) return;
    renderCloudStatus(course, 'Could not open the material', error.message, () => showPage(true));
    views.cloud.querySelector('h1').focus({ preventScroll: true });
  });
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
  const part = rawWeek === 'roadmap' && /^[1-5]$/.test(rawDay) ? Number(rawDay) - 1 : -1;
  const schedule = rawWeek === 'roadmap' && rawDay === undefined;
  const chapterNumber = ['chapter', 'notes'].includes(rawWeek) && /^[1-9][0-9]?$/.test(rawDay) ? Number(rawDay) : 0;
  const chapter = course && chapterPlan[id][chapterNumber - 1];
  const noteNumber = rawWeek === 'notes' && /^[1-9][0-9]?$/.test(rawLecture) ? Number(rawLecture) : 0;
  const note = chapter?.topics[noteNumber - 1];
  // The short notes of a topic are part of its written lectures, so old links lead to the chapter
  if (note && hasNotes(id)) { location.replace(chapterRoute(course, chapterNumber)); return; }
  const review = rawWeek === 'review';
  const final = Boolean(course) && hasQuiz(id) && rawWeek === FINAL_TEST;
  const certificate = Boolean(course) && hasQuiz(id) && rawWeek === 'certificate';
  const activity = course && (day || week || note || final || certificate);
  const loginRequired = activity && !activeName;
  const enrollmentRequired = activity && (note ? !mayOpen(id, chapterNumber, noteNumber)
    : day ? !mayOpen(id, day, lecture) : !isEnrolled(id));
  const activityTitle = note?.title ?? (activity && (day ? dailyCourses[id][day - 1].lectures[lecture - 1].title : final ? 'Final test' : certificate ? 'Your certificate' : course.lessons[week - 1].title));
  let view = course
    ? (loginRequired ? 'login' : enrollmentRequired || rawWeek === 'enroll' ? 'enrol'
      : note ? 'notes' : schedule ? 'schedule' : chapter || review ? 'chapter' : day ? 'daily' : week || final || certificate ? 'lesson' : 'track')
    : hash === 'lesson' ? 'lab' : 'home';
  const resource = cloud && (
    view === 'notes' ? `topic/${chapterNumber}/${noteNumber}`
    : view === 'daily' ? `${hasNotes(id) ? 'lecture-written' : 'lecture'}/${day}/${lecture}`
    : view === 'lesson' ? certificate ? null : final ? 'final' : `${hasNotes(id) ? 'weekly-written' : 'weekly'}/${week}`
    : view === 'chapter' && isEnrolled(id) ? (review ? 'review' : `chapter/${chapterNumber}`) : null
  );
  const reading = resource ? cloud.content(id, resource) : null;
  const cloudAccountPending = cloud && course && (activity || resource || rawWeek === 'enroll')
    && (cloud.loading || cloud.accountError);
  if (cloudAccountPending || (resource && !reading)) view = 'cloud';
  if (!views.login.hidden && view !== 'login' && account.open) account.close();
  for (const [name, element] of Object.entries(views)) element.hidden = view !== name;
  document.body.dataset.view = view;
  if (view !== 'daily') clearLectureMedia();   // a video does not play on after leaving
  Scene.enter(view);
  Roadmap.page(view);
  setMenuOpen(false);
  stopReading();
  if (view === 'track') {
    views.track.dataset.course = course.id;
    renderTrack(course, topic, part);
  }
  if (view === 'schedule') renderSchedule(course);
  if (view === 'chapter') {
    if (review) renderReview(course, reading);
    else renderChapter(course, chapterNumber, reading);
  }
  if (view === 'cloud') {
    if (cloud.accountError) renderCloudStatus(course, 'Could not load your account', 'Check your connection and try again.', () => cloud.syncAccount());
    else if (cloudAccountPending) renderCloudStatus(course, 'Opening your account', 'Loading your enrollment and progress…');
    else renderCloudResource(course, resource);
  }
  if (view === 'notes') renderTopicNotes(course, chapter, chapterNumber, noteNumber, reading);
  if (view === 'login') renderLoginGate(course, note ? `Topic ${chapterNumber}.${noteNumber} notes`
    : day ? `${topicName(day)} · Lecture ${lecture}` : final || certificate ? 'After the last lecture' : `Test ${week}`, activityTitle);
  if (view === 'enrol') renderEnrol(course, Boolean(activity));
  if (view === 'lesson') {
    if (certificate) renderCertificate(course);
    else if (final) renderQuiz(course, FINAL_TEST, reading);
    else renderLesson(course, week, reading);
  }
  if (view === 'daily') renderDaily(course, day, lecture, reading);
  const title = view === 'daily' || view === 'lesson' || view === 'notes' ? activityTitle : view === 'enrol' ? `Enroll in ${course.level}`
    : view === 'login' ? 'Sign in to continue' : view === 'cloud' ? 'Loading your course'
    : view === 'chapter' ? chapter?.title ?? `${course.level} final review`
    : view === 'schedule' ? `${course.level} roadmap` : course?.title;
  document.title = title ? `${title} · ${pageName}` : `${pageName} · Learn quantum mechanics`;
  refreshProgress();
  const target = view === 'home' && ['courses', 'how', 'resources', 'faq'].includes(hash)
    ? document.getElementById(hash) : null;
  if (target) target.scrollIntoView({ behavior: 'instant' });
  else window.scrollTo({ top: 0, behavior: 'instant' });
  if (topic) views.track.querySelector('.is-wanted')?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  if (moveFocus && course) views[view].querySelector('h1').focus({ preventScroll: true });
  document.dispatchEvent(new Event('viewchange'));
  if (view === 'login' && !account.open) openAccount(false);
}

views.lesson.addEventListener('submit', event => {
  const form = event.target;
  if (!form.matches('.lesson-quiz')) return;
  event.preventDefault();
  const { course: id, week } = form.dataset;
  const course = courses.find(item => item.id === id);
  const lesson = cloud?.content(id, `weekly/${week}`) ?? course.lessons[Number(week) - 1];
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

views.schedule.addEventListener('click', event => {
  const button = event.target.closest('[data-jump-part]');
  if (!button) return;
  const section = views.schedule.querySelector(`#schedule-part-${button.dataset.jumpPart}`);
  section.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  section.querySelector('h2').focus({ preventScroll: true });
});

views.login.addEventListener('click', event => {
  const button = event.target.closest('[data-account]');
  if (button) openAccount(button.dataset.account === 'new');
});

document.querySelector('#resource-filters').addEventListener('click', event => {
  const button = event.target.closest('[data-filter]');
  if (!button) return;
  for (const filter of event.currentTarget.querySelectorAll('button')) filter.setAttribute('aria-pressed', String(filter === button));
  buildResources(button.dataset.filter);
});

function redraw() {
  const [id, mode, number] = location.hash.slice(1).split('/');
  if (!activeName || (cloud?.enrollmentDeadline(id) && !isEnrolled(id))) {
    play.reading = null;
    player.replaceChildren();
    views.lesson.replaceChildren();
    views.notes.replaceChildren();
    if (views.chapter.hidden) views.chapter.replaceChildren();
  }
  if (cloud && (!views.cloud.hidden || !views.chapter.hidden)) {
    showPage(true);
    return;
  }
  if (!views.login.hidden || !views.daily.hidden || !views.lesson.hidden || !views.notes.hidden || (!views.enrol.hidden && mode !== 'enroll')) {
    showPage(true);
    return;
  }
  if (views.track.hidden && views.enrol.hidden && views.chapter.hidden && views.schedule.hidden) return;
  const course = courses.find((item) => item.id === id);
  if (!course) return;
  if (!views.enrol.hidden) renderEnrol(course);
  else if (!views.track.hidden) renderTrack(course, mode === 'topic' ? Number(number) || 0 : 0, mode === 'roadmap' ? Number(number) - 1 : -1);
  else if (!views.schedule.hidden) renderSchedule(course);
  else if (mode === 'review') renderReview(course);
  else renderChapter(course, Number(number));
}
window.addEventListener('profilechange', redraw);
window.addEventListener('enrolchange', refreshProgress);
window.addEventListener('cloudprogress', refreshProgress);

window.addEventListener('profilechange', () => {
  const lessonFeedback = views.lesson.querySelector('.feedback');
  if (lessonFeedback) {
    lessonFeedback.textContent = '';
    views.lesson.querySelector('.lesson-quiz')?.reset();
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
buildResources('All');
showPage();
