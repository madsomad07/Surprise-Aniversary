// ===== Tombol buka kejutan =====
const openBtn = document.getElementById('openBtn');
const bgm = document.getElementById('bgm');
const musicBtn = document.getElementById('musicBtn');
bgm.volume = 0.6;

function setMusicState(playing) {
  musicBtn.classList.toggle('paused', !playing);
}
setMusicState(false);

openBtn.addEventListener('click', () => {
  bgm.play().then(() => setMusicState(true)).catch(() => setMusicState(false));
  document.body.classList.remove('locked');
  burst(80, window.innerWidth / 2, window.innerHeight / 2);
  document.getElementById('ucapan').scrollIntoView({ behavior: 'smooth' });
});

musicBtn.addEventListener('click', () => {
  if (bgm.paused) { bgm.play().then(() => setMusicState(true)).catch(() => {}); }
  else { bgm.pause(); setMusicState(false); }
});

// tombol musik disembunyikan saat halaman awal terlihat
new IntersectionObserver(entries => {
  entries.forEach(e => musicBtn.classList.toggle('hidden', e.isIntersecting));
}, { threshold: 0.5 }).observe(document.getElementById('cover'));

// ===== Hati melayang di cover =====
const heartsBox = document.getElementById('hearts');
const heartIcons = ['💜', '💙', '🤍', '🩵'];
for (let i = 0; i < 18; i++) {
  const h = document.createElement('span');
  h.className = 'heart';
  h.textContent = heartIcons[i % heartIcons.length];
  h.style.left = Math.random() * 100 + '%';
  h.style.fontSize = 14 + Math.random() * 22 + 'px';
  h.style.animationDuration = 7 + Math.random() * 8 + 's';
  h.style.animationDelay = Math.random() * 8 + 's';
  heartsBox.appendChild(h);
}

// ===== Parallax + progress bar =====
const parallaxEls = document.querySelectorAll('[data-speed]');
const shiftEls = document.querySelectorAll('[data-hspeed], [data-vspeed]');
const bar = document.getElementById('progressBar');
let ticking = false;

function updateParallax() {
  const vh = window.innerHeight;
  parallaxEls.forEach(el => {
    const speed = parseFloat(el.dataset.speed);
    const r = el.getBoundingClientRect();
    const center = r.top + r.height / 2 - vh / 2;
    // simpan posisi dasar supaya tidak menumpuk dengan rotasi CSS
    el.style.setProperty('translate', `0 ${(-center * speed).toFixed(1)}px`);
  });
  // parallax horizontal (baris foto) & drift elemen harapan, pakai transform
  shiftEls.forEach(el => {
    const hs = parseFloat(el.dataset.hspeed || 0);
    const vs = parseFloat(el.dataset.vspeed || 0);
    const r = el.getBoundingClientRect();
    const center = r.top + r.height / 2 - vh / 2;
    // positif: mulai dari kanan lalu bergeser ke kiri saat scroll ke bawah
    el.style.transform = `translate(${(center * hs).toFixed(1)}px, ${(-center * vs).toFixed(1)}px)`;
  });
  const max = document.documentElement.scrollHeight - vh;
  bar.style.width = (window.scrollY / max) * 100 + '%';
  ticking = false;
}
window.addEventListener('scroll', () => {
  if (!ticking) { requestAnimationFrame(updateParallax); ticking = true; }
}, { passive: true });
window.addEventListener('resize', updateParallax);
updateParallax();

// ===== Perjalanan cinta: garis peta mengikuti scroll =====
const jMap = document.getElementById('journeyMap');
const jSvg = document.getElementById('journeySvg');
const jBase = document.getElementById('journeyBase');
const jProg = document.getElementById('journeyProg');
const jDot = document.getElementById('journeyDot');
const jMarkers = [...jMap.querySelectorAll('.marker')];
let jLen = 0, jPts = [], jSamples = [];
const SAMPLE_N = 300;

