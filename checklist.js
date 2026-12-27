'use strict';

// The course checklist, and the rules that tick it. Nothing here is ticked by hand:
//   notes       when the reader scrolls to the end of them
//   videos      when 80% of the video itself has been played
//   lectures    when the question is answered (and its video watched, if it has one)
//               In a course with written lectures, a chapter is done when all its lectures are.
//   tests       when the quick check is answered correctly
//   the review  when all six answers have been opened
const WATCH_SHARE = 0.8;

/* ---------- Watching ---------- */
// Seconds of the video that have been played, as [from, to] pairs. The browser reports these
// in the video's own time, so double speed is no shortcut, skipped parts do not count, and
// a part played twice counts once.
const watchedKey = (learner, src) => `quantum-in-four:watched:${learner}:${src}`;
const learnerId = () => (activeName ? 'profile:' + activeLearnerId() : 'guest');
const sessionWatched = new Map();

function mergeRanges(ranges) {
  const out = [];
  for (const [from, to] of ranges.filter(([a, b]) => b > a).sort((a, b) => a[0] - b[0])) {
    const end = out[out.length - 1];
    if (end && from <= end[1] + 0.05) end[1] = Math.max(end[1], to);
    else out.push([from, to]);
  }
  return out;
}

function savedRanges(learner, src) {
  const key = watchedKey(learner, src);
  if (sessionWatched.has(key)) return sessionWatched.get(key);
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return Array.isArray(saved) ? saved.filter((pair) => Array.isArray(pair) && pair.every(Number.isFinite)) : [];
  } catch { return []; }
}

function saveRanges(learner, src, ranges) {
  const key = watchedKey(learner, src);
  try {
    localStorage.setItem(key, JSON.stringify(ranges.map((pair) => pair.map((t) => Math.round(t * 100) / 100))));
    sessionWatched.delete(key);
  } catch { sessionWatched.set(key, ranges); }
}

// Follows one <video>. `done` runs once, when enough of it has been seen.
function trackVideo(video, { src, label, finished, done }) {
  const learner = learnerId();
  let ranges = savedRanges(learner, src);
  let complete = finished;
  let saved = 0;

  function update(force) {
    if (learnerId() !== learner) return;
    const { played, duration } = video;
    const now = [];
    for (let i = 0; i < played.length; i++) now.push([played.start(i), played.end(i)]);
    ranges = mergeRanges([...ranges, ...now]);
    const seen = ranges.reduce((sum, [from, to]) => sum + to - from, 0);
    if (force || Math.abs(seen - saved) > 1) { saveRanges(learner, src, ranges); saved = seen; }
    const share = Number.isFinite(duration) && duration > 0 ? Math.min(1, seen / duration) : 0;
    if (!complete && share >= WATCH_SHARE) { complete = true; saveRanges(learner, src, ranges); done(); }
    if (label) {
      label.textContent = complete ? 'Watched' : share ? `${Math.floor(share * 100)}% watched. Ticks at ${WATCH_SHARE * 100}%.` : `Ticks once you’ve watched ${WATCH_SHARE * 100}% of it.`;
      label.classList.toggle('is-done', complete);
    }
  }
  video.addEventListener('timeupdate', () => update(false));
  for (const type of ['loadedmetadata', 'pause', 'seeking', 'ended']) video.addEventListener(type, () => update(type !== 'loadedmetadata'));
  update(false);
}

/* ---------- Reading ---------- */
let endWatch = null;
function stopReading() { endWatch?.disconnect(); endWatch = null; }

// Runs `done` when the element at the end of the notes comes on screen
function trackReading(end, done) {
  stopReading();
  const learner = learnerId();
  const observer = new IntersectionObserver((entries) => {
    if (endWatch !== observer || !end.isConnected || !entries.some((entry) => entry.isIntersecting)) return;
    stopReading();
    if (learnerId() === learner) done();
  });
  endWatch = observer;
  observer.observe(end);
}

/* ---------- Chapters: notes, videos and animations ---------- */
const mediaKinds = [['videos', 'Video'], ['animations', 'Animation']];
const mediaOf = (id, number, kind) => chapterMedia[`${id}/${number}`]?.[kind] ?? [];
const mediaTask = (item) => `watched:${item.src}`;
const topicNotesTask = (topic) => `topic-notes-${topic}-read`;
const mediaDone = (id, number, kind) => mediaOf(id, number, kind).filter((item) => completed(id, number, mediaTask(item))).length;

function topicNotesCount(id, chapter) {
  const { progressId, topics } = chapter;
  // Preserve completion already saved for this chapter before notes moved onto topic pages.
  if (completed(id, progressId, 'notes-read') || completed(id, progressId, 'chapter-complete')) return topics.length;
  return topics.filter((_, index) => completed(id, progressId, topicNotesTask(index + 1))).length;
}

