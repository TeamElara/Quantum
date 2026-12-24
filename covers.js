'use strict';

function createCover(id, background, dots) {
  const canvas = document.getElementById(id);
  canvas.width = 800;
  canvas.height = 300;
  const context = canvas.getContext('2d');
  context.fillStyle = background;
  context.fillRect(0, 0, 800, 300);
  context.fillStyle = dots;
  for (let y = 14; y < 300; y += 24) {
    for (let x = 16; x < 800; x += 24) {
      context.beginPath();
      context.arc(x, y, 2, 0, Math.PI * 2);
      context.fill();
    }
  }
  context.lineCap = 'round';
  context.lineJoin = 'round';
  return context;
}

function drawOrbitals() {
  const context = createCover('beginner-art', '#e9e2fa', '#cfc3eb');
  context.translate(400, 150);
  context.fillStyle = '#f8f4ff';
  context.beginPath();
  context.arc(0, 0, 92, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = '#54418e';
  context.lineWidth = 4;
  for (const angle of [-0.65, 0, 0.65]) {
    context.beginPath();
    context.ellipse(0, 0, 145, 46, angle, 0, Math.PI * 2);
    context.stroke();
  }
  for (const [x, y, radius, color] of [[0, 0, 14, '#5541b0'], [122, -56, 13, '#ec9d68'], [-112, -30, 10, '#698b76']]) {
    context.fillStyle = color;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }
}

function drawCircuitCover() {
  const context = createCover('intermediate-art', '#dff0e8', '#bfdacb');
  context.strokeStyle = '#37745e';
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(195, 102);
  context.lineTo(605, 102);
  context.moveTo(195, 198);
  context.lineTo(605, 198);
  context.moveTo(496, 102);
  context.lineTo(496, 198);
  context.stroke();
  context.fillStyle = '#37745e';
  context.beginPath();
  context.arc(496, 102, 11, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#f8fffb';
  context.beginPath();
  context.arc(496, 198, 23, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.beginPath();
  context.moveTo(483, 198);
  context.lineTo(509, 198);
  context.moveTo(496, 185);
  context.lineTo(496, 211);
  context.stroke();
  context.beginPath();
  context.roundRect(276, 65, 74, 74, 14);
  context.fill();
  context.stroke();
  context.fillStyle = '#275846';
  context.font = 'bold 34px Consolas';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText('H', 313, 102);
}

function drawInterference() {
  const context = createCover('advanced-art', '#faebd7', '#eacfb2');
  const waves = [
    { color: '#bc775d', amplitude: 39, offset: 5 },
    { color: '#a34a50', amplitude: 67, offset: 0 },
    { color: '#795179', amplitude: 85, offset: -6 }
  ];
  for (const { color, amplitude, offset } of waves) {
    context.beginPath();
    context.strokeStyle = color;
    context.lineWidth = 5;
    context.moveTo(160, 150 + offset);
    for (let x = 160; x <= 640; x += 3) {
      const position = (x - 160) / 480;
      const y = 150 + offset + amplitude * Math.sin(position * Math.PI) * Math.sin(position * 4 * Math.PI + offset / 18);
      context.lineTo(x, y);
    }
    context.stroke();
  }
}

drawOrbitals();
drawCircuitCover();
drawInterference();

const wave = document.querySelector('#hero-wave');
const waveContext = wave.getContext('2d');
const ramp = waveContext.createLinearGradient(0, 0, 0, wave.height);
ramp.addColorStop(0, '#272044');
ramp.addColorStop(1, '#19162d');
waveContext.fillStyle = ramp;
waveContext.fillRect(0, 0, wave.width, wave.height);
waveContext.strokeStyle = '#ffffff20';
waveContext.lineWidth = 1;
for (let x = 20; x < wave.width; x += 32) {
  waveContext.beginPath();
  waveContext.moveTo(x, 0);
  waveContext.lineTo(x, wave.height);
  waveContext.stroke();
}
for (let y = 17; y < wave.height; y += 32) {
  waveContext.beginPath();
  waveContext.moveTo(0, y);
  waveContext.lineTo(wave.width, y);
  waveContext.stroke();
}
waveContext.beginPath();
waveContext.moveTo(0, 175);
waveContext.lineTo(wave.width, 175);
waveContext.strokeStyle = '#ccb6f883';
waveContext.stroke();

const waveAt = x => 175 - Math.sin(x / 32) * Math.exp(-(((x - 340) / 158) ** 2)) * 105;
waveContext.beginPath();
waveContext.moveTo(0, 175);
for (let x = 0; x <= wave.width; x += 2) waveContext.lineTo(x, waveAt(x));
waveContext.lineTo(wave.width, 175);
waveContext.closePath();
waveContext.fillStyle = '#8f6af145';
waveContext.fill();
waveContext.beginPath();
waveContext.moveTo(0, waveAt(0));
for (let x = 2; x <= wave.width; x += 2) waveContext.lineTo(x, waveAt(x));
waveContext.strokeStyle = '#dec3ff';
waveContext.lineWidth = 4;
waveContext.stroke();

const heroStage = document.querySelector('.hero-stage');
const heroSection = document.querySelector('.hero');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let scrollFrame = 0;

function updateStage() {
  scrollFrame = 0;
  if (reducedMotion.matches) {
    heroStage.style.removeProperty('--turn');
    return;
  }
  const range = Math.min(450, heroSection.offsetHeight);
  if (!range) return;
  const traveled = -heroSection.getBoundingClientRect().top;
  const progress = Math.max(0, Math.min(1, traveled / range));
  heroStage.style.setProperty('--turn', String(progress));
}
function scheduleStage() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateStage);
}

window.addEventListener('scroll', scheduleStage, { passive: true });
window.addEventListener('resize', scheduleStage);
window.addEventListener('hashchange', scheduleStage);
reducedMotion.addEventListener('change', scheduleStage);
updateStage();

const trackCatalog = document.querySelector('#courses');
const trackScroll = trackCatalog.querySelector('.track-scroll');
const trackStage = trackCatalog.querySelector('.track-stage');
const trackGrid = trackCatalog.querySelector('.course-grid');
const trackCards = [...trackGrid.querySelectorAll('.course-card')];
const trackControls = trackCatalog.querySelector('.track-controls');
const trackButtons = [...trackControls.querySelectorAll('button')];
const circle = 2 * Math.PI;
let trackTurn = 0;
let selectedTurn = null;
let selectionScroll = 0;
let trackFrame = 0;
let lastTrackFrame = 0;
let activeTrack = -1;
let orbitRadius = 0;
let scrollStart = 0;
let scrollRange = 0;

function closestTurn(target) {
  const count = trackCards.length;
  return target + count * Math.round((trackTurn - target) / count);
}

function measureTrack() {
  orbitRadius = trackGrid.clientWidth * 0.37;
  scrollRange = trackScroll.offsetHeight - trackStage.offsetHeight;
  const pinTop = parseFloat(getComputedStyle(trackStage).top) || 0;
  scrollStart = window.scrollY + trackScroll.getBoundingClientRect().top - pinTop;
  scheduleTracks();
}

function scrollTurn() {
  if (scrollRange <= 0) return trackTurn;
  const progress = (window.scrollY - scrollStart) / scrollRange;
  return Math.max(0, Math.min(1, progress)) * (trackCards.length - 1);
}

function drawTrackCards() {
  const active = ((Math.round(trackTurn) % trackCards.length) + trackCards.length) % trackCards.length;
  trackCards.forEach((card, index) => {
    const angle = circle * (index - trackTurn) / trackCards.length;
    const x = Math.sin(angle);
    const depth = Math.cos(angle);
    const y = (1 - depth) * 12 - x * 15;
    const scale = 0.79 + 0.21 * depth;
    card.style.setProperty('--track-transform', `translate3d(${x * orbitRadius}px, ${y}px, 0) rotateY(${-x * 43}deg) rotate(${x * 7}deg) scale(${scale})`);
    card.style.setProperty('--track-depth', String(1 + Math.round((depth + 1) * 100)));
  });
  if (active !== activeTrack) {
    activeTrack = active;
    trackButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === active)));
  }
}

