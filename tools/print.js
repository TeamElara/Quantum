'use strict';

function escaped(text) {
  return String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

const id = 'beginner';
const days = dailyCourses[id];
const wanted = Number(new URLSearchParams(location.search).get('day')) || 0;
const chapterOf = (day) => chapterPlan[id].findIndex(({ first, last }) => day >= first && day <= last);

function dayMarkup(day) {
  const { title, lectures } = days[day - 1];
  const chapter = chapterOf(day);
  return `<section class="day" id="day-${day}">
    <header class="day-top">
      <p>${topicName(day)} of ${COURSE_DAYS}${chapter >= 0 ? ` · Chapter ${chapter + 1}, ${escaped(chapterPlan[id][chapter].title)}` : ''}</p>
      <h1>${escaped(title)}</h1>
      <ol>${lectures.map((lecture) => `<li>${escaped(lecture.title)}</li>`).join('')}</ol>
    </header>
    ${lectures.map((lecture, i) => `<article class="lecture">
      <header><p>Lecture ${i + 1}${/^\d/.test(lecture.topic) ? ` · Topic ${escaped(lecture.topic)}` : ''}</p><h2>${escaped(lecture.title)}</h2><p class="lead">${inlineNotes(lecture.reading)}</p></header>
      <div class="notes">${notesMarkup(lecture.lines).replace(/<h2>/g, '<h3>').replace(/<\/h2>/g, '</h3>')}</div>
      <section class="note-box note-check"><h3>Check yourself</h3><p>${inlineNotes(lecture.practice)}</p></section>
    </article>`).join('')}
    <section class="answers"><h2>Answers for ${topicName(day)}</h2><ol>${lectures.map((lecture) => `<li>${inlineNotes(lecture.solution)}</li>`).join('')}</ol></section>
  </section>`;
}

function cover() {
  const course = courses.find((item) => item.id === id);
  const group = (title, first, last) => `<section><h3>${title}</h3><ol>${days.slice(first - 1, last).map((day, i) => `<li><a href="#day-${first + i}"><span>${topicName(first + i)}</span>${escaped(day.title)}</a></li>`).join('')}</ol></section>`;
  return `<section class="cover">
      <p>Quantum in Four</p>
      <h1>Beginner notes</h1>
      <p class="lead">${escaped(course.title)}. ${COURSE_DAYS} days, four lectures a day, from the very beginning.</p>
      <p class="by">Team Elara</p>
    </section>
    <section class="contents"><h1>Contents</h1><div>${chapterPlan[id].map((chapter, i) => group(`Chapter ${i + 1}. ${escaped(chapter.title)}`, chapter.first, chapter.last)).join('')}${group('Revision', 29, 30)}</div></section>`;
}

document.body.innerHTML = wanted ? dayMarkup(wanted) : cover() + days.map((_, i) => dayMarkup(i + 1)).join('');
// A line that leads into a list or a formula stays on the same page as it
for (const line of document.querySelectorAll('.notes > p')) if (line.textContent.trim().endsWith(':')) line.classList.add('leads-on');
document.title = wanted ? `Day ${wanted}: ${days[wanted - 1].title} · Quantum in Four, Beginner` : 'Beginner notes · Quantum in Four';
document.documentElement.dataset.ready = 'yes';
