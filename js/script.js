let isPressed = false;
let sensors = 2;
let pressureLevel = 3;
let capCharge = 0;
let steps = 0;
let totalEnergy = 0;
let tickCount = 0;
let waveData = new Array(80).fill(0);
let logLines = [];

const pressureLabels = ['', 'Very Low', 'Low', 'Medium', 'High', 'Max'];
const pressureVoltMap = {
  1: [0.2, 0.6],
  2: [0.4, 1.0],
  3: [0.9, 1.8],
  4: [1.8, 2.7],
  5: [2.3, 3.1]
};

function setSensors(n) {
  sensors = n;
  ['s1', 's2', 's3'].forEach((id, i) => {
    document.getElementById(id).className = 'sc-btn' + (i + 1 === n ? ' sel' : '');
  });
  const row = document.getElementById('piezoRow');
  row.innerHTML = '';
  for (let i = 0; i < n; i++) {
    const d = document.createElement('div');
    d.className = 'piezo';
    d.id = 'p' + i;
    d.textContent = 'P' + (i + 1);
    row.appendChild(d);
  }
}

function updatePressure(v) {
  pressureLevel = parseInt(v);
  document.getElementById('pressureVal').textContent = pressureLabels[pressureLevel];
}

function stepOn() {
  isPressed = true;
  document.getElementById('tileBtn').classList.add('pressed');
  steps++;
  document.getElementById('statSteps').textContent = steps;
  addLog('Step detected! Pressure: ' + pressureLabels[pressureLevel], 'ok');
  addLog('Piezo sensors generating AC voltage...', 'info');
}

function stepOff() {
  isPressed = false;
  document.getElementById('tileBtn').classList.remove('pressed');
  addLog('Foot lifted — capacitor discharging', 'warn');
}

function addLog(msg, type) {
  const now = new Date();
  const ts = now.getSeconds().toString().padStart(2, '0') + '.' +
    Math.floor(now.getMilliseconds() / 100);
  logLines.unshift({ msg: '[' + ts + 's] ' + msg, type });
  if (logLines.length > 7) logLines.pop();
  const c = document.getElementById('logContainer');
  c.innerHTML = logLines
    .map(l => `<div class="log-line ${l.type}">&gt; ${l.msg}</div>`)
    .join('');
}

function randBetween(a, b) { return a + Math.random() * (b - a); }

function tick() {
  tickCount++;
  const [minV, maxV] = pressureVoltMap[pressureLevel];
  const sensorMult = 0.55 + sensors * 0.25;

  if (isPressed) {
    const rawAC = randBetween(minV, maxV) * sensorMult;
    const clipped = Math.min(rawAC, 4.8);

    for (let i = 0; i < sensors; i++) {
      const el = document.getElementById('p' + i);
      if (el) el.className = 'piezo active';
    }

    const diodeNames = ['D1', 'D2', 'D3', 'D4'];
    ['d1', 'd2', 'd3', 'd4'].forEach((id, i) => {
      const el = document.getElementById(id);
      el.className = 'diode conducting';
      el.textContent = diodeNames[i] + ' — conducting ✓';
    });

    capCharge = Math.min(100, capCharge + clipped * 7);
    const vdc = (capCharge / 100) * 4.5;
    const adc = Math.round(vdc * 1023 / 5);
    const vCalc = parseFloat((adc * 5.0 / 1023).toFixed(3));

    updateDisplays(capCharge, vdc, adc, vCalc, clipped);

    const power = vCalc * vCalc / 10;
    totalEnergy += power * 0.1;
    document.getElementById('statP').textContent = (power * 1000).toFixed(2);
    document.getElementById('statE').textContent = totalEnergy.toFixed(2);

    ['fa1', 'fa2', 'fa3', 'fa4'].forEach(id =>
      document.getElementById(id).className = 'flow-arrow active');

    waveData.push(clipped * Math.sin(tickCount * 0.9) * 0.5 + clipped * 0.5);

    if (tickCount % 5 === 0)
      addLog('V_out = ' + vCalc.toFixed(3) + ' V  |  ADC = ' + adc, 'ok');

  } else {
    for (let i = 0; i < sensors; i++) {
      const el = document.getElementById('p' + i);
      if (el) el.className = 'piezo';
    }
    ['d1', 'd2', 'd3', 'd4'].forEach((id, i) => {
      const el = document.getElementById(id);
      el.className = 'diode';
      el.textContent = ['D1', 'D2', 'D3', 'D4'][i] + ' — 1N4007';
    });

    capCharge = Math.max(0, capCharge - 1.2);
    const vdc = (capCharge / 100) * 4.5;
    const adc = Math.round(vdc * 1023 / 5);
    const vCalc = parseFloat((adc * 5.0 / 1023).toFixed(3));

    updateDisplays(capCharge, vdc, adc, vCalc, 0);

    document.getElementById('statP').textContent =
      (vCalc * vCalc / 10 * 1000).toFixed(2);

    ['fa1', 'fa2', 'fa3', 'fa4'].forEach(id =>
      document.getElementById(id).className = 'flow-arrow');

    waveData.push(0);
  }

  if (waveData.length > 80) waveData.shift();
  drawWave();
}

function updateDisplays(cap, vdc, adc, vCalc, rawAC) {
  document.getElementById('capFill').style.width = cap.toFixed(0) + '%';
  document.getElementById('capCharge').textContent = cap.toFixed(0);
  document.getElementById('vdc').textContent = vdc.toFixed(2);
  document.getElementById('vDivBar').style.width = Math.min(100, (vdc / 5) * 100).toFixed(1) + '%';
  document.getElementById('adcDisplay').textContent = String(adc).padStart(4, '0');
  document.getElementById('adcVal2').textContent = String(adc).padStart(4, '0');
  document.getElementById('calcDisplay').textContent = vCalc.toFixed(3);
  document.getElementById('lcdLine2').textContent = 'Voltage: ' + vCalc.toFixed(2) + ' V ';
  document.getElementById('statV').textContent = vCalc.toFixed(2);
  document.getElementById('energyBar').style.width = Math.min(100, cap).toFixed(0) + '%';

  ['led1', 'led2', 'led3'].forEach((id, i) => {
    const thresholds = [0.8, 1.6, 2.5];
    document.getElementById(id).className = 'led' + (vCalc >= thresholds[i] ? ' on' : '');
  });
}

function drawWave() {
  const canvas = document.getElementById('waveCanvas');
  const dpr = window.devicePixelRatio || 1;
  canvas.width = canvas.offsetWidth * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, 1);
  const w = canvas.offsetWidth || 300;
  const h = 60;
  ctx.clearRect(0, 0, w, h);

  ctx.strokeStyle = '#212a35';
  ctx.lineWidth = 0.5;
  ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();

  ctx.strokeStyle = '#f0c040';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  const step = w / (waveData.length - 1);
  waveData.forEach((v, i) => {
    const x = i * step;
    const y = h / 2 - (v / 5) * (h / 2 - 5);
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.stroke();
}

function init() {
  addLog('System booting...', 'info');
  addLog('Arduino Uno ready — ATmega328P @ 16MHz', 'ok');
  addLog('LCD 16x2 initialized via LiquidCrystal', 'ok');
  addLog('Analog pin A0 ready for piezo input', 'ok');
  addLog('Waiting for footstep input...', 'warn');

  setInterval(tick, 100);
}

document.addEventListener('DOMContentLoaded', init);