// Written lectures are the notes of a chapter, so there the lectures count
function chapterLectures(id, { first, last }) {
  const course = courses.find((item) => item.id === id);
  let done = 0;
  for (let day = first; day <= last; day++) done += dayProgress(course, day);
  return { done, total: (last - first + 1) * 4 };
}
function chapterReading(id, chapter) {
  return hasNotes(id) ? chapterLectures(id, chapter) : { done: topicNotesCount(id, chapter), total: chapter.topics.length };
}

function chapterDone(id, number) {
  const chapter = chapterPlan[id][number - 1];
  const reading = chapterReading(id, chapter);
  return reading.done === reading.total &&
    mediaKinds.every(([kind]) => mediaDone(id, number, kind) === mediaOf(id, number, kind).length);
}

function chapterMediaMarkup(id, number) {
  return mediaKinds.flatMap(([kind, name]) => mediaOf(id, number, kind).map((item, index) => `
    <section class="chapter-media" data-media="${kind}" data-index="${index}">
      <h2>${name}: ${escaped(item.title)}</h2>
      <video controls playsinline preload="metadata" src="${escaped(item.src)}">${item.captions ? `<track kind="captions" srclang="en" label="English" src="${escaped(item.captions)}" default>` : ''}</video>
      <p class="auto-note"></p>
    </section>`)).join('');
}

// Called after a chapter is drawn for someone who is enrolled
function followChapter(id, number) {
  for (const box of views.chapter.querySelectorAll('.chapter-media')) {
    const item = mediaOf(id, number, box.dataset.media)[Number(box.dataset.index)];
    trackVideo(box.querySelector('video'), {
      src: item.src,
      label: box.querySelector('.auto-note'),
      finished: completed(id, number, mediaTask(item)),
      done() { storeTask(id, number, mediaTask(item), true); refreshProgress(); },
    });
  }
}

function followTopicNotes(id, progressId, topic) {
  const task = topicNotesTask(topic);
  if (completed(id, progressId, task)) return;
  trackReading(views.notes.querySelector('#notes-end'), () => {
    storeTask(id, progressId, task, true);
    refreshProgress();
  });
}

function followReview(id, day) {
  const answers = [...views.chapter.querySelectorAll('.final-check details')];
  const note = views.chapter.querySelector('#review-note');
  if (!note) return;
  const say = () => {
    const opened = answers.filter((item) => item.dataset.seen).length;
    if (opened === answers.length && !completed(id, day, 'final-review-complete')) { storeTask(id, day, 'final-review-complete', true); refreshProgress(); }
    const done = completed(id, day, 'final-review-complete');
    note.textContent = done ? 'Final review complete' : `Open all ${answers.length} answers to finish. ${opened} of ${answers.length} opened.`;
    note.classList.toggle('is-done', done);
  };
  for (const item of answers) item.addEventListener('toggle', () => { if (item.open) { item.dataset.seen = 'yes'; say(); } });
  say();
}

/* ---------- Practice lectures ---------- */
// Only a video file can tell how much of it was watched
function lectureVideo(id, day, lecture) {
  const src = lectureMedia[`${id}/${day}/${lecture}`]?.video;
  return isVideoFile(src) ? src : undefined;
}
// How many lectures of a chapter have a video, or an animation
function chapterLectureMedia(id, { first, last }, kind) {
  return Object.entries(lectureMedia).filter(([key, media]) => {
    const [course, day] = key.split('/');
    return course === id && Number(day) >= first && Number(day) <= last && media[kind];
  }).length;
}

// Returns true once the lecture counts as done
function finishLecture(id, day, lecture) {
  storeTask(id, day, `lecture-${lecture}-answered`, true);
  const src = lectureVideo(id, day, lecture);
  if (src && !completed(id, day, mediaTask({ src }))) return false;
  storeTask(id, day, `lecture-${lecture}`, true);
  return true;
}

function followLecture(video, label, id, day, lecture) {
  const src = lectureVideo(id, day, lecture);
  trackVideo(video, {
    src, label, finished: completed(id, day, mediaTask({ src })),
    done() {
      storeTask(id, day, mediaTask({ src }), true);
      if (completed(id, day, `lecture-${lecture}-answered`)) storeTask(id, day, `lecture-${lecture}`, true);
      refreshProgress();
    },
  });
}

/* ---------- The list on the course page ---------- */
const checkBox = (done) => `<span class="box${done ? ' is-done' : ''}" aria-hidden="true">${done ? tickIcon : ''}</span>`;
const checkState = (done) => `<span class="sr-only">${done ? ', done' : ', not done yet'}</span>`;

