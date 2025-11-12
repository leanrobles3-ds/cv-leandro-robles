// script.js
// Animación de "moléculas" que se repelen con rebotes más energéticos.
// Responsive dentro del CV, sin bloquear la interfaz.

(() => {
  const CV_SELECTOR = '.cv-container';
  const CANVAS_ID = 'molecules-canvas';

  // 🔧 Parámetros ajustables
  const PARTICLE_DENSITY = 0.00022; // cantidad proporcional al área del CV
  const PARTICLE_MIN_R = 3;
  const PARTICLE_MAX_R = 9;
  const MAX_INITIAL_SPEED = 1.3; // 💨 velocidad inicial ligeramente más rápida
  const REPULSION_STRENGTH = 0.7; // 💥 más repulsión al chocar
  const ENERGY_BOOST = 1.05; // 💫 impulso extra al rebotar (1.0 = sin cambio)
  const FRICTION = 0.998;
  const BOUNCE = 0.9;

  const cvEl = document.querySelector(CV_SELECTOR);
  if (!cvEl) return console.warn('No se encontró el contenedor del CV.');

  const canvas = document.getElementById(CANVAS_ID);
  if (!canvas) return console.warn('No se encontró el canvas de moléculas.');

  const ctx = canvas.getContext('2d');
  let width = 0, height = 0, particles = [];

  function resizeCanvas() {
    const rect = cvEl.getBoundingClientRect();
    width = Math.floor(rect.width);
    height = Math.floor(rect.height);
    const dpr = window.devicePixelRatio || 1;

    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetCount = Math.max(6, Math.round(width * height * PARTICLE_DENSITY));
    adjustParticleCount(targetCount);
  }

  function makeParticle() {
    const r = randRange(PARTICLE_MIN_R, PARTICLE_MAX_R);
    return {
      x: randRange(r, width - r),
      y: randRange(r, height - r),
      vx: randRange(-MAX_INITIAL_SPEED, MAX_INITIAL_SPEED),
      vy: randRange(-MAX_INITIAL_SPEED, MAX_INITIAL_SPEED),
      r,
      col: randomColor()
    };
  }

  function adjustParticleCount(target) {
    while (particles.length < target) particles.push(makeParticle());
    while (particles.length > target) particles.pop();
  }

  function randRange(a, b) { return a + Math.random() * (b - a); }
  function randomColor() {
    const palette = [
      'rgba(74,99,125,0.90)',
      'rgba(74,99,125,0.65)',
      'rgba(74,99,125,0.45)',
      'rgba(120,140,155,0.25)'
    ];
    return palette[Math.floor(Math.random() * palette.length)];
  }

  function applyInteractions() {
    const n = particles.length;
    for (let i = 0; i < n; i++) {
      const a = particles[i];
      for (let j = i + 1; j < n; j++) {
        const b = particles[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        let dist = Math.hypot(dx, dy) || 0.0001;
        const minDist = a.r + b.r;

        if (dist < minDist) {
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = minDist - dist;
          const force = overlap * REPULSION_STRENGTH;

          // 💥 impulso mutuo (ligeramente más energético)
          const fx = nx * force * ENERGY_BOOST;
          const fy = ny * force * ENERGY_BOOST;

          a.vx -= fx * 0.5;
          a.vy -= fy * 0.5;
          b.vx += fx * 0.5;
          b.vy += fy * 0.5;

          // corrección posicional
          const correction = overlap * 0.5 + 0.01;
          a.x -= nx * correction;
          a.y -= ny * correction;
          b.x += nx * correction;
          b.y += ny * correction;
        }
      }
    }
  }

  function confineAndBounce(p) {
    if (p.x - p.r < 0) { p.x = p.r; p.vx = Math.abs(p.vx) * BOUNCE; }
    if (p.x + p.r > width) { p.x = width - p.r; p.vx = -Math.abs(p.vx) * BOUNCE; }
    if (p.y - p.r < 0) { p.y = p.r; p.vy = Math.abs(p.vy) * BOUNCE; }
    if (p.y + p.r > height) { p.y = height - p.r; p.vy = -Math.abs(p.vy) * BOUNCE; }
  }

  function update(delta) {
    applyInteractions();
    for (const p of particles) {
      p.vx *= FRICTION;
      p.vy *= FRICTION;
      p.x += p.vx * delta;
      p.y += p.vy * delta;
      confineAndBounce(p);
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    for (const p of particles) {
      ctx.beginPath();
      ctx.fillStyle = p.col;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  let lastTs = performance.now();
  function loop(ts) {
    const dt = (ts - lastTs) / (1000 / 60);
    lastTs = ts;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  let resizeTimer = null;
  function onResize() {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resizeCanvas, 100);
  }

  function init() {
    resizeCanvas();
    window.addEventListener('resize', onResize);
    requestAnimationFrame(loop);
  }

  init();
})();