function buildJourney() {
  const W = jMap.clientWidth, H = jMap.clientHeight;
  jSvg.setAttribute('width', W);
  jSvg.setAttribute('height', H);
  jSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const mr = jMap.getBoundingClientRect();
  jPts = jMarkers.map(m => {
    const r = m.getBoundingClientRect();
    return { x: r.left + r.width / 2 - mr.left, y: r.top + r.height / 2 - mr.top };
  });
  let d = `M ${jPts[0].x} ${jPts[0].y}`;
  for (let i = 1; i < jPts.length; i++) {
    const a = jPts[i - 1], b = jPts[i], my = (a.y + b.y) / 2;
    d += ` C ${a.x} ${my}, ${b.x} ${my}, ${b.x} ${b.y}`;
  }
  jBase.setAttribute('d', d);
  jProg.setAttribute('d', d);
  jLen = jProg.getTotalLength();
  jProg.style.strokeDasharray = jLen;
  jSamples = [];
  for (let i = 0; i <= SAMPLE_N; i++) jSamples.push(jProg.getPointAtLength(jLen * i / SAMPLE_N).y);
  updateJourney();
}

function updateJourney() {
  if (!jPts.length) return;
  const mr = jMap.getBoundingClientRect();
  const rawY = window.innerHeight * 0.6 - mr.top;
  const y = Math.min(Math.max(rawY, jPts[0].y), jPts[jPts.length - 1].y);
  let idx = jSamples.findIndex(v => v >= y);
  if (idx < 0) idx = SAMPLE_N;
  let t = idx;
  if (idx > 0) {
    const y0 = jSamples[idx - 1], y1 = jSamples[idx];
    t = idx - 1 + (y1 === y0 ? 1 : (y - y0) / (y1 - y0));
  }
  const l = jLen * t / SAMPLE_N;
  jProg.style.strokeDashoffset = jLen - l;
  const p = jProg.getPointAtLength(l);
  jDot.setAttribute('cx', p.x);
  jDot.setAttribute('cy', p.y);
  jMarkers.forEach((m, i) => m.classList.toggle('active', rawY >= jPts[i].y - 4));
}
window.addEventListener('scroll', () => requestAnimationFrame(updateJourney), { passive: true });
window.addEventListener('resize', buildJourney);
window.addEventListener('load', buildJourney);
buildJourney();

// ===== Muncul saat di-scroll =====
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('show'); } });
}, { threshold: 0.2 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// ===== Confetti pastel =====
const canvas = document.getElementById('confetti');
const ctx = canvas.getContext('2d');
let pieces = [];
const colors = ['#d9ccf5', '#a58fd8', '#cfe6fb', '#7fb2e5', '#f6d6ea', '#ffffff', '#c3b1ee'];

function resize() { canvas.width = innerWidth; canvas.height = innerHeight; }
window.addEventListener('resize', resize); resize();

function burst(n, x, y) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = 4 + Math.random() * 9;
    pieces.push(makePiece(x, y, Math.cos(a) * s, Math.sin(a) * s - 4));
  }
  run();
}
function rain(n) {
  for (let i = 0; i < n; i++) {
    pieces.push(makePiece(Math.random() * canvas.width, -20 - Math.random() * 300, (Math.random() - .5) * 2, 2 + Math.random() * 3));
  }
  run();
}
function makePiece(x, y, vx, vy) {
  return { x, y, vx, vy, w: 6 + Math.random() * 8, h: 4 + Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - .5) * .3, c: colors[Math.floor(Math.random() * colors.length)], round: Math.random() < .3 };
}

let running = false;
function run() { if (!running) { running = true; requestAnimationFrame(tick); } }
function tick() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  pieces.forEach(p => {
    p.vy += 0.12; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
    if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2); ctx.fill(); }
    else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
  });
  pieces = pieces.filter(p => p.y < canvas.height + 40);
  if (pieces.length) requestAnimationFrame(tick); else { running = false; ctx.clearRect(0, 0, canvas.width, canvas.height); }
}

function celebrate() {
  burst(120, canvas.width * 0.2, canvas.height * 0.8);
  burst(120, canvas.width * 0.8, canvas.height * 0.8);
  rain(160);
}

// confetti otomatis saat sampai halaman terakhir
let celebrated = false;
new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting && !celebrated) { celebrated = true; celebrate(); }
  });
}, { threshold: 0.5 }).observe(document.getElementById('penutup'));

document.getElementById('againBtn').addEventListener('click', celebrate);