function updateTracks(now) {
  trackFrame = 0;
  if (reducedMotion.matches || !orbitRadius) return;
  const elapsed = lastTrackFrame ? Math.min(36, now - lastTrackFrame) : 1000 / 60;
  const target = selectedTurn ?? closestTurn(scrollTurn());
  const distance = target - trackTurn;
  const blend = 1 - Math.exp(-elapsed / 95);
  trackTurn = Math.abs(distance) < 0.002 ? target : trackTurn + distance * blend;
  drawTrackCards();
  lastTrackFrame = trackTurn === target ? 0 : now;
  if (trackTurn !== target) scheduleTracks();
}

function scheduleTracks() {
  if (!trackFrame) trackFrame = requestAnimationFrame(updateTracks);
}

function selectTrack(index, immediate = false) {
  selectedTurn = closestTurn(index);
  selectionScroll = window.scrollY;
  if (immediate) trackTurn = selectedTurn;
  scheduleTracks();
}

function syncTrackMotion() {
  trackCatalog.classList.toggle('track-enhanced', !reducedMotion.matches);
  trackControls.hidden = reducedMotion.matches;
  lastTrackFrame = 0;
  measureTrack();
}

trackControls.addEventListener('click', event => {
  const button = event.target.closest('[data-track]');
  if (button) selectTrack(Number(button.dataset.track));
});

trackGrid.addEventListener('focusin', event => {
  const card = event.target.closest('.course-card:focus-visible');
  if (card && !reducedMotion.matches) selectTrack(trackCards.indexOf(card), true);
});

window.addEventListener('scroll', () => {
  if (Math.abs(window.scrollY - selectionScroll) > 18) selectedTurn = null;
  scheduleTracks();
}, { passive: true });
window.addEventListener('resize', measureTrack);
window.addEventListener('hashchange', measureTrack);
const trackSize = new ResizeObserver(measureTrack);
trackSize.observe(trackScroll);
trackSize.observe(heroSection);
reducedMotion.addEventListener('change', syncTrackMotion);
syncTrackMotion();
