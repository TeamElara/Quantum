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
const lessonStatus = document.querySelector('#lesson-status');
const progressKey = 'quantum-in-four:first-qubit';

try {
  if (localStorage.getItem(progressKey) === 'complete') lessonStatus.textContent = 'Complete';
} catch {
  // The lesson still works in browsers that block local storage.
}

challenge.addEventListener('change', () => { feedback.textContent = ''; });
challenge.addEventListener('submit', (event) => {
  event.preventDefault();
  if (new FormData(challenge).get('answer') === 'zero') {
    feedback.textContent = 'Correct. Applying H twice returns the qubit to |0⟩. Try it in the circuit builder.';
    lessonStatus.textContent = 'Complete';
    try { localStorage.setItem(progressKey, 'complete'); } catch { /* Current page still shows completion. */ }
  } else {
    feedback.textContent = 'Try again. Add H twice and compare the result with a circuit that has only one H.';
  }
});

const canvas = document.querySelector('#qubit-art');
const ctx = canvas.getContext('2d');

function drawQubit() {
  const { width, height } = canvas.getBoundingClientRect();
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const centerX = width * 0.5;
  const centerY = height * 0.5;
  const radius = Math.min(width, height) * 0.32;

  const halo = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius * 2);
  halo.addColorStop(0, 'rgba(143, 124, 247, 0.22)');
  halo.addColorStop(1, 'rgba(21, 21, 22, 0)');
  ctx.fillStyle = halo;
  ctx.clearRect(0, 0, width, height);
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
  for (let x = 14; x < width; x += 18) {
    for (let y = 14; y < height; y += 18) ctx.fillRect(x, y, 1, 1);
  }

  function ellipse(horizontal, vertical, rotation, ink, offset = 0) {
    ctx.beginPath();
    ctx.ellipse(centerX, centerY + offset, horizontal, vertical, rotation, 0, Math.PI * 2);
    ctx.strokeStyle = ink;
    ctx.stroke();
  }

  ctx.lineWidth = 1;
  ellipse(radius, radius, 0, '#d8d8dc');
  for (const tilt of [-0.72, 0, 0.72]) ellipse(radius * 0.37, radius, tilt, 'rgba(237, 237, 237, 0.28)');
  for (const latitude of [-0.55, 0, 0.55]) {
    const span = Math.sqrt(1 - latitude ** 2) * radius;
    ellipse(span, span * 0.23, 0, 'rgba(237, 237, 237, 0.28)', radius * latitude);
  }
  ctx.beginPath();
  ctx.moveTo(centerX, centerY - radius * 1.12);
  ctx.lineTo(centerX, centerY + radius * 1.12);
  ctx.strokeStyle = 'rgba(237, 237, 237, 0.45)';
  ctx.stroke();
  ctx.font = '13px ui-monospace, Menlo, Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ededed';
  ctx.fillText('|0⟩', centerX, centerY - radius * 1.16);
  ctx.fillText('|1⟩', centerX, centerY + radius * 1.24);

  const endX = centerX + radius * 0.74;
  const endY = centerY - radius * 0.58;
  ctx.beginPath();
  ctx.moveTo(centerX, centerY);
  ctx.lineTo(endX, endY);
  ctx.strokeStyle = '#e9a83e';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(endX, endY, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#ef6b6b';
  ctx.shadowColor = '#ef6b6b';
  ctx.shadowBlur = 17;
  ctx.fill();
  ctx.shadowBlur = 0;
}

if (ctx) {
  drawQubit();
  window.addEventListener('resize', drawQubit);
}
