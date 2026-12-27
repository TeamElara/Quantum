'use strict';

/* The certificate for finishing a course: all lectures, the four tests and the final test.
   It is drawn here and saved as a one-page PDF. The stripes on it are a double-slit pattern,
   made of single dots, as in the experiment.

   This page trusts the checklist in the browser. Before a certificate is worth money, a server
   has to confirm that the course was really finished. */

const certificateRoute = (course) => `#${course.id}/certificate`;

function courseLeft(course) {
  const { id } = course;
  const lectures = dailyCourses[id].reduce((total, day) => total + day.lectures.length, 0) - courseProgress(course);
  const tests = ['1', '2', '3', '4'].filter((test) => !quizPassed(id, test));
  return { lectures, tests, final: !quizPassed(id, FINAL_TEST), done: !lectures && !tests.length && quizPassed(id, FINAL_TEST) };
}

const certificateNameKey = (id) => `quantum-in-four:certificate-name:${activeLearnerId() || 'guest'}:${id}`;

function drawCertificate(canvas, course, name, date) {
  const W = 2400;
  const H = 1697;           // A4, on its side
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const face = "'Helvetica Neue', Helvetica, Arial, sans-serif";
  const ink = '#161616';
  const copper = '#b04a1f';
  ctx.fillStyle = '#fbfaf7';
  ctx.fillRect(0, 0, W, H);

  // Electrons through two slits, one dot each. The same dots every time.
  let seed = 20261227;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const left = 1560;
  ctx.fillStyle = copper;
  for (let made = 0; made < 9000;) {
    const x = left + random() * (W - left);
    const from = (x - (left + W) / 2) / 150;
    const chance = Math.cos(from * Math.PI * 1.02) ** 2 * Math.exp(-((from / 2.5) ** 2));
    if (random() > chance) continue;
    const y = random() * H;
    ctx.globalAlpha = 0.35 + random() * 0.6;
    ctx.beginPath();
    ctx.arc(x, y, 1.6 + random() * 1.9, 0, Math.PI * 2);
    ctx.fill();
    made++;
  }
  ctx.globalAlpha = 1;

  const text = (words, x, y, size, weight = 400, colour = ink, spacing = '0px') => {
    ctx.font = `${weight} ${size}px ${face}`;
    ctx.letterSpacing = spacing;
    ctx.fillStyle = colour;
    ctx.fillText(words, x, y);
  };
  const x = 170;
  text('Quantum in Four', x, 226, 46, 500);
  text('Certificate of completion', x, 430, 58, 400, copper, '-0.5px');
  let size = 168;
  do { size -= 4; ctx.font = `500 ${size}px ${face}`; ctx.letterSpacing = `${(-size * 0.03).toFixed(1)}px`; } while (ctx.measureText(name).width > 1260 && size > 60);
  text(name, x, 660, size, 500, ink, `${(-size * 0.03).toFixed(1)}px`);
  ctx.fillStyle = ink;
  ctx.fillRect(x, 730, 1260, 4);
  const best = bestScore(course.id, FINAL_TEST);
  text('has completed the course', x, 826, 44, 400, '#5c5c58');
  text(course.title, x, 912, 66, 500, ink, '-1.5px');
  text(`${course.level} level: 120 lectures over 30 days, four weekly tests`, x, 1000, 42, 400, '#3d3d3a');
  text(best ? `and a final test, passed with ${best.score} of ${best.total}.` : 'and a final test, passed.', x, 1058, 42, 400, '#3d3d3a');
  text(date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), x, 1420, 44, 500);
  text('Date', x, 1476, 34, 400, '#5c5c58');
  text('Team Elara', x + 560, 1420, 44, 500);
  text('Course team', x + 560, 1476, 34, 400, '#5c5c58');
}

