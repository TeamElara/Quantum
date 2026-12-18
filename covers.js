'use strict';

// Draw the course covers at twice their desktop display size.
function cover(id, center, edge) {
  const canvas = document.getElementById(id);
  canvas.width = 960;
  canvas.height = 540;
  const context = canvas.getContext('2d');
  const light = context.createRadialGradient(480, 240, 40, 480, 240, 550);
  light.addColorStop(0, center);
  light.addColorStop(1, edge);
  context.fillStyle = light;
  context.fillRect(0, 0, canvas.width, canvas.height);
  return context;
}

function drawOrbitals() {
  const context = cover('foundations-art', '#36246d', '#121332');
  context.translate(480, 270);
  context.rotate(-0.45);
  context.lineWidth = 1.4;
  for (let ring = 0; ring < 45; ring++) {
    context.strokeStyle = ring % 9 === 0 ? '#edbdffbf' : '#ab86ff4a';
    context.beginPath();
    context.ellipse(0, 0, 428, 98 + ring * 4, 0.012 * ring, 0, 2 * Math.PI);
    context.stroke();
  }
  context.shadowColor = '#ff91f8';
  context.shadowBlur = 30;
  context.fillStyle = '#ffe6fa';
  for (const [x, y] of [[-392, 40], [341, -94], [90, 245]]) {
    context.beginPath();
    context.arc(x, y, 11, 0, Math.PI * 2);
    context.fill();
  }
}

function drawCircuitCover() {
  const context = cover('circuits-art', '#0b4659', '#031a35');
  context.strokeStyle = '#81efff96';
  context.lineWidth = 3;
  context.shadowColor = '#32cdea';
  context.shadowBlur = 12;
  for (let row = 0; row < 7; row++) {
    const y = 52 + row * 73;
    const gateX = 75 + ((row * 163) % 790);
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(gateX - 22, y);
    context.moveTo(gateX + 22, y);
    context.lineTo(960, y);
    context.stroke();
    context.strokeRect(gateX - 22, y - 22, 44, 44);
    context.fillStyle = '#98f3ff';
    context.fillRect(gateX - 7, y - 7, 14, 14);
    if (row % 2 === 0 && row < 6) {
      const x = 813 - row * 176;
      context.fillRect(x - 7, y - 7, 14, 14);
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x, y + 93);
      context.stroke();
      context.beginPath();
      context.arc(x, y + 73, 20, 0, Math.PI * 2);
      context.stroke();
    }
  }
}

function drawInterference() {
  const context = cover('algorithms-art', '#702339', '#270f2a');
  for (let wave = 0; wave < 64; wave++) {
    context.beginPath();
    context.strokeStyle = wave % 10 === 0 ? '#ffe4b7' : '#ff9c807a';
    context.lineWidth = wave % 10 === 0 ? 2 : 1;
    for (let x = 0; x <= 960; x += 3) {
      const amplitude = 95 + wave * 2.1;
      const y = 270 + amplitude * Math.sin(x / 106 + wave / 28) + 65 * Math.cos(x / 58 - wave / 40);
      context.lineTo(x, y);
    }
    context.stroke();
  }
}

drawOrbitals();
drawCircuitCover();
drawInterference();
