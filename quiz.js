'use strict';

/* Tests with a score. A weekly test shows the answer after each question. The final test
   shows them all at the end. 70% passes, and a test can be taken again as often as you like.
   The questions are in quiz-beginner.js. A course without questions there keeps its short check.

   After every finished attempt the page sends a `testscore` event with { course, test, score, total },
   so that a server can keep the score with the learner's account. */

const PASS_SHARE = 0.7;
const FINAL_TEST = 'final';
const quizzes = {};

function addQuiz(course, test, source) {
  quizzes[`${course}/${test}`] = source.trim().split(/\r?\n/).filter(Boolean).map((line) => {
    const [question, right, a, b, c, why, again] = line.split(' ¦ ');
    if (!/^\d+\.[1-4]$/.test(again ?? '')) throw new Error(`Incomplete question: ${question}`);
    return { question, options: [right, a, b, c], why, again };       // the right answer comes first here
  });
}

// Courses that have these tests. In the hosted site the questions arrive only after enrolling.
const QUIZ_COURSES = ['beginner'];
const hasQuiz = (id) => QUIZ_COURSES.includes(id);
const finalRoute = (course) => `#${course.id}/${FINAL_TEST}`;
const quizName = (test) => (test === FINAL_TEST ? 'Final test' : `Test ${test}`);
const quizTask = (test) => (test === FINAL_TEST ? [COURSE_DAYS, 'final-review-complete'] : [Number(test), 'quiz']);
const quizPassed = (id, test) => completed(id, ...quizTask(test));
const needed = (total) => Math.ceil(total * PASS_SHARE);

const scoreKey = (id, test) => `quantum-in-four:score:${activeLearnerId() || 'guest'}:${id}:${test}`;
function bestScore(id, test) {
  try { return JSON.parse(localStorage.getItem(scoreKey(id, test))); } catch { return null; }
}

function recordScore(id, test, score, total) {
  const best = bestScore(id, test);
  if (!best || score > best.score) {
    try { localStorage.setItem(scoreKey(id, test), JSON.stringify({ score, total, date: new Date().toISOString() })); } catch { /* It still counts for this visit. */ }
  }
  if (score >= needed(total)) storeTask(id, ...quizTask(test), true);
  window.dispatchEvent(new CustomEvent('testscore', { detail: { course: id, test, score, total } }));
}

