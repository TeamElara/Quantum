'use strict';

/* Full written lectures. A course that has them uses them as its four lectures a day.

   Each notes file is plain text, one mark at the start of a line:
     # Day title                     starts a day, which has four lectures
     ## 1.1 | Lecture title          starts a lecture. The first part is the topic number
     ~ One sentence                  what the lecture says, shown under the title
     - point                         a list
     = formula                       a formula on its own line
     | cell | cell                   a table. The first row is the heading
     @ name                          a drawing from figures.js
     + Example ¦ step ¦ step         a worked example
     ! text                          a common mistake
     * text                          a line in the "Remember" box
     ? question ¦ answer             the question at the end. Opening the answer ticks the lecture
   Anything else is a paragraph. Inside a line, **bold**, *italic*, _{subscript} and {top|bottom} work. */

const DAYS_WITH_NOTES = 30;

function inlineNotes(text) {
  return escaped(text)
    .replace(/_\{([^{}]+)\}/g, '<sub>$1</sub>')
    .replace(/\{([^{}|]+)\|([^{}|]+)\}/g, '<span class="frac"><span>$1</span><span class="sr-only"> over </span><span>$2</span></span>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

const plainNotes = (text) => text.replace(/_\{([^{}]+)\}/g, '$1').replace(/\{([^{}|]+)\|([^{}|]+)\}/g, '$1/$2').replace(/\*/g, '');

// A cell may itself hold a ket such as |A⟩, so only a bar with spaces on both sides divides cells
function tableCells(line) {
  const row = line.slice(2);
  return row.startsWith('| ') ? ['', ...row.slice(2).split(' | ')] : row.split(' | ');
}

function notesMarkup(lines) {
  const html = [];
  for (let i = 0; i < lines.length; i++) {
    const mark = lines[i].slice(0, 2);
    const rest = lines[i].slice(2);
    const run = () => { const from = i; while (lines[i + 1]?.startsWith(mark)) i++; return lines.slice(from, i + 1); };
    if (mark === '- ') html.push(`<ul>${run().map((line) => `<li>${inlineNotes(line.slice(2))}</li>`).join('')}</ul>`);
    else if (mark === '= ') html.push(`<p class="formula">${inlineNotes(rest)}</p>`);
    else if (mark === '| ') {
      const [head, ...rows] = run().map(tableCells);
      html.push(`<div class="note-table" tabindex="0" role="group" aria-label="Table"><table><thead><tr>${head.map((cell) => `<th scope="col">${inlineNotes(cell)}</th>`).join('')}</tr></thead>
        <tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${inlineNotes(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
    } else if (mark === '@ ') html.push(noteFigure(rest));
    else if (mark === '+ ') {
      const [title, ...steps] = rest.split('¦').map((part) => part.trim());
      html.push(`<section class="note-box note-example"><h2>Example</h2><p class="note-task">${inlineNotes(title)}</p><ol>${steps.map((step) => `<li>${inlineNotes(step)}</li>`).join('')}</ol></section>`);
    } else if (mark === '! ') html.push(`<section class="note-box note-mistake"><h2>Common mistake</h2><p>${inlineNotes(rest)}</p></section>`);
    else if (mark === '* ') html.push(`<section class="note-box note-remember"><h2>Remember</h2><ul>${run().map((line) => `<li>${inlineNotes(line.slice(2))}</li>`).join('')}</ul></section>`);
    else html.push(`<p>${inlineNotes(lines[i])}</p>`);
  }
  return html.join('');
}

const writtenDays = {};

function addNotes(level, source) {
  const days = writtenDays[level] ??= [];
  for (const block of source.trim().split(/^# /m).filter(Boolean)) {
    const [title, ...parts] = block.split(/^## /m);
    const lectures = parts.map((part) => {
      const [heading, ...lines] = part.trim().split(/\r?\n/).filter((line) => line.trim());
      const [topic, name] = heading.split(' | ');
      const lead = lines.shift();
      const last = lines.pop();
      if (!name || !lead?.startsWith('~ ') || !last?.startsWith('? ')) throw new Error(`Incomplete lecture: ${heading}`);
      const [practice, solution] = last.slice(2).split(' ¦ ');
      if (!solution) throw new Error(`No answer in: ${heading}`);
      return { title: name, topic, reading: lead.slice(2), practice, solution, lines, text: plainNotes([lead.slice(2), ...lines].join(' ')) };
    });
    if (lectures.length !== 4) throw new Error(`Expected four lectures in ${title.trim()}`);
    days.push({ title: title.trim(), lectures });
  }
  if (days.length > DAYS_WITH_NOTES) throw new Error(`Too many days in ${level}`);
  if (days.length === DAYS_WITH_NOTES) dailyCourses[level] = days;
}

const hasNotes = id => {
  const first = dailyCourses[id]?.[0]?.lectures[0];
  return Boolean(first?.written || first?.lines);
};

/* ---------- The notes as PDF files, made by tools/make-pdfs.mjs ---------- */
const downloadIcon = '<svg class="ico" aria-hidden="true" viewBox="0 0 16 16"><path d="M8 1.8v8.4M4.4 6.8 8 10.4l3.6-3.6M2 13.8h12"/></svg>';
const dayPdf = (id, day) => `pdf/quantum-in-four-${id}-day-${String(day).padStart(2, '0')}.pdf`;
const allNotesPdf = (id) => `pdf/quantum-in-four-${id}-all-notes.pdf`;
function pdfLink(id, day) {
  if (!isEnrolled(id)) return '';
  const label = day ? `${topicName(day)} PDF` : 'All notes PDF';
  const css = day ? 'pdf-link' : 'btn btn-quiet';
  if (!cloud) return `<a class="${css}" href="${day ? dayPdf(id, day) : allNotesPdf(id)}" download>${downloadIcon}<span>${label}</span></a>`;
  return `<button class="${css}" type="button" data-pdf-course="${id}" data-pdf-day="${day ?? 'all'}">${downloadIcon}<span>${label}</span></button>`;
}

globalThis.document?.addEventListener('click', async event => {
  const button = event.target.closest('button[data-pdf-course]');
  if (!button || button.disabled) return;
  const { pdfCourse, pdfDay } = button.dataset;
  button.disabled = true;
  button.setAttribute('aria-busy', 'true');
  try {
    const { data } = await cloud.loadContent(pdfCourse, `pdf/${pdfDay}`);
    const bytes = Uint8Array.from(atob(data), char => char.charCodeAt(0));
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = (pdfDay === 'all' ? allNotesPdf(pdfCourse) : dayPdf(pdfCourse, pdfDay)).split('/').pop();
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
  } catch (error) {
    showCloudStatus(error.message);
  } finally {
    button.disabled = false;
    button.removeAttribute('aria-busy');
  }
});

// The reading page for one lecture
function lectureNotes(id, day, lecture, current = dailyCourses[id][day - 1].lectures[lecture - 1]) {
  const { resources } = lectureMedia[`${id}/${day}/${lecture}`] ?? {};
  return `<header class="note-head">
      <div class="note-top"><p class="chapter-meta">${topicName(day)} · Lecture ${lecture} of 4 · ${/^\d/.test(current.topic) ? 'Topic ' : ''}${escaped(current.topic)}</p>${pdfLink(id, day)}</div>
      <h1 tabindex="-1">${escaped(current.title)}</h1>
      <p class="note-lead">${inlineNotes(current.reading)}</p>
    </header>
    <div class="notes">${notesMarkup(current.lines)}</div>
    ${resources?.length ? `<ul class="media-links">${resources.map((resource) => `<li><a href="${escaped(resource.url)}">${escaped(resource.title)}</a></li>`).join('')}</ul>` : ''}
    <section class="note-box note-check">
      <h2>Check yourself</h2>
      <p class="note-task">${inlineNotes(current.practice)}</p>
      <details id="note-answer"><summary>Show the answer</summary><p>${inlineNotes(current.solution)}</p></details>
      <p class="auto-note" id="note-tick"></p>
    </section>`;
}

/* ---------- The video or animation beside the notes ---------- */
const playIcon = '<svg class="media-play" aria-hidden="true" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22.5"/><path d="M19.5 15.5v17l14-8.5z"/></svg>';
const isVideoFile = (src) => /\.(mp4|webm|m4v|mov|ogv)([?#].*)?$/i.test(src ?? '');
const youtubeId = (src) => src.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{11})/)?.[1];

function mediaElement(src, media, kind, title) {
  const name = escaped(`${kind === 'video' ? 'Video' : 'Animation'}: ${title}`);
  if (isVideoFile(src)) {
    // Off until the learner turns them on in the video's menu: in this small player they cover the picture
    const captions = kind === 'video' && media.captions ? `<track kind="captions" srclang="en" label="English" src="${escaped(media.captions)}">` : '';
    return `<video controls playsinline preload="metadata" aria-label="${name}" src="${escaped(src)}"${kind === 'video' && media.poster ? ` poster="${escaped(media.poster)}"` : ''}${kind === 'animation' ? ' loop' : ''}>${captions}</video>`;
  }
  if (/\.(gif|png|jpe?g|webp|avif|svg)([?#].*)?$/i.test(src)) return `<img src="${escaped(src)}" alt="${name}">`;
  const youtube = youtubeId(src);
  return `<iframe src="${youtube ? `https://www.youtube-nocookie.com/embed/${youtube}` : escaped(src)}" title="${name}" allow="fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe>`;
}

// Fills the place beside the notes. Without a file, the galaxy stays there and says so.
function renderLectureMedia(id, day, lecture, wanted) {
  const media = lectureMedia[`${id}/${day}/${lecture}`] ?? {};
  const { title } = dailyCourses[id][day - 1].lectures[lecture - 1];
  const kinds = ['video', 'animation'].filter((kind) => media[kind]);
  const kind = kinds.includes(wanted) ? wanted : kinds[0];
  const slot = document.querySelector('#lecture-media');
  const bar = document.querySelector('#media-bar');
  const names = { video: 'Video', animation: 'Animation' };
  slot.parentElement.classList.toggle('has-media', Boolean(kind));
  slot.innerHTML = kind ? mediaElement(media[kind], media, kind, title)
    : `<div class="media-empty">${playIcon}<p><strong>Video coming soon</strong><span>The notes have everything you need until then.</span></p></div>`;
  bar.innerHTML = kinds.length > 1
    ? `<div class="chips" role="group" aria-label="Choose what to watch">${kinds.map((item) => `<button type="button" class="chip" data-kind="${item}" aria-pressed="${item === kind}">${names[item]}</button>`).join('')}</div>`
    : kind ? `<span>${names[kind]}</span>` : '';
  bar.insertAdjacentHTML('beforeend', '<span class="auto-note" id="video-note"></span>');
  for (const button of bar.querySelectorAll('[data-kind]')) button.addEventListener('click', () => {
    renderLectureMedia(id, day, lecture, button.dataset.kind);
    bar.querySelector(`[data-kind="${button.dataset.kind}"]`).focus();
  });
  const video = kind === 'video' && slot.querySelector('video');
  if (video) followLecture(video, document.querySelector('#video-note'), id, day, lecture);
}

function clearLectureMedia() {
  const slot = document.querySelector('#lecture-media');
  slot.replaceChildren();
  slot.parentElement.classList.remove('has-media');   // the galaxy comes back
}

// Shown unless the learner hides it. The choice is kept for the next lectures.
const mediaChoiceKey = 'quantum-in-four:lecture-media';
let mediaHidden = false;
try { mediaHidden = localStorage.getItem(mediaChoiceKey) === 'hidden'; } catch { /* It starts visible. */ }

function showMediaChoice() {
  document.querySelector('#daily-view').classList.toggle('media-off', mediaHidden);
  const button = document.querySelector('#media-toggle');
  if (!button) return;
  button.setAttribute('aria-expanded', String(!mediaHidden));
  button.lastElementChild.textContent = mediaHidden ? 'Show video' : 'Hide video';
}

function toggleMedia(id, day, lecture) {
  mediaHidden = !mediaHidden;
  try { localStorage.setItem(mediaChoiceKey, mediaHidden ? 'hidden' : 'shown'); } catch { /* Kept for this visit. */ }
  if (mediaHidden) clearLectureMedia();       // nothing goes on playing out of sight
  else renderLectureMedia(id, day, lecture);
  showMediaChoice();
}