function checklistParts(course) {
  const { id } = course;
  return PARTS.map(([from, to], index) => {
    const last = index === PARTS.length - 1;
    const tally = [0, 0];
    const count = (done, total = 1) => { tally[0] += Number(done); tally[1] += total; };
    let html = '';

    // A chapter that runs into the next week is listed once, in the week it starts
    const chapters = chapterPlan[id].map((chapter, i) => ({ ...chapter, number: i + 1 })).filter((chapter) => chapter.first >= from && chapter.first <= to);
    if (chapters.length) {
      html += `<h3>Chapters</h3><ul class="check-chapters">${chapters.map(chapter => {
        const { number, title, first, last } = chapter;
        const reading = chapterReading(id, chapter);
        const read = reading.done === reading.total;
        if (!hasNotes(id)) count(read);   // written lectures are counted one by one below
        const media = mediaKinds.map(([kind, name]) => {
          const total = mediaOf(id, number, kind).length;
          const seen = mediaDone(id, number, kind);
          count(seen, total);
          const added = hasNotes(id) && chapterLectureMedia(id, { first, last }, kind === 'videos' ? 'video' : 'animation');
          if (!total && added) return `<span class="check-cell is-soon">${name} <small>in ${added} of ${(last - first + 1) * 4}</small></span>`;
          if (!total) return `<span class="check-cell is-soon">${name} <small>soon</small></span>`;
          return `<span class="check-cell${seen === total ? ' is-done' : ''}">${checkBox(seen === total)}${name}${total > 1 ? ` ${seen}/${total}` : ''}${checkState(seen === total)}</span>`;
        }).join('');
        return `<li><a href="${chapterRoute(course, number)}"><strong><span>${number}</span>${escaped(title)}</strong>
          <span class="check-cells"><span class="check-cell${read ? ' is-done' : ''}">${checkBox(read)}${hasNotes(id) ? `${reading.done} of ${reading.total} lectures` : `Notes ${reading.done}/${reading.total}`}${checkState(read)}</span>${media}</span></a></li>`;
      }).join('')}</ul>`;
    }

    const topics = dailyCourses[id].slice(from - 1, to);
    html += `<h3>${hasNotes(id) ? 'Lectures, four a day' : 'Practice lectures'}</h3><ul class="check-days">${topics.map((topic, offset) => {
      const day = from + offset;
      const seen = dayProgress(course, day);
      count(seen, topic.lectures.length);
      return `<li><span class="check-day"><b>${topicName(day)}</b><span>${escaped(topic.title.replace(/^Month-end/, 'Final'))}</span></span>
        <span class="check-four">${topic.lectures.map((lecture, i) => {
          const done = lectureDone(course, day, i + 1);
          return `<a href="${dailyRoute(course, day, i + 1)}" title="${escaped(lecture.title)}">${checkBox(done)}<span class="sr-only">Lecture ${i + 1}: ${escaped(lecture.title)}</span>${checkState(done)}</a>`;
        }).join('')}</span></li>`;
    }).join('')}</ul>`;

    const passed = last ? completed(id, to, 'final-review-complete') : completed(id, index + 1, 'quiz');
    count(passed);
    html += `<a class="check-test" href="${last ? hasQuiz(id) ? finalRoute(course) : reviewRoute(course) : courseRoute(course, index + 1)}">${checkBox(passed)}<span>${last ? hasQuiz(id) ? 'Final test' : 'Final self-check' : `Test ${index + 1}: ${escaped(course.lessons[index].title)}`}${checkState(passed)}</span></a>`;
    return { html, done: tally[0], total: tally[1] };
  });
}

function renderChecklist(course) {
  const slot = views.track.querySelector('#checklist');
  if (!slot) return;
  const here = isEnrolled(course.id);
  const parts = checklistParts(course);
  const done = parts.reduce((sum, part) => sum + part.done, 0);
  const total = parts.reduce((sum, part) => sum + part.total, 0);
  // Keep open what the reader has open. The first time, open the week they are in.
  const before = [...slot.querySelectorAll('details')];
  const current = Math.max(0, parts.findIndex((part) => part.done < part.total));
  const open = (index) => (before.length ? before[index].open : index === current);
  slot.innerHTML = `
    <div class="check-head">
      <h2 class="big" id="checklist-title">Your checklist</h2>
      <p>${here ? hasNotes(course.id) ? 'It ticks itself. Read a lecture, then open the answer to its question at the end. Tests tick when you pass them.' : 'It ticks itself. Finish every topic’s notes to complete a chapter’s reading. Videos and practice lectures also tick as you complete them.' : `Everything in the ${course.level} course. Enroll, and it ticks itself as you learn.`}</p>
      <p class="check-total"><strong>${done}</strong> of ${total} done</p>
      <progress max="${total}" value="${done}" aria-label="Course progress"></progress>
    </div>
    <div class="rows check-weeks">${parts.map((part, index) => `
      <details${open(index) ? ' open' : ''}>
        <summary><strong>${partName(index)}</strong><span>${part.done === part.total ? 'All done' : `${part.done} of ${part.total}`}</span>${plusIcon}</summary>
        <div class="check-body">${part.html}</div>
      </details>`).join('')}
    </div>`;
}