function mixed(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

let attempt = null;     // the test being taken, kept while the page stays open

function renderQuiz(course, test, reading) {
  const { id, level } = course;
  const questions = reading?.quiz ?? quizzes[`${id}/${test}`];
  const last = test === FINAL_TEST;
  const lesson = last ? null : reading ?? course.lessons[Number(test) - 1];
  const title = last ? 'Final test' : course.lessons[Number(test) - 1].title;
  const key = `${activeLearnerId()}/${id}/${test}`;
  if (attempt?.key !== key) attempt = null;

  views.lesson.className = `shell chapter-view quiz-view ${id}`;
  const show = (html, focus) => {
    views.lesson.innerHTML = `<article class="chapter-reader quiz">
      <a class="back-link" href="${courseRoute(course)}">${arrowIcon}${level} course</a>${html}</article>`;
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (focus) views.lesson.querySelector('h1, h2').focus({ preventScroll: true });
  };
  const begin = () => {
    attempt = { key, at: 0, picks: [], order: mixed(questions.map((_, i) => i)).map((question) => ({ question, options: mixed([0, 1, 2, 3]) })) };
    ask(true);
  };

  function start() {
    const best = bestScore(id, test);
    const passed = quizPassed(id, test);
    show(`<header>
        <p class="chapter-meta">${level} · ${last ? 'Day 30' : `End of Week ${test}`}</p>
        <h1 class="big" tabindex="-1">${last ? title : `${quizName(test)}: ${escaped(title)}`}</h1>
        <p class="chapter-goal">${last ? 'Everything from the whole course, in one test.' : escaped(lesson.objective ?? '')}</p>
      </header>
      <ul class="quiz-facts">
        <li><strong>${questions.length}</strong> questions</li>
        <li><strong>${needed(questions.length)}</strong> right to pass</li>
        <li>${last ? 'Answers at the end' : 'The answer after each question'}</li>
      </ul>
      ${best ? `<p class="quiz-best">${passed ? `${tickIcon} Passed. ` : ''}Your best so far: ${best.score} of ${best.total}.</p>` : passed ? `<p class="quiz-best">${tickIcon} Passed.</p>` : ''}
      <div class="actions"><button type="button" class="btn btn-primary" data-begin>${best || passed ? 'Take it again' : 'Start'}</button>
        ${passed && last ? `<a class="btn btn-quiet" href="${certificateRoute(course)}">Your certificate</a>` : ''}</div>`);
    views.lesson.querySelector('[data-begin]').addEventListener('click', begin);
  }

  function ask(focus) {
    const { at, picks, order } = attempt;
    if (at >= order.length) { finish(focus); return; }
    const item = questions[order[at].question];
    const pick = picks[at];
    const told = !last && pick !== undefined;
    show(`<div class="quiz-top"><span>Question ${at + 1} of ${order.length}</span>
        <progress max="${order.length}" value="${at + Number(pick !== undefined)}" aria-label="Progress in the test"></progress></div>
      <h2 class="quiz-question" tabindex="-1">${inlineNotes(item.question)}</h2>
      <div class="picks quiz-picks">${order[at].options.map((option) => `<button type="button" data-pick="${option}" ${told ? 'disabled' : last ? `aria-pressed="${pick === option}"` : ''} class="${told && option === 0 ? 'right' : told && option === pick ? 'wrong' : last && option === pick ? 'chosen' : ''}"><span>${inlineNotes(item.options[option])}</span></button>`).join('')}</div>
      <div class="why" role="status">${told ? `<p>${pick === 0 ? 'Right.' : 'Not quite.'} ${inlineNotes(item.why)}</p>` : ''}</div>
      <div class="actions"><button type="button" class="btn btn-primary" data-next ${pick === undefined ? 'disabled' : ''}>${at === order.length - 1 ? 'See your score' : 'Next question'}</button></div>`, focus);
    for (const button of views.lesson.querySelectorAll('[data-pick]')) button.addEventListener('click', () => {
      picks[at] = Number(button.dataset.pick);
      ask(false);
      (last ? views.lesson.querySelector(`[data-pick="${picks[at]}"]`) : views.lesson.querySelector('[data-next]')).focus({ preventScroll: true });
    });
    views.lesson.querySelector('[data-next]').addEventListener('click', () => { attempt.at++; ask(true); });
  }

  function finish(focus) {
    const { picks, order } = attempt;
    const score = picks.filter((pick) => pick === 0).length;
    if (!attempt.saved) { attempt.saved = true; recordScore(id, test, score, order.length); refreshProgress(); }
    const passed = score >= needed(order.length);
    const wrong = order.map((item, i) => ({ ...questions[item.question], pick: picks[i] })).filter((item) => item.pick !== 0);
    const again = (place) => { const [day, lecture] = place.split('.').map(Number); return `<a class="ref" href="${dailyRoute(course, day, lecture)}">Read again: ${escaped(dailyCourses[id][day - 1].lectures[lecture - 1].title)}${arrowIcon}</a>`; };
    const next = last ? [certificateRoute(course), 'Get your certificate'] : Number(test) < 4 ? [courseRoute(course), 'Back to the course'] : [finalRoute(course), 'Go to the final test'];
    show(`<header>
        <p class="chapter-meta">${quizName(test)}</p>
        <h1 class="big" tabindex="-1">${score} of ${order.length}</h1>
        <p class="chapter-goal">${passed ? (score === order.length ? 'Every single one. Well done.' : 'You passed. Well done.') : `You need ${needed(order.length)} to pass. Read the points below, then try again.`}</p>
      </header>
      <div class="actions">${passed ? `<a class="btn btn-primary" href="${next[0]}">${next[1]}</a>` : ''}<button type="button" class="btn ${passed ? 'btn-quiet' : 'btn-primary'}" data-begin>Try again</button></div>
      ${wrong.length ? `<section class="quiz-review"><h2>${wrong.length === 1 ? 'One to look at again' : `${wrong.length} to look at again`}</h2>
        <ol>${wrong.map((item) => `<li><h3>${inlineNotes(item.question)}</h3>
          <p class="quiz-yours">You chose: ${inlineNotes(item.options[item.pick])}</p>
          <p class="quiz-right">Right answer: ${inlineNotes(item.options[0])}</p>
          <p>${inlineNotes(item.why)}</p>${again(item.again)}</li>`).join('')}</ol></section>` : ''}`, focus);
    views.lesson.querySelector('[data-begin]').addEventListener('click', begin);
  }

  if (attempt && !attempt.saved) ask(false); else if (attempt) finish(false); else start();
}

// Opening a test from elsewhere starts at its first page, not at an old result
globalThis.window?.addEventListener('hashchange', () => { if (attempt?.saved) attempt = null; });