// The smallest PDF that holds one picture
async function certificatePdf(canvas) {
  const picture = new Uint8Array(await (await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.93))).arrayBuffer());
  const parts = [];
  const starts = [];
  let length = 0;
  const add = (piece) => { const bytes = typeof piece === 'string' ? new TextEncoder().encode(piece) : piece; parts.push(bytes); length += bytes.length; };
  const object = (number, ...pieces) => { starts[number] = length; add(`${number} 0 obj\n`); pieces.forEach(add); add('\nendobj\n'); };
  const page = 'q 841.89 0 0 595.28 0 0 cm /Certificate Do Q';
  add('%PDF-1.4\n');
  object(1, '<< /Type /Catalog /Pages 2 0 R >>');
  object(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  object(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 841.89 595.28] /Contents 4 0 R /Resources << /XObject << /Certificate 5 0 R >> >> >>');
  object(4, `<< /Length ${page.length} >>\nstream\n${page}\nendstream`);
  object(5, `<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${picture.length} >>\nstream\n`, picture, '\nendstream');
  const table = length;
  add(`xref\n0 6\n0000000000 65535 f \n${starts.slice(1).map((start) => `${String(start).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${table}\n%%EOF\n`);
  return new Blob(parts, { type: 'application/pdf' });
}

function renderCertificate(course) {
  const { id, level } = course;
  const left = courseLeft(course);
  let saved = '';
  try { saved = localStorage.getItem(certificateNameKey(id)) ?? ''; } catch { /* Use the account's name. */ }
  let name = saved || activeName;
  const when = new Date(bestScore(id, FINAL_TEST)?.date ?? Date.now());
  const todo = [
    [!left.lectures, `All 120 lectures${left.lectures ? `, ${left.lectures} to go` : ''}`, courseRoute(course)],
    ...['1', '2', '3', '4'].map((test) => [!left.tests.includes(test), `Test ${test}: ${escaped(course.lessons[Number(test) - 1].title)}`, courseRoute(course, test)]),
    [!left.final, 'Final test', finalRoute(course)],
  ];
  views.lesson.className = `shell chapter-view quiz-view ${id}`;
  views.lesson.innerHTML = `<article class="chapter-reader quiz">
    <a class="back-link" href="${courseRoute(course)}">${arrowIcon}${level} course</a>
    <header>
      <h1 class="big" tabindex="-1">${left.done ? 'Your certificate' : 'Earn your certificate'}</h1>
      <p class="chapter-goal">${left.done ? 'You finished the whole course. This is yours.' : 'Finish these, and it is yours. They tick themselves.'}</p>
    </header>
    ${left.done ? `<form class="certificate-form"><label for="certificate-name">Name on the certificate</label>
      <div><input id="certificate-name" maxlength="60" required autocomplete="name" value="${escaped(name)}"><button class="btn btn-primary">${downloadIcon}Download PDF</button></div></form>`
      : `<ul class="certificate-todo">${todo.map(([done, words, to]) => `<li class="${done ? 'is-done' : ''}">${done ? `<span>${checkBox(true)}${words}</span>` : `<a href="${to}">${checkBox(false)}${words}${arrowIcon}</a>`}</li>`).join('')}</ul>`}
    <canvas id="certificate" class="certificate${left.done ? '' : ' is-locked'}" role="img" aria-label="${left.done ? 'Your certificate' : 'What the certificate will look like'}"></canvas>
  </article>`;
  const canvas = views.lesson.querySelector('#certificate');
  const draw = () => drawCertificate(canvas, course, left.done ? name.trim() || ' ' : 'Your name', when);
  draw();
  const form = views.lesson.querySelector('.certificate-form');
  form?.addEventListener('input', (event) => { name = event.target.value; draw(); });
  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    try { localStorage.setItem(certificateNameKey(id), name.trim()); } catch { /* Asked again next time. */ }
    const url = URL.createObjectURL(await certificatePdf(canvas));
    const link = document.createElement('a');
    link.href = url;
    link.download = `quantum-in-four-${id}-certificate.pdf`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  });
}
