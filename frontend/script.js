/* ============================================================
   Shafial Zaman — AI Portfolio Script
   Starfield · Page nav · Chat · Games
   ============================================================ */

'use strict';

// ── Starfield background ─────────────────────────────────────
(function initStarfield() {
  const canvas = document.getElementById('starfield');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const STAR_COUNT = 320;
  const stars = Array.from({ length: STAR_COUNT }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    r: Math.random() * 1.4 + 0.3,
    phase: Math.random() * Math.PI * 2,
    speed: Math.random() * 0.6 + 0.3,
    drift: (Math.random() - 0.5) * 0.06,
    vx: 0,
    vy: 0,
    hue: Math.random() < 0.65 ? 205 : Math.random() < 0.5 ? 220 : 250,
  }));

  const shootingStars = [];
  const asteroids = [];
  const ships = [];
  const planets = Array.from({ length: 4 }, (_, i) => ({
    x: (i + 1) * (window.innerWidth / 5) + (Math.random() - 0.5) * 120,
    y: 90 + Math.random() * (window.innerHeight * 0.42),
    r: 34 + Math.random() * 62,
    hue: 190 + Math.random() * 90,
    phase: Math.random() * Math.PI * 2,
    drift: (Math.random() - 0.5) * 0.08,
  }));
  const satellites = Array.from({ length: 7 }, () => ({
    x: Math.random() * window.innerWidth,
    y: 40 + Math.random() * (window.innerHeight * 0.5),
    vx: 0.2 + Math.random() * 0.5,
    wobble: Math.random() * Math.PI * 2,
    size: 5 + Math.random() * 4,
  }));
  const mouse = { x: -9999, y: -9999, active: false };

  function pushShootingStar(x, y, vx, vy, len = 110, life = 1) {
    shootingStars.push({ x, y, vx, vy, len, life });
  }

  function spawnShootingStar() {
    const fromLeft = Math.random() > 0.5;
    pushShootingStar(
      fromLeft ? -90 : canvas.width + 90,
      Math.random() * (canvas.height * 0.45),
      fromLeft ? 11 + Math.random() * 4 : -(11 + Math.random() * 4),
      3 + Math.random() * 2,
      80 + Math.random() * 60,
      1
    );
  }

  function spawnDirectedShootingStar(clientX, clientY) {
    const x = Math.max(0, Math.min(canvas.width, clientX));
    const y = Math.max(0, Math.min(canvas.height, clientY));
    const originX = canvas.width * 0.5;
    const originY = canvas.height * 0.24;
    const dx = x - originX;
    const dy = y - originY;
    const d = Math.hypot(dx, dy) || 1;
    const ux = dx / d;
    const uy = dy / d;
    const speed = 12 + Math.random() * 4;
    pushShootingStar(
      x - ux * (95 + Math.random() * 25),
      y - uy * (95 + Math.random() * 25),
      ux * speed,
      uy * speed + 1.5,
      95 + Math.random() * 55,
      1
    );
  }

  function isBackgroundClickTarget(target) {
    if (!(target instanceof Element)) return true;
    return !target.closest('a, button, input, textarea, select, label, canvas, .sidebar, .game-card, .home-racer-stage');
  }

  function spawnAsteroid() {
    const fromLeft = Math.random() > 0.5;
    asteroids.push({
      x: fromLeft ? -50 : canvas.width + 50,
      y: Math.random() * (canvas.height * 0.8) + 30,
      vx: fromLeft ? 0.8 + Math.random() * 1.1 : -(0.8 + Math.random() * 1.1),
      vy: (Math.random() - 0.5) * 0.3,
      r: 8 + Math.random() * 18,
      spin: (Math.random() - 0.5) * 0.08,
      a: Math.random() * Math.PI * 2,
    });
  }

  function spawnShip() {
    const fromLeft = Math.random() > 0.5;
    ships.push({
      x: fromLeft ? -70 : canvas.width + 70,
      y: Math.random() * (canvas.height * 0.55) + 20,
      vx: fromLeft ? 1.2 + Math.random() * 1.8 : -(1.2 + Math.random() * 1.8),
      wobble: Math.random() * Math.PI * 2,
      size: 10 + Math.random() * 7,
    });
  }

  window.addEventListener('mousemove', e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
  });
  window.addEventListener('mouseout', e => {
    if (e.relatedTarget) return;
    mouse.active = false;
  });
  window.addEventListener('blur', () => {
    mouse.active = false;
  });
  window.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    if (!isBackgroundClickTarget(e.target)) return;
    spawnDirectedShootingStar(e.clientX, e.clientY);
  });

  let t = 0;
  let nextShooting = performance.now() + 1200;
  let nextAsteroid = performance.now() + 3400;
  let nextShip = performance.now() + 1800;

  function draw() {
    const now = performance.now();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    t += 0.012;

    planets.forEach((p, i) => {
      p.x += Math.sin(t * 0.12 + p.phase) * 0.03 + p.drift * 0.02;
      if (p.x < -p.r * 2) p.x = canvas.width + p.r * 2;
      if (p.x > canvas.width + p.r * 2) p.x = -p.r * 2;
      const glow = 0.09 + Math.sin(t * 0.9 + i) * 0.03;

      const grad = ctx.createRadialGradient(p.x - p.r * 0.25, p.y - p.r * 0.25, p.r * 0.18, p.x, p.y, p.r * 1.2);
      grad.addColorStop(0, `hsla(${p.hue}, 95%, 78%, ${0.26 + glow})`);
      grad.addColorStop(0.56, `hsla(${p.hue + 18}, 85%, 50%, ${0.12 + glow})`);
      grad.addColorStop(1, 'rgba(3, 8, 24, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 1.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `hsla(${p.hue + 30}, 90%, 72%, 0.12)`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.r * 1.4, p.r * 0.46, 0.2, 0, Math.PI * 2);
      ctx.stroke();
    });

    stars.forEach(s => {
      if (mouse.active) {
        const dx = s.x - mouse.x;
        const dy = s.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        const repelRadius = 130;
        if (d2 < repelRadius * repelRadius && d2 > 0.1) {
          const d = Math.sqrt(d2);
          const force = (repelRadius - d) / repelRadius * 0.35;
          s.vx += (dx / d) * force;
          s.vy += (dy / d) * force;
        }
      }

      s.vx *= 0.95;
      s.vy *= 0.95;
      s.x += s.drift + s.vx;
      s.y += s.vy;

      if (s.x < 0) s.x = canvas.width;
      if (s.x > canvas.width) s.x = 0;
      if (s.y < 0) s.y = canvas.height;
      if (s.y > canvas.height) s.y = 0;

      const alpha = ((Math.sin(t * s.speed + s.phase) + 1) / 2) * 0.75 + 0.15;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${s.hue}, 90%, 85%, ${alpha})`;
      ctx.fill();
    });

    if (now > nextShooting) {
      spawnShootingStar();
      nextShooting = now + 1700 + Math.random() * 2600;
    }
    if (now > nextAsteroid) {
      spawnAsteroid();
      nextAsteroid = now + 5200 + Math.random() * 5400;
    }
    if (now > nextShip) {
      spawnShip();
      nextShip = now + 2800 + Math.random() * 3600;
    }

    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const s = shootingStars[i];
      s.x += s.vx;
      s.y += s.vy;
      s.life -= 0.014;

      ctx.save();
      ctx.globalAlpha = Math.max(0, s.life);
      const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 6, s.y - s.vy * 6);
      grad.addColorStop(0, 'rgba(225, 245, 255, 0.95)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - (s.vx / 14) * s.len, s.y - (s.vy / 14) * s.len);
      ctx.stroke();
      ctx.restore();

      if (s.life <= 0 || s.x < -200 || s.x > canvas.width + 200 || s.y > canvas.height + 120) {
        shootingStars.splice(i, 1);
      }
    }

    for (let i = asteroids.length - 1; i >= 0; i--) {
      const a = asteroids[i];
      a.x += a.vx;
      a.y += a.vy;
      a.a += a.spin;

      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(a.a);
      ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.24)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let j = 0; j < 7; j++) {
        const ang = (Math.PI * 2 * j) / 7;
        const rr = a.r * (0.75 + (j % 2) * 0.25);
        const px = Math.cos(ang) * rr;
        const py = Math.sin(ang) * rr;
        if (j === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      if (a.x < -90 || a.x > canvas.width + 90) asteroids.splice(i, 1);
    }

    for (let i = ships.length - 1; i >= 0; i--) {
      const s = ships[i];
      s.wobble += 0.06;
      s.x += s.vx;
      s.y += Math.sin(s.wobble) * 0.3;

      ctx.save();
      ctx.translate(s.x, s.y);
      if (s.vx < 0) ctx.scale(-1, 1);
      ctx.fillStyle = 'rgba(103, 232, 249, 0.75)';
      ctx.beginPath();
      ctx.moveTo(-s.size, s.size * 0.4);
      ctx.lineTo(s.size, 0);
      ctx.lineTo(-s.size, -s.size * 0.4);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(56, 189, 248, 0.65)';
      ctx.beginPath();
      ctx.moveTo(-s.size * 0.9, 0);
      ctx.lineTo(-s.size * 1.6, -s.size * 0.35);
      ctx.lineTo(-s.size * 1.6, s.size * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      if (s.x < -140 || s.x > canvas.width + 140) ships.splice(i, 1);
    }

    satellites.forEach(s => {
      s.wobble += 0.04;
      s.x += s.vx;
      s.y += Math.sin(s.wobble) * 0.22;
      if (s.x > canvas.width + 24) {
        s.x = -24;
        s.y = 40 + Math.random() * (canvas.height * 0.5);
      }

      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.fillStyle = 'rgba(125, 211, 252, 0.52)';
      ctx.fillRect(-s.size * 0.5, -s.size * 0.5, s.size, s.size);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.4)';
      ctx.fillRect(-s.size * 1.8, -1, s.size * 3.6, 2);
      ctx.restore();
    });

    requestAnimationFrame(draw);
  }
  draw();
})();

// ── Floating background UFOs ──────────────────────────────────
(function initBgUFOs() {
  const fleet = document.getElementById('ufo-fleet');
  if (!fleet) return;

  const COUNT = 7;

  function spawnUFO() {
    const ufo = document.createElement('div');
    ufo.className = 'bg-ufo';

    const startY = Math.random() * (window.innerHeight * 0.85);
    const duration = 35 + Math.random() * 45;
    const delay = -(Math.random() * duration);
    const scale = 0.4 + Math.random() * 0.9;

    ufo.style.cssText = `
      top: ${startY}px;
      left: -120px;
      animation-duration: ${duration}s;
      animation-delay: ${delay}s;
      transform: scale(${scale});
    `;

    ufo.innerHTML = `
      <div class="ufo-body">
        <div class="ufo-dome"></div>
        <div class="ufo-saucer"></div>
        <div class="ufo-beam"></div>
      </div>
    `;

    fleet.appendChild(ufo);
    ufo.addEventListener('animationiteration', () => {
      ufo.style.top = `${Math.random() * (window.innerHeight * 0.85)}px`;
    });
  }

  for (let i = 0; i < COUNT; i++) spawnUFO();
})();

// ── Page navigation ───────────────────────────────────────────
(function initNav() {
  const navItems = document.querySelectorAll('.nav-item');
  const pages = document.querySelectorAll('.page');

  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const target = item.dataset.page;
      navItems.forEach(n => n.classList.remove('active'));
      pages.forEach(p => p.classList.remove('active'));

      item.classList.add('active');
      const page = document.getElementById(`page-${target}`);
      if (page) page.classList.add('active');
      ensureFocusedGameForActivePage();
    });
  });
})();

// ── Project filters + search ─────────────────────────────────
(function initProjectTools() {
  const filters = Array.from(document.querySelectorAll('.project-filter'));
  const cards = Array.from(document.querySelectorAll('.project-card'));
  const searchEl = document.getElementById('project-search');
  const countEl = document.getElementById('project-count');

  if (!filters.length || !cards.length || !searchEl || !countEl) return;

  let activeFilter = 'all';

  function applyFilters() {
    const q = searchEl.value.trim().toLowerCase();
    let shown = 0;

    cards.forEach(card => {
      const cat = card.dataset.category || '';
      const text = card.dataset.search || '';
      const byFilter = activeFilter === 'all' || cat.includes(activeFilter);
      const bySearch = !q || text.includes(q);
      const visible = byFilter && bySearch;

      card.classList.toggle('is-hidden', !visible);
      if (visible) shown += 1;
    });

    countEl.textContent = `Showing ${shown} / ${cards.length}`;
  }

  filters.forEach(filter => {
    filter.addEventListener('click', () => {
      activeFilter = filter.dataset.filter || 'all';
      filters.forEach(f => f.classList.remove('active'));
      filter.classList.add('active');
      applyFilters();
    });
  });

  searchEl.addEventListener('input', applyFilters);
  applyFilters();
})();

// ── Shared helpers for games ─────────────────────────────────
let focusedGame = 'drift';
const GLOBAL_KEYS = new Set();
const BLOCK_SCROLL_KEYS = new Set(['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'space', 'w', 'a', 's', 'd']);
window.addEventListener('keydown', e => {
  const tag = (e.target && e.target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea') return;
  ensureFocusedGameForActivePage();
  const key = e.key.toLowerCase();
  GLOBAL_KEYS.add(key);
  const homeActive = !!document.getElementById('page-home')?.classList.contains('active');
  if (BLOCK_SCROLL_KEYS.has(key) && (homeActive || isGamesPageActive())) {
    e.preventDefault();
  }
});
window.addEventListener('keyup', e => {
  GLOBAL_KEYS.delete(e.key.toLowerCase());
});

function isGamesPageActive() {
  const page = document.getElementById('page-games');
  return !!(page && page.classList.contains('active'));
}

function safeReadScore(key) {
  try {
    return Number(localStorage.getItem(key) || 0);
  } catch {
    return 0;
  }
}

function safeWriteScore(key, value) {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    // ignore private mode write failures
  }
}

const gameCardRegistry = new Map();
const gameCanvasRegistry = new Map();
let arcadeAudioCtx = null;

function setFocusedGame(id) {
  focusedGame = id;
  gameCardRegistry.forEach((card, key) => {
    card.classList.toggle('focused', key === id);
  });
}

function registerGameFocus(canvas, id) {
  const card = canvas.closest('.game-card');
  if (card) gameCardRegistry.set(id, card);
  gameCanvasRegistry.set(id, canvas);
  const focus = () => setFocusedGame(id);
  canvas.addEventListener('mouseenter', focus);
  canvas.addEventListener('mousedown', focus);
  canvas.addEventListener('touchstart', focus, { passive: true });
  setFocusedGame(focusedGame);
}

function ensureFocusedGameForActivePage() {
  const activePage = document.querySelector('.page.active');
  if (!activePage) return;
  const focusedCanvas = gameCanvasRegistry.get(focusedGame);
  if (focusedCanvas && focusedCanvas.closest('.page') === activePage) return;

  if (activePage.id === 'page-games') {
    const gamePageOrder = ['pixeldunk', 'chaos', 'starcatch', 'ufo'];
    for (const id of gamePageOrder) {
      const canvas = gameCanvasRegistry.get(id);
      if (canvas && canvas.closest('.page') === activePage) {
        setFocusedGame(id);
        return;
      }
    }
  }
  for (const [id, canvas] of gameCanvasRegistry.entries()) {
    if (canvas.closest('.page') === activePage) {
      setFocusedGame(id);
      return;
    }
  }
}

function isGameFocused(id) {
  ensureFocusedGameForActivePage();
  const canvas = gameCanvasRegistry.get(id);
  if (!canvas) return false;
  const page = canvas.closest('.page');
  return !!(page && page.classList.contains('active') && focusedGame === id);
}

function playArcadeTone(freq = 440, duration = 0.08, type = 'sine', volume = 0.03) {
  // Sound disabled by request.
  return;
}

// ── Game 1: Mamba PixelDunk ──────────────────────────────────
(function initPixelDunk() {
  const canvas = document.getElementById('pixeldunk-canvas');
  const restartBtn = document.getElementById('pixeldunk-restart');
  const scoreEl = document.getElementById('pixeldunk-score');
  const highEl = document.getElementById('pixeldunk-high');
  const stateEl = document.getElementById('pixeldunk-state');
  if (!canvas || !restartBtn || !scoreEl || !highEl || !stateEl) return;
  registerGameFocus(canvas, 'pixeldunk');

  const ctx = canvas.getContext('2d');
  const HIGH_KEY = 'pixeldunk_high_v2';
  let highScore = safeReadScore(HIGH_KEY);
  let score = 0;
  let lives = 7;
  let streak = 0;
  let heat = 0;
  let status = 'Ready';
  let charging = false;
  let charge = 0;
  let shake = 0;
  let greenFlash = 0;
  let shooterAnim = 0;
  let celebrateAnim = 0;
  let balls = [];
  let greenCache = null;
  const BALL_G = 0.235;

  const hoop = { x: canvas.width - 132, y: 105, r: 26, vy: 0, ripple: 0 };
  const shooter = { x: 92, y: canvas.height - 44 };

  function predictHoopAtFrames(frames) {
    let y = hoop.y;
    let vy = hoop.vy * (1 + heat * 0.8);
    for (let i = 0; i < frames; i++) {
      y += vy;
      if (y < 62 || y > canvas.height - 96) {
        vy *= -1;
        y = Math.max(62, Math.min(canvas.height - 96, y));
      }
    }
    return { y, vy };
  }

  function launchFromPower(power) {
    const p = Math.max(0, Math.min(1, power / 100));
    const speed = 5.8 + p * 9.8;
    const angle = (76 - p * 26) * Math.PI / 180;
    return {
      vx: Math.cos(angle) * speed,
      vy: -Math.sin(angle) * speed,
    };
  }

  function evaluatePower(power) {
    const sx = shooter.x + 18;
    const sy = shooter.y - 24;
    let x = sx;
    let y = sy;
    const launch = launchFromPower(power);
    let vx = launch.vx;
    let vy = launch.vy;
    let py = y;
    let bestErr = Number.POSITIVE_INFINITY;
    let bestFrame = 52;
    let bestArcErr = Number.POSITIVE_INFINITY;
    let inPocketFrames = 0;

    for (let f = 1; f <= 150; f++) {
      const hoopState = predictHoopAtFrames(f);
      const hoopY = hoopState.y;
      py = y;
      x += vx;
      y += vy;
      vy += BALL_G;

      const crossedDown = py < hoopY - 4 && y >= hoopY + 5;
      const err = Math.abs(x - hoop.x);
      const arcErr = Math.hypot(x - hoop.x, y - (hoopY + 2));
      const inPocket = arcErr < hoop.r * 1.25 && y > hoopY - 22 && y < hoopY + 18;
      if (inPocket) inPocketFrames += 1;
      if (arcErr < bestArcErr) bestArcErr = arcErr;
      if (err < bestErr) {
        bestErr = err;
        bestFrame = f;
      }
      if (crossedDown) {
        const blendedErr = Math.min(err, bestArcErr * 0.72) - inPocketFrames * 0.18;
        return {
          err: blendedErr,
          frame: f,
          crossed: true,
          arcErr: bestArcErr,
          pocketFrames: inPocketFrames,
        };
      }
    }
    return {
      err: Math.min(bestErr + 56, bestArcErr + 42),
      frame: bestFrame,
      crossed: false,
      arcErr: bestArcErr,
      pocketFrames: inPocketFrames,
    };
  }

  function getGreenWindow() {
    const key = `${Math.round(hoop.y)}|${hoop.vy.toFixed(2)}|${heat.toFixed(2)}`;
    if (greenCache && greenCache.key === key) return greenCache.value;

    let bestPower = 50;
    let bestErr = Number.POSITIVE_INFINITY;
    let bestFrame = 42;
    let bestArcErr = Number.POSITIVE_INFINITY;
    let bestPocketFrames = 0;
    for (let power = 20; power <= 95; power += 1) {
      const evalResult = evaluatePower(power);
      if (evalResult.err < bestErr) {
        bestErr = evalResult.err;
        bestPower = power;
        bestFrame = evalResult.frame;
        bestArcErr = evalResult.arcErr || bestArcErr;
        bestPocketFrames = evalResult.pocketFrames || 0;
      }
    }

    const dist = Math.hypot((hoop.x - (shooter.x + 18)), (hoop.y - (shooter.y - 24)));
    const base = 13.6 - dist * 0.008 - bestErr * 0.11;
    const arcBoost = Math.max(0, (hoop.r * 1.25 - bestArcErr) * 0.28);
    const pocketBoost = Math.min(2.2, bestPocketFrames * 0.22);
    const size = Math.max(7.8, Math.min(17.5, base + arcBoost + pocketBoost));
    const value = {
      min: Math.max(10, bestPower - size / 2),
      max: Math.min(95, bestPower + size / 2),
      center: bestPower,
      bestFrame,
      bestErr,
      bestArcErr,
      bestPocketFrames,
    };
    greenCache = { key, value };
    return value;
  }

  function reset() {
    score = 0;
    lives = 7;
    streak = 0;
    heat = 0;
    status = 'Running';
    charging = false;
    charge = 0;
    shake = 0;
    greenFlash = 0;
    shooterAnim = 0;
    celebrateAnim = 0;
    balls = [];
    greenCache = null;
    hoop.y = 105;
    hoop.vy = 0;
    hoop.ripple = 0;
    scoreEl.textContent = 'Score: 0';
    highEl.textContent = `High Score: ${highScore}`;
    stateEl.textContent = 'Status: Running';
  }

  function spawnBall() {
    if (lives <= 0) return;
    const greenWindow = getGreenWindow();
    const releaseSlack = 0.55;
    const perfect = charge + releaseSlack >= greenWindow.min && charge - releaseSlack <= greenWindow.max;
    const overcharge = charge > 92;
    const startX = shooter.x + 18;
    const startY = shooter.y - 24;
    const chosenPower = perfect ? greenWindow.center : charge;
    const missDelta = Math.abs(chosenPower - greenWindow.center);
    const launch = launchFromPower(chosenPower);

    const shot = {
      x: startX,
      y: startY,
      vx: launch.vx,
      vy: launch.vy,
      drift: 0,
      g: BALL_G,
      r: 8,
      scored: false,
      prevY: startY,
      trail: [],
      green: perfect,
      forceSwish: perfect,
      perfectArc: null,
      bankFrames: 0,
    };
    shooterAnim = 1;

    if (perfect) {
      const framesToHoop = Math.max(24, Math.min(72, greenWindow.bestFrame || 42));
      const total = framesToHoop;
      const g = BALL_G;
      const targetX = hoop.x;
      const targetY = hoop.y + 2;
      const vx = (targetX - startX) / total;
      const vy = (targetY - startY - (g * total * (total - 1) * 0.5)) / total;
      shot.vx = vx;
      shot.vy = vy;
      shot.g = g;
      shot.perfectArc = { frame: 0, total, targetX, targetY };
    } else {
      shot.vx += (Math.random() - 0.5) * (0.15 + missDelta * 0.032);
      shot.vy += (Math.random() - 0.5) * (0.08 + missDelta * 0.018);
      shot.drift = (Math.random() - 0.5) * (0.006 + missDelta * 0.00035);
    }
    balls.push(shot);

    if (perfect) {
      status = 'Green Release';
      greenFlash = 1;
      playArcadeTone(880, 0.05, 'triangle', 0.035);
    } else if (overcharge) {
      status = 'Overcharged Shot';
      playArcadeTone(180, 0.08, 'sawtooth', 0.03);
    } else {
      status = 'Shot Up';
      playArcadeTone(540, 0.05, 'square', 0.02);
    }
  }

  function startCharge() {
    if (lives <= 0 || !isGameFocused('pixeldunk')) return;
    charging = true;
  }

  function releaseCharge() {
    if (!charging) return;
    charging = false;
    spawnBall();
    charge = 0;
  }

  window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if ((k === ' ' || k === 'space') && isGameFocused('pixeldunk')) {
      e.preventDefault();
      startCharge();
    }
  });
  window.addEventListener('keyup', e => {
    const k = e.key.toLowerCase();
    if ((k === ' ' || k === 'space') && (isGameFocused('pixeldunk') || charging)) releaseCharge();
  });
  canvas.addEventListener('mousedown', startCharge);
  canvas.addEventListener('mouseup', releaseCharge);
  canvas.addEventListener('mouseleave', releaseCharge);
  canvas.addEventListener('touchstart', e => { e.preventDefault(); startCharge(); }, { passive: false });
  canvas.addEventListener('touchend', e => { e.preventDefault(); releaseCharge(); }, { passive: false });
  restartBtn.addEventListener('click', reset);

  function update() {
    if (!isGameFocused('pixeldunk')) return;
    if (lives <= 0) {
      stateEl.textContent = 'Status: Game Over';
      return;
    }

    if (charging) charge = Math.min(100, charge + 1.5);
    heat = Math.min(1, streak / 6);

    // Hoop is intentionally static for consistent timing.
    greenCache = null;
    hoop.ripple *= 0.9;
    shake *= 0.88;
    greenFlash *= 0.92;
    shooterAnim *= 0.84;
    celebrateAnim *= 0.9;

    function registerScore(ball) {
      ball.scored = true;
      score += ball.green ? 2 : 1;
      streak += 1;
      if (streak % 4 === 0) lives = Math.min(9, lives + 1);
      hoop.ripple = 1;
      shake = ball.green ? 10 : 7;
      celebrateAnim = Math.max(celebrateAnim, ball.green ? 1 : 0.8);
      status = ball.green ? 'GREEN! AUTO SWISH' : (streak >= 3 ? `Heat Streak x${streak}` : 'Swish');
      playArcadeTone(1020, 0.06, 'triangle', 0.04);
      scoreEl.textContent = `Score: ${score}`;
      if (score > highScore) {
        highScore = score;
        highEl.textContent = `High Score: ${highScore}`;
        safeWriteScore(HIGH_KEY, highScore);
      }
    }

    for (let bi = balls.length - 1; bi >= 0; bi--) {
      const ball = balls[bi];
      const boardX = hoop.x + hoop.r + 8;
      const boardY = hoop.y - 34;
      const boardW = 10;
      const boardH = 68;

      ball.prevY = ball.y;
      if (ball.perfectArc) {
        ball.perfectArc.frame += 1;
        ball.x += ball.vx;
        ball.y += ball.vy;
        ball.vy += ball.g;
        if (ball.perfectArc.frame >= ball.perfectArc.total) {
          ball.x = ball.perfectArc.targetX;
          ball.y = ball.perfectArc.targetY;
          if (!ball.scored) registerScore(ball);
          ball.perfectArc = null;
          ball.vx *= 0.24;
          ball.vy = Math.max(1.8, ball.vy + 1.2);
        }
      } else {
        ball.vx += ball.drift;
        ball.x += ball.vx;
        ball.y += ball.vy;
        ball.vy += ball.g;
      }
      ball.trail.push({ x: ball.x, y: ball.y });
      if (ball.trail.length > 12) ball.trail.shift();

      if (!ball.green && (
        ball.x + ball.r > boardX &&
        ball.x - ball.r < boardX + boardW &&
        ball.y > boardY &&
        ball.y < boardY + boardH &&
        ball.vx > 0
      )) {
        ball.x = boardX - ball.r;
        ball.vx *= -0.64;
        ball.bankFrames = 26;
        playArcadeTone(420, 0.04, 'square', 0.02);
      }

      if (ball.bankFrames > 0) ball.bankFrames -= 1;

      const rx = hoop.x;
      const ry = hoop.y + 2;
      const dx = ball.x - rx;
      const dy = ball.y - ry;
      const dist = Math.hypot(dx, dy);
      const rimR = hoop.r - 2;
      if (!ball.green && ball.y > hoop.y + 1 && dist < rimR + ball.r && dist > rimR - ball.r * 0.25) {
        const nx = dx / (dist || 1);
        const ny = dy / (dist || 1);
        const dot = ball.vx * nx + ball.vy * ny;
        if (dot < 0) {
          ball.vx -= 1.55 * dot * nx;
          ball.vy -= 1.55 * dot * ny;
          ball.vx *= 0.82;
          ball.vy *= 0.82;
          playArcadeTone(560, 0.04, 'triangle', 0.02);
        }
      }

      const crossedDown = ball.prevY < hoop.y - 4 && ball.y >= hoop.y + 5;
      const centerAligned = Math.abs(ball.x - hoop.x) < hoop.r * (ball.green ? 1.65 : 0.84);
      const bankAligned = ball.bankFrames > 0 && Math.abs(ball.x - hoop.x) < hoop.r * 1.24;
      if (!ball.scored && crossedDown && (ball.green || centerAligned || bankAligned)) {
        registerScore(ball);
      }

      if (ball.x > canvas.width + 44 || ball.x < -44 || ball.y > canvas.height + 44) {
        if (!ball.scored) {
          lives -= 1;
          streak = 0;
          status = 'Miss';
          playArcadeTone(170, 0.08, 'sawtooth', 0.03);
        }
        balls.splice(bi, 1);
      }
    }

    stateEl.textContent = lives <= 0 ? 'Status: Game Over' : `Status: ${status} · Balls: ${balls.length}`;
  }

  function drawKobeSprite() {
    const x = shooter.x;
    const celebrateHop = celebrateAnim > 0.02
      ? Math.sin((1 - celebrateAnim) * Math.PI * 5) * 4.2 * celebrateAnim
      : 0;
    const y = shooter.y + Math.sin(shooterAnim * Math.PI) * -7 - celebrateHop;
    const armLift = 4 + shooterAnim * 10 + celebrateAnim * 9;
    const leftArmLift = armLift + celebrateAnim * 7;
    const rightArmLift = armLift + celebrateAnim * 12;
    ctx.fillStyle = '#f3cba5';
    ctx.fillRect(x - 7, y - 44, 14, 11);
    ctx.fillStyle = '#111827';
    ctx.fillRect(x - 7, y - 46, 14, 3);

    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(x - 11, y - 33, 22, 20);
    ctx.fillStyle = '#4c1d95';
    ctx.font = "700 9px 'Orbitron', monospace";
    ctx.fillText('24', x - 8, y - 18);
    ctx.fillText('KB', x - 9, y - 7);

    ctx.fillStyle = '#f3cba5';
    ctx.fillRect(x - 15, y - 30 - leftArmLift * 0.6, 4, 16 + leftArmLift * 0.6);
    ctx.fillRect(x + 11, y - 28 - rightArmLift, 4, 14 + rightArmLift);

    if (celebrateAnim > 0.06) {
      for (let i = 0; i < 6; i++) {
        const t = performance.now() * 0.008 + i * 0.95;
        const px = x + Math.cos(t) * (8 + i * 2.1);
        const py = y - 52 + Math.sin(t * 1.7) * 4;
        ctx.fillStyle = i % 2
          ? `rgba(34, 197, 94, ${0.35 + celebrateAnim * 0.55})`
          : `rgba(250, 204, 21, ${0.35 + celebrateAnim * 0.55})`;
        ctx.fillRect(px, py, 2, 2);
      }
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bg.addColorStop(0, '#07182f');
    bg.addColorStop(1, '#030a18');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (heat > 0.05) {
      ctx.fillStyle = `rgba(249, 115, 22, ${0.08 + heat * 0.16})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    if (greenFlash > 0.03) {
      ctx.fillStyle = `rgba(34, 197, 94, ${greenFlash * 0.25})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.save();
    if (shake > 0.3) {
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    }

    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.3)';
      ctx.fillRect((i * 29) % canvas.width, (i * 41) % canvas.height, 2, 2);
    }

    const boardX = hoop.x + hoop.r + 8;
    const boardY = hoop.y - 34;
    ctx.fillStyle = 'rgba(226, 232, 240, 0.2)';
    ctx.fillRect(boardX, boardY, 10, 68);
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.5)';
    ctx.strokeRect(boardX, boardY, 10, 68);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(hoop.x + 2, hoop.y + 16, hoop.r * 0.92, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(hoop.x, hoop.y, hoop.r, hoop.r * 0.4, 0, 0, Math.PI * 2);
    ctx.stroke();

    const netDepth = 26 + hoop.ripple * 10;
    ctx.strokeStyle = `rgba(226, 232, 240, ${0.62 + hoop.ripple * 0.3})`;
    ctx.lineWidth = 1.2;
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      const x1 = hoop.x - hoop.r * 0.78 + t * hoop.r * 1.56;
      const x2 = hoop.x - hoop.r * 0.36 + t * hoop.r * 0.72;
      const y2 = hoop.y + netDepth + Math.sin((t + performance.now() * 0.002) * 8) * hoop.ripple * 2.2;
      ctx.beginPath();
      ctx.moveTo(x1, hoop.y + 2);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    drawKobeSprite();

    balls.forEach(ball => {
      ball.trail.forEach((p, i) => {
        const a = (i + 1) / ball.trail.length;
        ctx.fillStyle = `rgba(251, 191, 36, ${a * (0.07 + heat * 0.25)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, ball.r * (0.45 + a * 0.5), 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = ball.green ? 'rgba(34, 197, 94, 0.9)' : 'rgba(120, 53, 15, 0.55)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.r - 2, 0, Math.PI * 2);
      ctx.stroke();
    });

    ctx.restore();

    ctx.fillStyle = '#f8fafc';
    ctx.font = "600 12px 'Space Grotesk', sans-serif";
    ctx.fillText(`Lives: ${lives}`, 14, 20);
    ctx.fillText(`Streak: ${streak}`, 86, 20);

    const barX = 14;
    const barY = canvas.height - 18;
    const barW = 182;
    const greenWindow = getGreenWindow();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
    ctx.fillRect(barX, barY, barW, 9);
    ctx.fillStyle = 'rgba(34, 197, 94, 0.24)';
    ctx.fillRect(barX + (greenWindow.min / 100) * barW, barY, ((greenWindow.max - greenWindow.min) / 100) * barW, 9);
    ctx.fillStyle = 'rgba(134, 239, 172, 0.9)';
    ctx.fillRect(barX + (greenWindow.center / 100) * barW - 1, barY - 2, 2, 13);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(barX, barY, (charge / 100) * barW, 9);
    if (charging) {
      ctx.strokeStyle = 'rgba(34, 197, 94, 0.95)';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(barX + (greenWindow.min / 100) * barW, barY - 1, ((greenWindow.max - greenWindow.min) / 100) * barW, 11);
    }
    ctx.fillStyle = '#a5f3fc';
    ctx.fillText('Power / Green Window', barX, barY - 4);
  }

  function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
  }

  reset();
  requestAnimationFrame(loop);
})();

// ── Game 2: One Button Chaos (Mario Powerup Run) ────────────
(function initOneButtonChaos() {
  const canvas = document.getElementById('chaos-canvas');
  const restartBtn = document.getElementById('chaos-restart');
  const scoreEl = document.getElementById('chaos-score');
  const highEl = document.getElementById('chaos-high');
  const stateEl = document.getElementById('chaos-state');
  if (!canvas || !restartBtn || !scoreEl || !highEl || !stateEl) return;
  registerGameFocus(canvas, 'chaos');

  const ctx = canvas.getContext('2d');
  const HIGH_KEY = 'chaos_powerup_high_v1';
  let highScore = safeReadScore(HIGH_KEY);

  const groundY = canvas.height - 34;
  const player = {
    x: 96,
    y: groundY - 24,
    w: 22,
    h: 24,
    vy: 0,
    onGround: true,
    coyote: 0,
    jumpBuffer: 0,
    angle: 0,
  };

  let score = 0;
  let speed = 4.4;
  let spawnTimer = 0;
  let jumpQueued = false;
  let lastSpace = false;
  let pulse = 0;
  let worldTicks = 0;
  let pickupCount = 0;
  let mode = 'normal';
  let modeTimer = 0;
  let pickups = [];
  let particles = [];
  let stars = [];
  let clouds = [];

  function modeLabel() {
    if (mode === 'fire') return 'Fire Mario';
    if (mode === 'ice') return 'Ice Mario';
    if (mode === 'star') return 'Star Mario';
    return 'Normal Mario';
  }

  function resetSky() {
    stars = Array.from({ length: 64 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * (groundY - 54),
      r: Math.random() * 1.9 + 0.35,
      twinkle: Math.random() * Math.PI * 2,
    }));
    clouds = Array.from({ length: 6 }, (_, i) => ({
      x: (i / 6) * canvas.width + Math.random() * 50,
      y: 18 + Math.random() * 48,
      w: 36 + Math.random() * 42,
      h: 10 + Math.random() * 12,
      drift: 0.18 + Math.random() * 0.22,
    }));
  }

  function reset() {
    score = 0;
    speed = 4.4;
    spawnTimer = 0;
    jumpQueued = false;
    lastSpace = false;
    pulse = 0;
    worldTicks = 0;
    pickupCount = 0;
    mode = 'normal';
    modeTimer = 0;
    pickups = [];
    particles = [];
    player.y = groundY - player.h;
    player.vy = 0;
    player.onGround = true;
    player.coyote = 0;
    player.jumpBuffer = 0;
    player.angle = 0;
    resetSky();
    scoreEl.textContent = 'Score: 0';
    highEl.textContent = `High Score: ${highScore}`;
    stateEl.textContent = 'Status: Normal Mario';
  }

  function requestJump() {
    if (!isGameFocused('chaos')) return;
    jumpQueued = true;
    player.jumpBuffer = 8;
  }

  function drawStarShape(x, y, outerR, innerR) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = -Math.PI / 2 + i * (Math.PI / 5);
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function spawnParticles(x, y, tint) {
    for (let i = 0; i < 14; i++) {
      particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 2.4,
        vy: -0.8 - Math.random() * 2.4,
        life: 1,
        decay: 0.04 + Math.random() * 0.03,
        tint,
      });
    }
  }

  function activateMode(nextMode) {
    const sameMode = mode === nextMode;
    mode = nextMode;
    modeTimer = sameMode ? Math.min(960, modeTimer + 260) : 420;
    pickupCount += 1;

    const bonus = nextMode === 'star' ? 42 : 30;
    score += bonus;
    if (nextMode === 'fire') spawnParticles(player.x + 8, player.y, 'fire');
    else if (nextMode === 'ice') spawnParticles(player.x + 8, player.y, 'ice');
    else spawnParticles(player.x + 8, player.y, 'star');
  }

  function spawnPickup() {
    const roll = Math.random();
    const type = roll < 0.42 ? 'fire' : roll < 0.78 ? 'ice' : 'star';
    const lane = Math.random();
    let y = lane < 0.55 ? groundY - 14 : lane < 0.86 ? groundY - 58 : groundY - 98;
    if (type === 'star' && Math.random() < 0.6) y = groundY - 84;

    pickups.push({
      type,
      x: canvas.width + 24,
      y,
      r: type === 'star' ? 11 : 10,
      phase: Math.random() * Math.PI * 2,
      hit: false,
    });
  }

  function pickupHitsPlayer(p) {
    const px = player.x + player.w * 0.5;
    const py = player.y + player.h * 0.5;
    const dx = p.x - px;
    const dy = p.y - py;
    const rr = p.r + Math.max(player.w, player.h) * 0.38;
    return dx * dx + dy * dy < rr * rr;
  }

  function drawPickup(p) {
    if (p.type === 'fire') {
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(p.x - 1, p.y + 7, 2, 6);
      ctx.fillStyle = '#ef4444';
      drawStarShape(p.x, p.y + 1, p.r, p.r * 0.56);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(p.x, p.y + 1, 3.4, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (p.type === 'ice') {
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 3; i++) {
        const a = p.phase + i * (Math.PI / 3);
        const dx = Math.cos(a) * p.r;
        const dy = Math.sin(a) * p.r;
        ctx.beginPath();
        ctx.moveTo(p.x - dx, p.y - dy);
        ctx.lineTo(p.x + dx, p.y + dy);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(186, 230, 253, 0.92)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    const glow = 0.72 + Math.sin(p.phase) * 0.2;
    ctx.fillStyle = `rgba(250, 204, 21, ${0.2 + glow * 0.3})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r + 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    drawStarShape(p.x, p.y, p.r, p.r * 0.48);
    ctx.fill();
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.9)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  function drawPlayer() {
    const cx = player.x + player.w / 2;
    const cy = player.y + player.h / 2;
    const bob = player.onGround ? Math.sin(pulse * 2.4) * 1.1 : 0;
    const hue = (worldTicks * 2.2) % 360;

    let hatColor = '#dc2626';
    let shirtColor = '#dc2626';
    let overallColor = '#1d4ed8';
    let glowColor = '';

    if (mode === 'fire') {
      hatColor = '#fef3c7';
      shirtColor = '#f8fafc';
      overallColor = '#ef4444';
      glowColor = 'rgba(251, 146, 60, 0.45)';
    } else if (mode === 'ice') {
      hatColor = '#dbeafe';
      shirtColor = '#e0f2fe';
      overallColor = '#38bdf8';
      glowColor = 'rgba(56, 189, 248, 0.45)';
    } else if (mode === 'star') {
      hatColor = `hsl(${hue}, 92%, 68%)`;
      shirtColor = `hsl(${(hue + 90) % 360}, 92%, 72%)`;
      overallColor = `hsl(${(hue + 190) % 360}, 92%, 62%)`;
      glowColor = 'rgba(250, 204, 21, 0.45)';
    }

    ctx.save();
    ctx.translate(cx, cy + bob);
    ctx.rotate(player.angle);

    if (glowColor) {
      ctx.fillStyle = glowColor;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = hatColor;
    ctx.fillRect(-7, -16, 14, 3);
    ctx.fillRect(-6, -19, 12, 3);

    ctx.fillStyle = '#f3cba5';
    ctx.fillRect(-5, -12, 10, 8);
    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(-4, -10, 8, 2);
    ctx.fillStyle = '#111827';
    ctx.fillRect(-3, -12, 2, 2);
    ctx.fillRect(1, -12, 2, 2);

    ctx.fillStyle = shirtColor;
    ctx.fillRect(-8, -4, 16, 10);
    ctx.fillStyle = overallColor;
    ctx.fillRect(-8, 2, 16, 6);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.fillRect(-2, 2, 4, 2);

    ctx.fillStyle = shirtColor;
    ctx.fillRect(-11, -2, 3, 8);
    ctx.fillRect(8, -2, 3, 8);
    ctx.fillStyle = '#f3cba5';
    ctx.fillRect(-11, 6, 3, 2);
    ctx.fillRect(8, 6, 3, 2);

    ctx.fillStyle = overallColor;
    ctx.fillRect(-7, 8, 6, 8);
    ctx.fillRect(1, 8, 6, 8);
    ctx.fillStyle = '#111827';
    ctx.fillRect(-7, 16, 6, 2);
    ctx.fillRect(1, 16, 6, 2);

    if (mode === 'star') {
      ctx.fillStyle = '#fde68a';
      ctx.font = "700 7px 'Orbitron', monospace";
      ctx.fillText('*', -2.2, -14);
    } else {
      ctx.fillStyle = '#fef08a';
      ctx.font = "700 7px 'Orbitron', monospace";
      ctx.fillText('M', -2, -14);
    }
    ctx.restore();
  }

  function update() {
    if (!isGameFocused('chaos')) return;

    pulse += 0.08;
    worldTicks += 1;

    const spaceDown = GLOBAL_KEYS.has(' ') || GLOBAL_KEYS.has('space');
    if (spaceDown && !lastSpace) requestJump();
    lastSpace = spaceDown;

    if (player.jumpBuffer > 0) player.jumpBuffer -= 1;

    const canJump = player.onGround || player.coyote > 0;
    if (jumpQueued && canJump) {
      player.vy = -8.35;
      player.onGround = false;
      player.coyote = 0;
      player.jumpBuffer = 0;
      jumpQueued = false;
    } else if (jumpQueued && player.jumpBuffer <= 0) {
      jumpQueued = false;
    }

    const gravity = player.vy < 0 && spaceDown ? 0.36 : 0.64;
    player.vy += gravity;
    player.y += player.vy;

    if (player.y >= groundY - player.h) {
      player.y = groundY - player.h;
      player.vy = 0;
      player.onGround = true;
      player.coyote = 7;
      player.angle *= 0.35;
    } else {
      player.onGround = false;
      player.coyote = Math.max(0, player.coyote - 1);
      player.angle += player.vy < 0 ? 0.07 : 0.12;
    }

    speed = 4.2 + Math.min(2.6, pickupCount * 0.02 + Math.floor(score / 280) * 0.08);

    spawnTimer -= speed;
    if (spawnTimer <= 0) {
      spawnPickup();
      spawnTimer = 34 + Math.random() * 30;
    }

    pickups.forEach(p => {
      p.phase += 0.14;
      p.x -= speed;
      p.y += Math.sin(p.phase) * 0.18;
      if (!p.hit && pickupHitsPlayer(p)) {
        p.hit = true;
        activateMode(p.type);
      }
    });
    pickups = pickups.filter(p => p.x + p.r > -16 && !p.hit);

    particles.forEach(pt => {
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += 0.06;
      pt.life -= pt.decay;
    });
    particles = particles.filter(pt => pt.life > 0.02);

    if (modeTimer > 0) {
      modeTimer -= 1;
      if (modeTimer <= 0) mode = 'normal';
    }

    score += 0.35 + speed * 0.07 + (mode === 'star' ? 0.13 : 0);
    const intScore = Math.floor(score);
    scoreEl.textContent = `Score: ${intScore}`;
    if (intScore > highScore) {
      highScore = intScore;
      highEl.textContent = `High Score: ${highScore}`;
      safeWriteScore(HIGH_KEY, highScore);
    }

    const timerTxt = mode === 'normal' ? '' : ` · ${(modeTimer / 60).toFixed(1)}s`;
    stateEl.textContent = `Status: ${modeLabel()}${timerTxt} · Powerups: ${pickupCount}`;
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bg.addColorStop(0, '#170b33');
    bg.addColorStop(0.56, '#0c2f63');
    bg.addColorStop(1, '#061124');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    stars.forEach(s => {
      s.x -= speed * 0.08;
      if (s.x < -2) s.x = canvas.width + 2;
      const alpha = 0.22 + (Math.sin(worldTicks * 0.05 + s.twinkle) + 1) * 0.16;
      ctx.fillStyle = `rgba(186, 230, 253, ${alpha})`;
      ctx.fillRect(s.x, s.y, s.r, s.r);
    });

    clouds.forEach(c => {
      c.x -= c.drift + speed * 0.04;
      if (c.x + c.w < -6) c.x = canvas.width + 12;
      ctx.fillStyle = 'rgba(191, 219, 254, 0.2)';
      ctx.fillRect(c.x, c.y, c.w, c.h);
      ctx.fillRect(c.x + c.w * 0.2, c.y - 6, c.w * 0.42, c.h * 0.7);
    });

    ctx.fillStyle = '#93c5fd';
    ctx.fillRect(0, groundY, canvas.width, 3);
    ctx.fillStyle = '#115e59';
    ctx.fillRect(0, groundY + 3, canvas.width, canvas.height - groundY);
    for (let i = 0; i < canvas.width + 36; i += 24) {
      const x = (i - (worldTicks * speed) % 24) - 12;
      ctx.fillStyle = i % 48 === 0 ? '#0f766e' : '#0f5f5a';
      ctx.fillRect(x, groundY + 3, 12, 8);
    }

    pickups.forEach(drawPickup);

    particles.forEach(pt => {
      const alpha = Math.max(0, pt.life);
      if (pt.tint === 'fire') ctx.fillStyle = `rgba(249, 115, 22, ${alpha})`;
      else if (pt.tint === 'ice') ctx.fillStyle = `rgba(125, 211, 252, ${alpha})`;
      else ctx.fillStyle = `rgba(250, 204, 21, ${alpha})`;
      ctx.fillRect(pt.x, pt.y, 2.3, 2.3);
    });

    drawPlayer();
  }

  canvas.addEventListener('mousedown', requestJump);
  canvas.addEventListener('touchstart', e => {
    e.preventDefault();
    requestJump();
  }, { passive: false });
  restartBtn.addEventListener('click', reset);

  function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
  }

  reset();
  requestAnimationFrame(loop);
})();

// ── Game 3: Star Catch (easy + fun) ─────────────────────────
(function initStarCatch() {
  const canvas = document.getElementById('starcatch-canvas');
  const restartBtn = document.getElementById('starcatch-restart');
  const scoreEl = document.getElementById('starcatch-score');
  const highEl = document.getElementById('starcatch-high');
  const stateEl = document.getElementById('starcatch-state');
  if (!canvas || !restartBtn || !scoreEl || !highEl || !stateEl) return;
  registerGameFocus(canvas, 'starcatch');

  const ctx = canvas.getContext('2d');
  const HIGH_KEY = 'starcatch_high_v1';
  let highScore = safeReadScore(HIGH_KEY);

  const player = {
    x: canvas.width * 0.5,
    targetX: canvas.width * 0.5,
    y: canvas.height - 24,
    w: 90,
    h: 16,
  };

  let score = 0;
  let lives = 6;
  let over = false;
  let status = 'Running';
  let stars = [];
  let particles = [];
  let spawnTimer = 18;
  let frame = 0;

  function reset() {
    score = 0;
    lives = 6;
    over = false;
    status = 'Running';
    stars = [];
    particles = [];
    spawnTimer = 18;
    frame = 0;
    player.x = canvas.width * 0.5;
    player.targetX = canvas.width * 0.5;
    scoreEl.textContent = 'Score: 0';
    highEl.textContent = `High Score: ${highScore}`;
    stateEl.textContent = 'Status: Running';
  }

  function spawnStar() {
    const r = 7 + Math.random() * 4;
    stars.push({
      x: 18 + Math.random() * (canvas.width - 36),
      y: -16,
      r,
      vy: 1.9 + Math.random() * 1.45 + Math.min(1.2, score * 0.012),
      phase: Math.random() * Math.PI * 2,
      twinkle: Math.random() * Math.PI * 2,
    });
  }

  function burst(x, y, tint = 'gold') {
    for (let i = 0; i < 12; i++) {
      particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 2.4,
        vy: (Math.random() - 0.5) * 2.2,
        life: 1,
        decay: 0.04 + Math.random() * 0.03,
        tint,
      });
    }
  }

  function setMouseTarget(clientX) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    const nx = (clientX - rect.left) / rect.width;
    player.targetX = 8 + nx * (canvas.width - 16);
  }

  function drawStar(x, y, outerR, innerR, phase) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = phase + (-Math.PI / 2 + i * (Math.PI / 5));
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  canvas.addEventListener('mousemove', e => setMouseTarget(e.clientX));
  canvas.addEventListener('mouseenter', e => setMouseTarget(e.clientX));
  canvas.addEventListener('touchstart', e => {
    const t = e.touches && e.touches[0];
    if (!t) return;
    setMouseTarget(t.clientX);
  }, { passive: true });
  canvas.addEventListener('touchmove', e => {
    const t = e.touches && e.touches[0];
    if (!t) return;
    setMouseTarget(t.clientX);
  }, { passive: true });
  restartBtn.addEventListener('click', reset);

  function update() {
    if (!isGameFocused('starcatch')) return;

    frame += 1;

    const left = GLOBAL_KEYS.has('arrowleft') || GLOBAL_KEYS.has('a');
    const right = GLOBAL_KEYS.has('arrowright') || GLOBAL_KEYS.has('d');
    if (left || right) {
      const dir = (right ? 1 : 0) - (left ? 1 : 0);
      player.targetX += dir * 7.2;
    }
    player.targetX = Math.max(player.w * 0.5 + 6, Math.min(canvas.width - player.w * 0.5 - 6, player.targetX));
    player.x += (player.targetX - player.x) * 0.27;

    if (!over) {
      spawnTimer -= 1 + Math.min(1.5, score * 0.012);
      if (spawnTimer <= 0) {
        spawnStar();
        spawnTimer = Math.max(10, 28 + Math.random() * 20 - Math.min(11, score * 0.05));
      }
    }

    for (let i = stars.length - 1; i >= 0; i--) {
      const s = stars[i];
      s.phase += 0.08;
      s.y += s.vy;
      s.x += Math.sin(frame * 0.03 + s.phase) * 0.25;

      const caught =
        s.x + s.r > player.x - player.w * 0.5 &&
        s.x - s.r < player.x + player.w * 0.5 &&
        s.y + s.r > player.y - player.h * 0.5 &&
        s.y - s.r < player.y + player.h * 0.5;

      if (!over && caught) {
        stars.splice(i, 1);
        score += 1;
        status = score % 5 === 0 ? 'Combo Catch!' : 'Nice catch';
        burst(s.x, s.y, 'gold');
        continue;
      }

      if (s.y - s.r > canvas.height) {
        stars.splice(i, 1);
        if (!over) {
          lives -= 1;
          status = 'Missed star';
          burst(Math.max(20, Math.min(canvas.width - 20, s.x)), canvas.height - 6, 'ice');
          if (lives <= 0) {
            over = true;
            status = 'Game Over';
          }
        }
      }
    }

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.03;
      p.life -= p.decay;
    });
    particles = particles.filter(p => p.life > 0.02);

    scoreEl.textContent = `Score: ${score}`;
    if (score > highScore) {
      highScore = score;
      safeWriteScore(HIGH_KEY, highScore);
      highEl.textContent = `High Score: ${highScore}`;
    }
    stateEl.textContent = over ? 'Status: Game Over' : `Status: ${status} · Lives: ${lives}`;
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bg.addColorStop(0, '#0a1431');
    bg.addColorStop(0.6, '#102248');
    bg.addColorStop(1, '#061124');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < 42; i++) {
      const x = (i * 47 + frame * 0.16) % canvas.width;
      const y = (i * 31) % (canvas.height - 40);
      const a = 0.2 + ((Math.sin(frame * 0.03 + i * 0.6) + 1) * 0.16);
      ctx.fillStyle = `rgba(191, 219, 254, ${a})`;
      ctx.fillRect(x, y, 2, 2);
    }

    stars.forEach(s => {
      ctx.fillStyle = 'rgba(250, 204, 21, 0.18)';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r + 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#facc15';
      drawStar(s.x, s.y, s.r, s.r * 0.46, s.phase);
      ctx.fill();
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.95)';
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    particles.forEach(p => {
      const a = Math.max(0, p.life);
      if (p.tint === 'ice') ctx.fillStyle = `rgba(125, 211, 252, ${a})`;
      else ctx.fillStyle = `rgba(250, 204, 21, ${a})`;
      ctx.fillRect(p.x, p.y, 2.2, 2.2);
    });

    const px = player.x;
    const py = player.y;
    ctx.fillStyle = 'rgba(34, 211, 238, 0.18)';
    ctx.beginPath();
    ctx.ellipse(px, py + 9, player.w * 0.45, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(px - player.w * 0.5, py - player.h * 0.5, player.w, player.h);
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(px - player.w * 0.4, py - player.h * 0.5 - 8, player.w * 0.8, 8);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(px - 10, py - player.h * 0.5 - 6, 20, 3);

    ctx.fillStyle = '#f8fafc';
    ctx.font = "600 12px 'Space Grotesk', sans-serif";
    ctx.fillText(`Lives: ${Math.max(0, lives)}`, 14, 20);

    if (over) {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.66)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = "700 28px 'Orbitron', monospace";
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 8);
      ctx.font = "500 13px 'Space Grotesk', sans-serif";
      ctx.fillText('Press Restart to play again', canvas.width / 2, canvas.height / 2 + 18);
      ctx.textAlign = 'left';
    }
  }

  function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
  }

  reset();
  requestAnimationFrame(loop);
})();

// ── Game 4: Bay Bridge Neon Drift ───────────────────────────
(function initDriftGame() {
  const canvas = document.getElementById('drift-canvas');
  const restartBtn = document.getElementById('drift-restart');
  const vehicleToggleBtn = document.getElementById('drift-vehicle-toggle');
  const vehicleMenuEl = document.getElementById('drift-vehicle-menu');
  const vehicleOptionBtns = Array.from(document.querySelectorAll('#drift-vehicle-menu .vehicle-option'));
  const scoreEl = document.getElementById('drift-score');
  const highEl = document.getElementById('drift-high');
  const stateEl = document.getElementById('drift-state');
  if (!canvas || !restartBtn || !scoreEl || !highEl || !stateEl) return;
  registerGameFocus(canvas, 'drift');

  const ctx = canvas.getContext('2d');
  const HIGH_KEY = 'drift_high_v2';
  let highScore = safeReadScore(HIGH_KEY);

  const road = {
    cx: canvas.width / 2,
    topY: canvas.height * 0.4,
    topW: canvas.width * 0.2,
    botW: canvas.width * 0.97,
  };
  const hudH = 150;
  const roadBottom = canvas.height - hudH;

  const car = { x: canvas.width / 2, y: roadBottom - 68, lane: 0, laneVel: 0, row: 0, rowVel: 0, steer: 0, slip: 0, angle: 0, speed: 4.8 };
  let score = 0;
  let over = false;
  let status = 'Running';
  let stars = [];
  let trees = [];
  let smoke = [];
  let flames = [];
  let skid = [];
  let treeSpawn = 0;
  let dash = 0;
  let driftFrames = 0;
  let offroadFrames = 0;
  let curve = -90;
  let curveTarget = -90;
  let curveTimer = 240;
  let frame = 0;
  let boostEnergy = 100;
  let boostActive = false;
  let mouseSteerActive = false;
  let mouseSteerEnabled = true;
  let mouseTargetLane = 0;
  let mouseTargetRow = 0;
  let activeVehicle = 'e36';
  let vehicleMenuOpen = false;

  function roadHalfWidthAt(y) {
    const t = Math.max(0, Math.min(1, (y - road.topY) / (roadBottom - road.topY)));
    return road.topW / 2 + (road.botW - road.topW) / 2 * t;
  }

  function roadCenterAt(y) {
    const t = Math.max(0, Math.min(1, (y - road.topY) / (roadBottom - road.topY)));
    return road.cx + curve * Math.pow(t, 1.75);
  }

  function resetStars() {
    stars = Array.from({ length: 90 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * (road.topY - 8),
      z: Math.random() * 0.9 + 0.2,
    }));
  }

  function reset() {
    score = 0;
    over = false;
    status = 'Running';
    trees = [];
    smoke = [];
    flames = [];
    skid = [];
    treeSpawn = 0;
    dash = 0;
    driftFrames = 0;
    offroadFrames = 0;
    curve = -90;
    curveTarget = -90;
    curveTimer = 240;
    frame = 0;
    boostEnergy = 100;
    boostActive = false;
    car.x = canvas.width / 2;
    car.lane = 0;
    car.laneVel = 0;
    car.row = 0;
    car.rowVel = 0;
    car.steer = 0;
    car.slip = 0;
    car.angle = 0;
    car.speed = 4.8;
    car.y = roadBottom - 68;
    mouseSteerActive = false;
    mouseSteerEnabled = true;
    mouseTargetLane = 0;
    mouseTargetRow = 0;
    resetStars();
    scoreEl.textContent = 'Score: 0';
    highEl.textContent = `High Score: ${highScore}`;
    stateEl.textContent = 'Status: Running';
    syncVehicleMenu();
  }

  restartBtn.addEventListener('click', reset);

  function activeVehicleLabel() {
    if (activeVehicle === 'cybertruck') return 'Tesla Cybertruck';
    return 'BMW E36 M3';
  }

  function syncVehicleMenu() {
    if (vehicleToggleBtn) vehicleToggleBtn.textContent = `Vehicle: ${activeVehicleLabel()}`;
    if (vehicleMenuEl) vehicleMenuEl.hidden = !vehicleMenuOpen;
    vehicleOptionBtns.forEach(btn => {
      const selected = btn.dataset.vehicle === activeVehicle;
      btn.classList.toggle('active', selected);
    });
  }

  if (vehicleToggleBtn && vehicleMenuEl) {
    vehicleToggleBtn.addEventListener('click', e => {
      e.stopPropagation();
      vehicleMenuOpen = !vehicleMenuOpen;
      syncVehicleMenu();
    });
    vehicleOptionBtns.forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const nextVehicle = btn.dataset.vehicle;
        if (nextVehicle === 'e36' || nextVehicle === 'cybertruck') activeVehicle = nextVehicle;
        if (activeVehicle === 'cybertruck') flames = [];
        vehicleMenuOpen = false;
        syncVehicleMenu();
      });
    });
    document.addEventListener('pointerdown', e => {
      if (!vehicleMenuOpen) return;
      const target = e.target;
      if (!(target instanceof Element)) return;
      if (target.closest('#drift-vehicle-menu') || target.closest('#drift-vehicle-toggle')) return;
      vehicleMenuOpen = false;
      syncVehicleMenu();
    });
  }

  function setMouseTarget(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (clientX - rect.left) / rect.width;
    const ny = (clientY - rect.top) / rect.height;
    mouseTargetLane = Math.max(-1.08, Math.min(1.08, (nx - 0.5) * 2.16));
    mouseTargetRow = Math.max(-0.48, Math.min(0.4, (ny - 0.76) * 1.1));
  }

  canvas.addEventListener('mouseenter', e => {
    mouseSteerActive = true;
    mouseSteerEnabled = true;
    setMouseTarget(e.clientX, e.clientY);
  });
  canvas.addEventListener('mousemove', e => {
    mouseSteerActive = true;
    mouseSteerEnabled = true;
    setMouseTarget(e.clientX, e.clientY);
  });
  canvas.addEventListener('mouseleave', () => {
    mouseSteerActive = false;
  });
  canvas.addEventListener('touchstart', e => {
    const t = e.touches && e.touches[0];
    if (!t) return;
    mouseSteerActive = true;
    mouseSteerEnabled = true;
    setMouseTarget(t.clientX, t.clientY);
  }, { passive: true });
  canvas.addEventListener('touchmove', e => {
    const t = e.touches && e.touches[0];
    if (!t) return;
    setMouseTarget(t.clientX, t.clientY);
  }, { passive: true });
  canvas.addEventListener('touchend', () => {
    mouseSteerActive = false;
  }, { passive: true });
  window.addEventListener('blur', () => {
    mouseSteerActive = false;
  });

  function spawnTree() {
    trees.push({
      side: Math.random() > 0.5 ? 1 : -1,
      y: road.topY + 2,
      offset: 4 + Math.random() * 14,
      size: 1.05 + Math.random() * 0.85,
      hue: 214 + Math.random() * 22,
      lights: 3 + Math.floor(Math.random() * 5),
      phase: Math.random() * Math.PI * 2,
    });
  }

  function spawnFlameParticle(x, y, hot, intensity, mode = 'standard') {
    const jet = mode === 'jet';
    const baseSize = hot ? (jet ? 5.2 : 6.4) : (jet ? 3.6 : 4.4);
    const baseDecay = jet ? 0.048 : 0.043;
    const baseDrag = jet ? 0.09 : 0.07;
    flames.push({
      x,
      y,
      vx: (-0.22 + (Math.random() - 0.5) * 0.22) * (0.8 + intensity * 0.45),
      vy: (0.42 + Math.random() * 0.86) * (0.65 + intensity * 0.55),
      life: 1,
      hot,
      mode,
      size: baseSize * (0.85 + Math.random() * 0.55) * (0.86 + intensity * (jet ? 0.18 : 0.28)),
      decay: baseDecay + Math.random() * (jet ? 0.022 : 0.028),
      drag: baseDrag + Math.random() * (jet ? 0.045 : 0.06),
      seed: Math.random() * Math.PI * 2,
      swirl: (Math.random() - 0.5) * (jet ? 0.34 : 0.52),
    });
  }

  function getExhaustNozzles() {
    if (activeVehicle === 'cybertruck') {
      return [];
    }
    return [
      { x: car.x - 77, y: car.y + 61 },
      { x: car.x - 56, y: car.y + 61 },
    ];
  }

  function update() {
    const homeActive = !!document.getElementById('page-home')?.classList.contains('active');
    if (!isGameFocused('drift') && !homeActive) return;
    if (over) return;
    frame += 1;

    const left = GLOBAL_KEYS.has('arrowleft') || GLOBAL_KEYS.has('a');
    const right = GLOBAL_KEYS.has('arrowright') || GLOBAL_KEYS.has('d');
    const up = GLOBAL_KEYS.has('arrowup');
    const down = GLOBAL_KEYS.has('arrowdown');
    const boostInput = GLOBAL_KEYS.has(' ') || GLOBAL_KEYS.has('space') || GLOBAL_KEYS.has('w');
    if (left || right || up || down) mouseSteerEnabled = false;
    const usingMouse = mouseSteerActive && mouseSteerEnabled && !left && !right && !up && !down;

    const canBoost = boostInput && boostEnergy > 0.35;
    if (canBoost) {
      boostActive = true;
      boostEnergy = Math.max(0, boostEnergy - 0.5);
    } else {
      boostActive = false;
      if (!boostInput) boostEnergy = Math.min(100, boostEnergy + 0.46);
    }

    const keySteer = ((right ? 1 : 0) - (left ? 1 : 0)) * 1.45;
    const laneTarget = usingMouse ? mouseTargetLane : car.lane;
    const steerTarget = usingMouse
      ? Math.max(-1, Math.min(1, (laneTarget - car.lane) * 3.3))
      : keySteer;
    car.steer += (steerTarget - car.steer) * (usingMouse ? 0.12 : 0.18);

    const speedTarget = boostActive ? 8.2 : 5.65;
    car.speed += (speedTarget - car.speed) * 0.06;
    dash = (dash + car.speed * 0.8) % 58;

    curveTimer -= 1;
    if (curveTimer <= 0) {
      curveTarget = (Math.random() * 2 - 1) * 110;
      curveTimer = 240 + Math.random() * 120;
    }
    curve += (curveTarget - curve) * 0.004;

    car.slip += car.steer * 0.03 + car.laneVel * 0.1;
    if (Math.sign(car.slip) !== 0 && Math.sign(car.steer) === -Math.sign(car.slip) && Math.abs(car.steer) > 0.22) {
      car.slip *= 0.86;
    } else {
      car.slip *= 0.94;
    }

    if (usingMouse) {
      car.lane += (laneTarget - car.lane) * 0.16;
      car.laneVel *= 0.82;
    } else {
      car.laneVel += car.slip * 0.0082 + keySteer * 0.0036;
      car.laneVel *= 0.9;
      car.lane += car.laneVel;
    }

    const rowInput = usingMouse
      ? (mouseTargetRow - car.row) * 0.8
      : ((down ? 1 : 0) - (up ? 1 : 0));
    car.rowVel += rowInput * 0.012;
    car.rowVel *= 0.84;
    car.row += car.rowVel;
    car.row = Math.max(-0.48, Math.min(0.4, car.row));

    car.lane = Math.max(-1.08, Math.min(1.08, car.lane));
    const carRoadHalf = Math.max(86, roadHalfWidthAt(car.y) - 12);
    car.x = roadCenterAt(car.y) + car.lane * carRoadHalf;
    car.y = roadBottom - 68 + car.row * 104;
    car.angle += ((car.steer * 0.06) - car.angle) * 0.2;

    treeSpawn -= car.speed;
    if (treeSpawn <= 0) {
      spawnTree();
      treeSpawn = 24 + Math.random() * 28;
    }

    trees.forEach(t => { t.y += car.speed * (0.92 + t.y / roadBottom * 0.32); });
    trees = trees.filter(t => t.y < roadBottom + 28);

    const speedNorm = Math.max(0, Math.min(1.2, (car.speed - 4.8) / 3.4));
    const windXBase = car.steer * 1.35 + car.laneVel * 160 + Math.sin(frame * 0.045 + car.lane * 2.8) * 0.18;
    const windYBase = 0.95 + speedNorm * 1.65;

    smoke.forEach(p => {
      const smokeWindX = windXBase * 0.24 + Math.sin(frame * 0.06 + p.life * 14) * 0.08;
      const smokeWindY = windYBase * 0.2;
      p.vx += (smokeWindX - p.vx) * 0.08;
      p.vy += (smokeWindY - p.vy) * 0.06;
      p.x += p.vx;
      p.y += p.vy + 1.15;
      p.life -= 0.024;
    });
    smoke = smoke.filter(p => p.life > 0);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    flames.forEach(f => {
      const gust = Math.sin(frame * 0.12 + f.seed + (1 - f.life) * 4) * (0.08 + speedNorm * 0.22);
      const windX = windXBase * (0.16 + (1 - f.life) * 0.46) + gust + f.swirl * (1 - f.life);
      const windY = windYBase + (1 - f.life) * (0.7 + speedNorm * 0.6);
      f.vx += (windX - f.vx) * f.drag;
      f.vy += (windY - f.vy) * (f.drag * 0.85);
      f.x += f.vx;
      f.y += f.vy;
      f.size = Math.max(1.2, f.size * 0.988 + 0.02);
      f.life -= f.decay + speedNorm * 0.008;
    });
    ctx.restore();
    flames = flames.filter(f => f.life > 0);

    skid.forEach(s => {
      s.y += car.speed * 0.45;
      s.life -= 0.018;
    });
    skid = skid.filter(s => s.life > 0);

    if (Math.abs(car.lane) > 1.03) {
      offroadFrames += 1;
      status = 'Sidewalk Edge';
    } else {
      offroadFrames = Math.max(0, offroadFrames - 3);
    }

    const drifting = Math.abs(car.slip) > 0.14 && Math.abs(car.laneVel) > 0.006;
    if (drifting) {
      driftFrames += 1;
      const gain = Math.abs(car.slip) * car.speed * 0.24 * (1 + driftFrames * 0.002);
      score += gain;
      status = boostActive ? 'Drifting + Boost' : 'Drifting';
      if (frame % 2 === 0) {
        skid.push({ x: car.x - 18, y: car.y + 21, life: 1 });
        skid.push({ x: car.x + 18, y: car.y + 21, life: 1 });
      }
    } else {
      driftFrames = 0;
      score += 0.08 * car.speed;
      status = over ? status : (boostActive ? 'Boosting' : 'Running');
    }

    if (Math.abs(car.slip) > 0.46 && frame % 7 === 0) {
      smoke.push({ x: car.x - 20, y: car.y + 21, vx: (Math.random() - 0.5) * 0.4, vy: -0.7, life: 1, r: 2 + Math.random() * 2 });
      smoke.push({ x: car.x + 20, y: car.y + 21, vx: (Math.random() - 0.5) * 0.4, vy: -0.7, life: 1, r: 2 + Math.random() * 2 });
    }

    if (boostActive && activeVehicle !== 'cybertruck') {
      const intensity = 0.54 + speedNorm * 0.6;
      const nozzles = getExhaustNozzles();
      const burstCount = frame % 2 === 0 ? 3 : 2;
      for (let i = 0; i < burstCount; i++) {
        const nozzle = nozzles[i % nozzles.length];
        const jitterX = (Math.random() - 0.5) * 2.1;
        const jitterY = Math.random() * 1.6;
        spawnFlameParticle(nozzle.x + jitterX, nozzle.y + jitterY, i === 0 || Math.random() < 0.28, intensity, 'jet');
      }
    }

    const intScore = Math.floor(score);
    scoreEl.textContent = `Score: ${intScore}`;
    if (intScore > highScore) {
      highScore = intScore;
      highEl.textContent = `High Score: ${highScore}`;
      safeWriteScore(HIGH_KEY, highScore);
    }
    stateEl.textContent = `Status: ${status}`;
  }

  function drawE36Body() {
    const bodyGrad = ctx.createLinearGradient(-100, -66, 100, 74);
    bodyGrad.addColorStop(0, '#1d4ed8');
    bodyGrad.addColorStop(0.5, '#3b82f6');
    bodyGrad.addColorStop(1, '#1e40af');
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(-96, -62, 192, 132);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.fillRect(-92, -58, 184, 5);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
    ctx.fillRect(-94, 44, 188, 4);

    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(-104, -6, 12, 44);
    ctx.fillRect(92, -6, 12, 44);
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(-100, -2, 8, 36);
    ctx.fillRect(92, -2, 8, 36);

    ctx.fillStyle = '#0a0f18';
    ctx.fillRect(-72, -62, 144, 10);
    ctx.fillStyle = '#05080f';
    ctx.fillRect(-84, -69, 168, 8);
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(-34, -70, 68, 2);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-21, -72, 42, 2);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-56, -52, 112, 16);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.44)';
    ctx.fillRect(-38, -50, 76, 3);

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, -38, 7.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(0, -38, 6.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(-4, -42, 4, 4);
    ctx.fillRect(0, -38, 4, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, -42, 4, 4);
    ctx.fillRect(-4, -38, 4, 4);

    ctx.fillStyle = '#d1d5db';
    ctx.beginPath();
    ctx.arc(0, -27, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.font = "700 8px 'Orbitron', monospace";
    ctx.fillText('M3', 56, -36);

    ctx.fillStyle = '#2563eb';
    ctx.fillRect(-46, -24, 92, 30);
    ctx.fillStyle = '#e5e7eb';
    ctx.fillRect(-35, -19, 70, 20);
    ctx.fillStyle = '#334155';
    ctx.fillRect(-29, -14, 58, 11);

    const tailPulse = 0.7 + Math.sin(frame * 0.28) * 0.11;
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(-87, -34, 36, 20);
    ctx.fillRect(51, -34, 36, 20);
    ctx.fillStyle = `rgba(239, 68, 68, ${tailPulse})`;
    ctx.fillRect(-86, -31, 35, 11);
    ctx.fillRect(52, -31, 35, 11);
    ctx.fillStyle = 'rgba(226, 232, 240, 0.9)';
    ctx.fillRect(-86, -18, 35, 5);
    ctx.fillRect(52, -18, 35, 5);

    ctx.fillStyle = '#111827';
    ctx.fillRect(-96, 24, 192, 13);
    ctx.fillStyle = '#0a0f1c';
    ctx.fillRect(-82, 37, 164, 15);
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = 'rgba(71, 85, 105, 0.45)';
      ctx.fillRect(-66 + i * 20, 40, 12, 5);
    }

    ctx.fillStyle = '#020617';
    ctx.beginPath(); ctx.ellipse(-62, 49, 10, 7.5, -0.12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-45, 49, 10, 7.5, -0.12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(-62, 49, 10.2, 7.7, -0.12, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-45, 49, 10.2, 7.7, -0.12, 0, Math.PI * 2); ctx.stroke();

    ctx.fillStyle = '#020617';
    ctx.fillRect(-108, 34, 16, 30);
    ctx.fillRect(92, 34, 16, 30);
    ctx.fillStyle = 'rgba(100, 116, 139, 0.38)';
    ctx.fillRect(-106, 35, 2, 28);
    ctx.fillRect(104, 35, 2, 28);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.17)';
    ctx.fillRect(-82, -44, 164, 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.fillRect(-88, 8, 176, 4);
    ctx.fillRect(-88, 55, 176, 4);
  }

  function draw240SXBody() {
    const rr = (x, y, w, h, r) => {
      const r2 = Math.min(r, w * 0.5, h * 0.5);
      ctx.beginPath();
      ctx.moveTo(x + r2, y);
      ctx.lineTo(x + w - r2, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r2);
      ctx.lineTo(x + w, y + h - r2);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r2, y + h);
      ctx.lineTo(x + r2, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r2);
      ctx.lineTo(x, y + r2);
      ctx.quadraticCurveTo(x, y, x + r2, y);
      ctx.closePath();
    };

    const pulse = 0.84 + Math.sin(frame * 0.2) * 0.1;

    const drawWheel = (x, y, rx, ry) => {
      ctx.fillStyle = '#03070f';
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0d1119';
      ctx.beginPath();
      ctx.ellipse(x, y + 1.3, rx * 0.66, ry * 0.63, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(x - rx * 0.5, y - ry * 0.42 + i * ry * 0.18);
        ctx.lineTo(x + rx * 0.5, y - ry * 0.42 + i * ry * 0.18);
        ctx.stroke();
      }
    };
    drawWheel(-114, 106, 35, 25);
    drawWheel(114, 106, 35, 25);

    // Rear glass area.
    const glassGrad = ctx.createLinearGradient(0, -126, 0, -38);
    glassGrad.addColorStop(0, 'rgba(235, 239, 245, 0.9)');
    glassGrad.addColorStop(0.55, 'rgba(208, 214, 222, 0.7)');
    glassGrad.addColorStop(1, 'rgba(148, 163, 184, 0.32)');
    ctx.fillStyle = glassGrad;
    ctx.beginPath();
    ctx.moveTo(-104, -96);
    ctx.quadraticCurveTo(0, -116, 104, -96);
    ctx.lineTo(88, -40);
    ctx.quadraticCurveTo(0, -28, -88, -40);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-99, -91);
    ctx.quadraticCurveTo(0, -109, 99, -91);
    ctx.stroke();

    // Olive rear shell modeled after 240SX hatch rear.
    const bodyGrad = ctx.createLinearGradient(-150, -62, 150, 140);
    bodyGrad.addColorStop(0, '#6f7858');
    bodyGrad.addColorStop(0.2, '#879171');
    bodyGrad.addColorStop(0.5, '#9ba686');
    bodyGrad.addColorStop(0.78, '#7f8969');
    bodyGrad.addColorStop(1, '#677251');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(-145, -42);
    ctx.quadraticCurveTo(-120, -56, -96, -52);
    ctx.quadraticCurveTo(-58, -46, 0, -46);
    ctx.quadraticCurveTo(58, -46, 96, -52);
    ctx.quadraticCurveTo(120, -56, 145, -42);
    ctx.lineTo(152, 54);
    ctx.quadraticCurveTo(142, 76, 122, 78);
    ctx.lineTo(-122, 78);
    ctx.quadraticCurveTo(-142, 76, -152, 54);
    ctx.closePath();
    ctx.fill();

    // Center garnish and trunk seams.
    ctx.fillStyle = '#080c12';
    rr(-126, -2, 252, 43, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    rr(-55, 9, 36, 10, 2);
    ctx.fill();
    rr(19, 9, 36, 10, 2);
    ctx.fill();
    ctx.fillStyle = '#d1d5db';
    ctx.beginPath();
    ctx.arc(0, 21, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-138, -38);
    ctx.quadraticCurveTo(0, -20, 138, -38);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-146, 50);
    ctx.quadraticCurveTo(0, 42, 146, 50);
    ctx.stroke();

    // Center top brake light.
    ctx.fillStyle = '#3b0b11';
    rr(-34, -52, 68, 11, 3);
    ctx.fill();
    ctx.fillStyle = `rgba(248, 113, 113, ${0.85 * pulse})`;
    rr(-31, -49, 62, 5, 2);
    ctx.fill();

    const drawTailCluster = side => {
      ctx.save();
      ctx.translate(side * 103, 3);
      if (side < 0) ctx.scale(-1, 1);

      ctx.fillStyle = '#8d1a22';
      ctx.beginPath();
      ctx.moveTo(-58, -16);
      ctx.lineTo(56, -16);
      ctx.lineTo(66, 22);
      ctx.lineTo(-52, 22);
      ctx.closePath();
      ctx.fill();

      const drawLamp = (x, y, r, alpha) => {
        ctx.fillStyle = '#2a0609';
        ctx.beginPath();
        ctx.arc(x, y, r + 3.5, 0, Math.PI * 2);
        ctx.fill();
        const lg = ctx.createRadialGradient(x - 1.5, y - 1.5, 1, x, y, r);
        lg.addColorStop(0, `rgba(248, 113, 113, ${alpha * pulse})`);
        lg.addColorStop(0.62, `rgba(239, 68, 68, ${alpha * 0.92})`);
        lg.addColorStop(1, 'rgba(127, 29, 29, 0.95)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(248, 250, 252, 0.34)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x, y, r + 2.5, 0, Math.PI * 2);
        ctx.stroke();
      };

      // 240SX-style dual round tails with amber bars between them.
      drawLamp(-19, 4, 16, 0.94);
      drawLamp(32, 4, 14, 0.88);

      ctx.fillStyle = 'rgba(245, 158, 11, 0.78)';
      rr(3, -6, 22, 5, 2);
      ctx.fill();
      rr(3, 2, 22, 5, 2);
      ctx.fill();
      rr(3, 10, 22, 5, 2);
      ctx.fill();
      ctx.restore();
    };
    drawTailCluster(-1);
    drawTailCluster(1);

    // Bumper and lower valence.
    const bumperGrad = ctx.createLinearGradient(0, 42, 0, 150);
    bumperGrad.addColorStop(0, '#8d9879');
    bumperGrad.addColorStop(0.5, '#889273');
    bumperGrad.addColorStop(1, '#74805f');
    ctx.fillStyle = bumperGrad;
    rr(-154, 48, 308, 90, 28);
    ctx.fill();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    rr(-150, 104, 300, 13, 8);
    ctx.fill();

    // Plate recess and plate.
    ctx.fillStyle = '#334155';
    rr(-50, 74, 100, 61, 9);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    rr(-35, 85, 70, 39, 5);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    rr(-35, 80, 70, 8, 3);
    ctx.fill();

    // A'PEXi-inspired trunk/plate markings from reference look.
    ctx.fillStyle = 'rgba(165, 180, 252, 0.56)';
    ctx.font = "700 18px 'Orbitron', monospace";
    ctx.fillText('APEX', -26, -10);
    ctx.fillStyle = '#ef4444';
    ctx.font = "700 9px 'Orbitron', monospace";
    ctx.fillText('Vaerform', -17, 114);

    // Single oversized left titanium exhaust.
    ctx.fillStyle = 'rgba(2, 6, 23, 0.38)';
    ctx.beginPath();
    ctx.ellipse(-118, 116, 22, 9, -0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(-118, 124);
    ctx.rotate(-0.16);
    const tipGrad = ctx.createLinearGradient(-24, 0, 16, 0);
    tipGrad.addColorStop(0, '#b8c2ce');
    tipGrad.addColorStop(0.3, '#5b6674');
    tipGrad.addColorStop(0.63, '#1e293b');
    tipGrad.addColorStop(0.82, '#1d4ed8');
    tipGrad.addColorStop(1, '#60a5fa');
    ctx.fillStyle = tipGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 15, 0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.ellipse(1, 0, 15, 10.2, 0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.55)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22.2, 15.2, 0.05, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Surface reflections and panel seams.
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    rr(-132, -31, 264, 4, 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    rr(-138, 58, 276, 2, 1);
    ctx.fill();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-146, 66);
    ctx.quadraticCurveTo(0, 58, 146, 66);
    ctx.stroke();
  }

  function drawCybertruckBody() {
    const pulse = 0.84 + Math.sin(frame * 0.2) * 0.1;

    const drawWheel = (x, y, r) => {
      ctx.fillStyle = '#05070b';
      ctx.beginPath();
      ctx.ellipse(x, y, r + 13, r * 0.9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#101723';
      ctx.beginPath();
      ctx.ellipse(x, y, r + 5, r * 0.68, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3a4452';
      ctx.beginPath();
      ctx.ellipse(x, y, r - 1, r * 0.46, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111827';
      for (let i = 0; i < 6; i++) {
        const a = i * (Math.PI / 3);
        const sx = x + Math.cos(a) * (r - 7);
        const sy = y + Math.sin(a) * (r * 0.34);
        ctx.beginPath();
        ctx.ellipse(sx, sy, 3, 2.2, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.arc(x, y, 4.4, 0, Math.PI * 2);
      ctx.fill();
    };

    // Ground shadow.
    ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 111, 150, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    drawWheel(-104, 91, 20);
    drawWheel(104, 91, 20);

    // Main stainless body.
    const shellGrad = ctx.createLinearGradient(-150, -56, 150, 94);
    shellGrad.addColorStop(0, '#707780');
    shellGrad.addColorStop(0.18, '#b9c0c8');
    shellGrad.addColorStop(0.42, '#f6f8fb');
    shellGrad.addColorStop(0.62, '#c4cad1');
    shellGrad.addColorStop(0.82, '#9aa1aa');
    shellGrad.addColorStop(1, '#6f7680');
    ctx.fillStyle = shellGrad;
    ctx.beginPath();
    ctx.moveTo(-136, -28);
    ctx.lineTo(136, -28);
    ctx.lineTo(122, 80);
    ctx.lineTo(-122, 80);
    ctx.closePath();
    ctx.fill();

    // Brushed metal strokes.
    for (let i = 0; i < 28; i++) {
      const y = -24 + i * 3.6;
      const alpha = i % 4 === 0 ? 0.08 : 0.03;
      ctx.fillStyle = `rgba(248, 250, 252, ${alpha})`;
      ctx.fillRect(-128, y, 256, 1);
    }

    // Upper vault + rear glass.
    const vaultGrad = ctx.createLinearGradient(-120, -96, 120, -24);
    vaultGrad.addColorStop(0, '#17212f');
    vaultGrad.addColorStop(0.4, '#2f435a');
    vaultGrad.addColorStop(1, '#111827');
    ctx.fillStyle = vaultGrad;
    ctx.beginPath();
    ctx.moveTo(-106, -28);
    ctx.lineTo(106, -28);
    ctx.lineTo(72, -94);
    ctx.lineTo(-72, -94);
    ctx.closePath();
    ctx.fill();

    // Tonneau ridges.
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.26)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 10; i++) {
      const t = i / 10;
      const x1 = -66 + t * 132;
      const y1 = -88 + t * 2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x1 + 14, -30 + t * 1.5);
      ctx.stroke();
    }

    // Rear fender flares.
    ctx.fillStyle = '#1c2430';
    ctx.beginPath();
    ctx.moveTo(-138, 22);
    ctx.lineTo(-108, 4);
    ctx.lineTo(-90, 28);
    ctx.lineTo(-98, 102);
    ctx.lineTo(-138, 102);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(138, 22);
    ctx.lineTo(108, 4);
    ctx.lineTo(90, 28);
    ctx.lineTo(98, 102);
    ctx.lineTo(138, 102);
    ctx.closePath();
    ctx.fill();

    // Continuous rear light bar.
    ctx.fillStyle = '#0b0f17';
    ctx.fillRect(-136, -26, 272, 16);
    const barGrad = ctx.createLinearGradient(-132, -18, 132, -18);
    barGrad.addColorStop(0, `rgba(254, 202, 137, ${0.56 * pulse})`);
    barGrad.addColorStop(0.14, `rgba(248, 113, 113, ${0.92 * pulse})`);
    barGrad.addColorStop(0.5, `rgba(239, 68, 68, ${pulse})`);
    barGrad.addColorStop(0.86, `rgba(248, 113, 113, ${0.92 * pulse})`);
    barGrad.addColorStop(1, `rgba(254, 202, 137, ${0.56 * pulse})`);
    ctx.fillStyle = barGrad;
    ctx.fillRect(-130, -20, 260, 4);

    // Accent seam + badge.
    ctx.fillStyle = 'rgba(226, 232, 240, 0.7)';
    ctx.fillRect(-126, -4, 252, 1.5);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.font = "700 9px 'Orbitron', monospace";
    ctx.fillText('TESLA', -14, 8);

    // Rear panel sculpt.
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.38)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-118, 8);
    ctx.quadraticCurveTo(0, 20, 118, 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-120, 56);
    ctx.quadraticCurveTo(0, 48, 120, 56);
    ctx.stroke();

    // Reverse/camera recess.
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(-46, 34, 92, 36);
    ctx.fillStyle = '#e5e7eb';
    ctx.fillRect(-34, 41, 68, 19);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-34, 38, 68, 5);
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(0, 33, 3, 0, Math.PI * 2);
    ctx.fill();

    // Bumper with center step.
    const bumperGrad = ctx.createLinearGradient(-152, 78, 152, 118);
    bumperGrad.addColorStop(0, '#0e1117');
    bumperGrad.addColorStop(0.5, '#2b313a');
    bumperGrad.addColorStop(1, '#0d1016');
    ctx.fillStyle = bumperGrad;
    ctx.fillRect(-152, 80, 304, 32);

    ctx.fillStyle = '#131922';
    ctx.beginPath();
    ctx.moveTo(-48, 80);
    ctx.lineTo(48, 80);
    ctx.lineTo(62, 112);
    ctx.lineTo(-62, 112);
    ctx.closePath();
    ctx.fill();

    // Small corner markers.
    ctx.fillStyle = 'rgba(239, 68, 68, 0.75)';
    ctx.fillRect(-142, 95, 4, 10);
    ctx.fillRect(138, 95, 4, 10);
  }

  function drawCar() {
    ctx.save();
    const bob = Math.sin(frame * 0.22) * (0.7 + car.speed * 0.02);
    const shake = car.slip * 1.3;
    ctx.translate(car.x + shake, car.y + bob);
    const carScale = activeVehicle === 'cybertruck' ? 1.2 : 1.24;
    ctx.scale(carScale, carScale);
    if (activeVehicle === 'cybertruck') drawCybertruckBody();
    else drawE36Body();
    ctx.restore();
  }

  function drawTree(t) {
    const center = roadCenterAt(t.y);
    const halfW = roadHalfWidthAt(t.y);
    const depth = Math.max(0.2, (t.y - road.topY) / (roadBottom - road.topY));
    const railX = center + t.side * (halfW + 12 + depth * 14) + t.side * t.offset * 0.4;
    const mastH = (20 + depth * 86) * t.size;
    const mastW = Math.max(2, 2 + depth * 3.2);
    const mastTop = t.y - mastH;

    // Bay Bridge side mast.
    ctx.fillStyle = 'rgba(15, 23, 42, 0.96)';
    ctx.fillRect(railX - mastW / 2, mastTop, mastW, mastH + 2);
    ctx.fillStyle = 'rgba(30, 41, 59, 0.95)';
    ctx.fillRect(railX - mastW * 1.55, t.y + 1, mastW * 3.1, 2);

    const lampAlpha = 0.28 + depth * 0.34 + (Math.sin(frame * 0.08 + t.phase) + 1) * 0.08;
    ctx.fillStyle = `rgba(125, 211, 252, ${lampAlpha})`;
    ctx.beginPath();
    ctx.arc(railX, mastTop - 2, 1 + depth * 2.3, 0, Math.PI * 2);
    ctx.fill();

    if (depth > 0.54) {
      ctx.fillStyle = `rgba(148, 197, 255, ${(depth - 0.5) * 0.24})`;
      ctx.fillRect(railX - 1, t.y + 4, 2, 5 + depth * 7);
    }
  }

  function draw() {
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const horizonY = road.topY - 8;
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 170);
    skyGrad.addColorStop(0, '#35007f');
    skyGrad.addColorStop(0.18, '#5f12aa');
    skyGrad.addColorStop(0.36, '#9c24bd');
    skyGrad.addColorStop(0.55, '#d43cab');
    skyGrad.addColorStop(0.72, '#ef5c86');
    skyGrad.addColorStop(0.86, '#fb7459');
    skyGrad.addColorStop(1, '#ff8438');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, canvas.width, horizonY + 140);

    // Simple vibey stripe texture (no extra sky effects).
    const stripeRows = 20;
    for (let i = 0; i < stripeRows; i++) {
      const y = 4 + i * ((horizonY + 30) / stripeRows);
      const alpha = 0.11 + (i % 3 === 0 ? 0.04 : 0);
      ctx.fillStyle = i < stripeRows * 0.55
        ? `rgba(66, 24, 126, ${alpha})`
        : `rgba(98, 31, 138, ${alpha * 0.85})`;
      ctx.fillRect(0, y, canvas.width, 2);
    }

    const sunX = road.cx;
    const sunY = horizonY + 40;
    const sunR = Math.max(178, canvas.height * 0.33);
    ctx.fillStyle = 'rgba(255, 151, 88, 0.62)';
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();

    // Animated SF skyline with Salesforce Tower.
    const skylineY = horizonY + 24;
    const bayTopY = skylineY + 4;
    const clusterHalf = Math.min(canvas.width * 0.26, 350);
    const clusterStart = sunX - clusterHalf;
    const clusterWidth = clusterHalf * 2;
    const buildingCount = 24;
    const drawWindows = (bx, by, bw, bh, seed) => {
      const rows = Math.max(4, Math.floor(bh / 9));
      const cols = Math.max(1, Math.floor((bw - 3) / 4));
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const pulse = (Math.sin(frame * 0.067 + seed * 0.9 + r * 0.56 + c * 1.14) + 1) * 0.5;
          if (pulse < 0.63) continue;
          const wx = bx + 1 + c * ((bw - 3) / cols);
          const wy = by + 1 + r * ((bh - 4) / rows);
          const warm = (r + c + seed) % 6 === 0;
          ctx.fillStyle = warm
            ? `rgba(253, 224, 166, ${0.1 + pulse * 0.26})`
            : `rgba(186, 230, 253, ${0.08 + pulse * 0.22})`;
          ctx.fillRect(wx, wy, 1.2, 1.2);
        }
      }
    };

    // Clustered SF skyscraper silhouettes around the sunset.
    for (let i = 0; i < buildingCount; i++) {
      const p = i / (buildingCount - 1);
      const centerBias = 1 - Math.min(1, Math.abs(p - 0.5) * 2);
      const bw = Math.round(7 + ((i * 5) % 13) + centerBias * 9);
      const bh = Math.round(
        34 + centerBias * 88 + ((i * 13) % 30) + Math.sin(i * 0.85) * 5 +
        Math.sin(frame * 0.01 + i * 0.5) * 1.2
      );
      const bx = Math.round(clusterStart + p * clusterWidth - bw * 0.5 + Math.sin(i * 1.7) * 2);
      const by = skylineY - bh;
      const facadeGrad = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
      facadeGrad.addColorStop(0, i % 4 === 0 ? '#120726' : '#0d051f');
      facadeGrad.addColorStop(0.6, '#0f0620');
      facadeGrad.addColorStop(1, '#05030f');
      ctx.fillStyle = facadeGrad;
      ctx.fillRect(bx, by, bw, bh);

      if (i % 7 === 0 && bh > 52) {
        ctx.fillStyle = 'rgba(7, 4, 16, 0.95)';
        ctx.fillRect(bx + bw * 0.2, by - 7, bw * 0.6, 7);
      }
      if (i % 6 === 0 && bh > 62) {
        ctx.fillStyle = 'rgba(248, 250, 252, 0.58)';
        ctx.fillRect(bx + bw * 0.5, by - 12, 1, 12);
      }
      drawWindows(bx, by, bw, bh, i);
      if (i % 5 === 0 && bw > 10) drawWindows(bx + 1, by + 2, bw - 2, bh - 4, i + 31);
    }

    // Extra iconic SF silhouettes for recognizability.
    const tower555X = Math.round(sunX - clusterWidth * 0.31);
    const tower555W = Math.round(canvas.width * 0.03);
    const tower555H = 122;
    ctx.fillStyle = '#0a0418';
    ctx.fillRect(tower555X - tower555W / 2, skylineY - tower555H, tower555W, tower555H);
    ctx.fillStyle = 'rgba(248, 250, 252, 0.2)';
    ctx.fillRect(tower555X - tower555W * 0.38, skylineY - tower555H + 6, tower555W * 0.12, tower555H - 12);
    drawWindows(tower555X - tower555W / 2, skylineY - tower555H, tower555W, tower555H, 91);

    const tower181X = Math.round(sunX + clusterWidth * 0.05);
    const tower181W = Math.round(canvas.width * 0.024);
    const tower181H = 140;
    ctx.fillStyle = '#0c0419';
    ctx.beginPath();
    ctx.moveTo(tower181X - tower181W * 0.56, skylineY);
    ctx.lineTo(tower181X - tower181W * 0.42, skylineY - tower181H);
    ctx.lineTo(tower181X + tower181W * 0.42, skylineY - tower181H);
    ctx.lineTo(tower181X + tower181W * 0.56, skylineY);
    ctx.closePath();
    ctx.fill();
    drawWindows(tower181X - tower181W * 0.45, skylineY - tower181H + 8, tower181W * 0.9, tower181H - 10, 97);

    const tower350X = Math.round(sunX + clusterWidth * 0.26);
    const tower350W = Math.round(canvas.width * 0.026);
    const tower350H = 132;
    ctx.fillStyle = '#090317';
    ctx.fillRect(tower350X - tower350W / 2, skylineY - tower350H, tower350W, tower350H);
    ctx.fillStyle = 'rgba(244, 114, 182, 0.42)';
    ctx.fillRect(tower350X - 1, skylineY - tower350H - 18, 2, 18);
    drawWindows(tower350X - tower350W / 2, skylineY - tower350H, tower350W, tower350H, 103);

    // Transamerica-style pyramid in the cluster.
    const transX = Math.round(sunX - clusterWidth * 0.21);
    const transH = 88;
    ctx.fillStyle = '#0d0319';
    ctx.beginPath();
    ctx.moveTo(transX, skylineY - transH - 12);
    ctx.lineTo(transX - 22, skylineY);
    ctx.lineTo(transX + 22, skylineY);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(transX - 1, skylineY - transH - 27, 2, 15);

    // Salesforce Tower with cylindrical taper + crown lighting.
    const sfTowerX = Math.round(sunX + clusterWidth * 0.19);
    const sfTowerW = Math.max(24, Math.round(canvas.width * 0.032));
    const sfTowerH = Math.round(170 + Math.sin(frame * 0.02) * 1.4);
    const sfTowerTop = skylineY - sfTowerH;
    const towerBaseL = sfTowerX - sfTowerW * 0.54;
    const towerBaseR = sfTowerX + sfTowerW * 0.54;
    const towerNeckL = sfTowerX - sfTowerW * 0.39;
    const towerNeckR = sfTowerX + sfTowerW * 0.39;

    const sfTowerGrad = ctx.createLinearGradient(towerBaseL, sfTowerTop, towerBaseR, skylineY);
    sfTowerGrad.addColorStop(0, '#1b1e45');
    sfTowerGrad.addColorStop(0.25, '#2c3e63');
    sfTowerGrad.addColorStop(0.52, '#4b5f87');
    sfTowerGrad.addColorStop(0.72, '#2f436d');
    sfTowerGrad.addColorStop(1, '#171a3d');
    ctx.fillStyle = sfTowerGrad;
    ctx.beginPath();
    ctx.moveTo(towerBaseL, skylineY);
    ctx.lineTo(towerNeckL, sfTowerTop + 20);
    ctx.quadraticCurveTo(sfTowerX, sfTowerTop - 6, towerNeckR, sfTowerTop + 20);
    ctx.lineTo(towerBaseR, skylineY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(191, 219, 254, 0.23)';
    ctx.beginPath();
    ctx.moveTo(sfTowerX - sfTowerW * 0.15, sfTowerTop + 14);
    ctx.lineTo(sfTowerX - sfTowerW * 0.07, skylineY - 3);
    ctx.lineTo(sfTowerX + sfTowerW * 0.01, skylineY - 3);
    ctx.lineTo(sfTowerX - sfTowerW * 0.07, sfTowerTop + 14);
    ctx.closePath();
    ctx.fill();

    for (let y = sfTowerTop + 24, idx = 0; y < skylineY - 6; y += 6, idx++) {
      const pulse = (Math.sin(frame * 0.08 + idx * 0.62) + 1) * 0.5;
      ctx.fillStyle = `rgba(186, 230, 253, ${0.08 + pulse * 0.14})`;
      ctx.fillRect(sfTowerX - sfTowerW * 0.26, y, sfTowerW * 0.52, 1);
    }
    ctx.strokeStyle = 'rgba(147, 197, 253, 0.42)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(sfTowerX, sfTowerTop + 15, sfTowerW * 0.34, 4, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(248, 250, 252, 0.78)';
    ctx.beginPath();
    ctx.ellipse(sfTowerX, sfTowerTop + 8, sfTowerW * 0.11, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(244, 114, 182, 0.75)';
    ctx.beginPath();
    ctx.arc(sfTowerX, sfTowerTop + 3, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Bay Bridge deck and towers crossing the bay.
    const bridgeDeckY = skylineY + 8;
    ctx.fillStyle = 'rgba(10, 22, 55, 0.95)';
    ctx.fillRect(0, bridgeDeckY, canvas.width, 4);
    const bridgeTowers = [
      { x: road.cx - canvas.width * 0.29, h: 108 },
      { x: road.cx + canvas.width * 0.29, h: 102 },
    ];
    bridgeTowers.forEach((tower, idx) => {
      const topY = bridgeDeckY - tower.h;
      ctx.fillStyle = '#1e2958';
      ctx.fillRect(tower.x - 5, topY, 10, tower.h + 12);
      ctx.fillStyle = 'rgba(148, 197, 255, 0.3)';
      for (let y = topY + 10; y < bridgeDeckY + 10; y += 11) ctx.fillRect(tower.x - 7, y, 14, 1);

      const side = idx === 0 ? -1 : 1;
      const anchorX = road.cx + side * (road.topW * 0.56 + 18);
      ctx.strokeStyle = 'rgba(148, 197, 255, 0.24)';
      ctx.lineWidth = 1;
      for (let c = 0; c < 7; c++) {
        const cableDrop = c * 10;
        ctx.beginPath();
        ctx.moveTo(tower.x, topY + 6 + c * 8);
        ctx.quadraticCurveTo((tower.x + anchorX) * 0.5, topY + 14 + cableDrop, anchorX + side * (c * 8), bridgeDeckY + 2);
        ctx.stroke();
      }

      const beacon = 0.38 + (Math.sin(frame * 0.1 + idx * Math.PI) + 1) * 0.26;
      ctx.fillStyle = `rgba(244, 114, 182, ${beacon})`;
      ctx.beginPath();
      ctx.arc(tower.x, topY - 2, 2.2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = 'rgba(244, 114, 182, 0.22)';
    ctx.fillRect(0, bridgeDeckY + 5, canvas.width, 1);

    // Distant Golden Gate + Sausalito on top-right horizon: clean and detailed.
    const ggbDeckY = horizonY - 6;
    const ggbStartX = canvas.width * 0.61;
    const ggbEndX = canvas.width * 1.03;
    const ggbTower1X = canvas.width * 0.765;
    const ggbTower2X = canvas.width * 0.905;
    const ggbTower1Top = ggbDeckY - 136;
    const ggbTower2Top = ggbDeckY - 116;
    const ggbMain = '#d0483f';
    const ggbLight = '#fa8b69';
    const ggbShadow = '#6d2230';

    // Sausalito ridge line and tiny warm lights.
    ctx.fillStyle = 'rgba(14, 18, 45, 0.88)';
    ctx.beginPath();
    ctx.moveTo(canvas.width * 0.675, horizonY + 9);
    ctx.lineTo(canvas.width * 0.73, horizonY - 9);
    ctx.lineTo(canvas.width * 0.79, horizonY - 2);
    ctx.lineTo(canvas.width * 0.86, horizonY - 13);
    ctx.lineTo(canvas.width * 0.93, horizonY - 5);
    ctx.lineTo(canvas.width, horizonY + 3);
    ctx.lineTo(canvas.width, horizonY + 25);
    ctx.lineTo(canvas.width * 0.675, horizonY + 25);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 20; i++) {
      const lx = canvas.width * 0.705 + i * (canvas.width * 0.0136);
      const ly = horizonY + 4 + Math.sin(i * 0.95) * 3.1;
      const pulse = 0.18 + (Math.sin(frame * 0.08 + i * 0.72) + 1) * 0.17;
      ctx.fillStyle = `rgba(251, 191, 36, ${pulse})`;
      ctx.fillRect(lx, ly, 1.4, 1.4);
    }

    const deckGrad = ctx.createLinearGradient(ggbStartX, ggbDeckY - 2, ggbEndX, ggbDeckY + 12);
    deckGrad.addColorStop(0, ggbLight);
    deckGrad.addColorStop(0.48, ggbMain);
    deckGrad.addColorStop(1, ggbShadow);
    ctx.fillStyle = deckGrad;
    ctx.fillRect(ggbStartX, ggbDeckY, ggbEndX - ggbStartX, 10);
    ctx.fillStyle = 'rgba(255, 182, 146, 0.35)';
    ctx.fillRect(ggbStartX, ggbDeckY + 1.2, ggbEndX - ggbStartX, 1);
    ctx.fillStyle = 'rgba(77, 25, 35, 0.9)';
    ctx.fillRect(ggbStartX, ggbDeckY + 10, ggbEndX - ggbStartX, 4);

    const drawGgbTower = (x, top, phase) => {
      const h = ggbDeckY - top;
      ctx.fillStyle = ggbMain;
      ctx.fillRect(x - 10, top, 20, h + 16);
      ctx.fillStyle = ggbLight;
      ctx.fillRect(x - 9, top, 6, h + 16);
      ctx.fillStyle = ggbShadow;
      ctx.fillRect(x + 3, top, 6, h + 16);

      // Tower openings and crossbars.
      for (let i = 0; i < 3; i++) {
        const cutY = top + 18 + i * (h * 0.25);
        ctx.fillStyle = 'rgba(26, 16, 34, 0.66)';
        ctx.fillRect(x - 3, cutY, 6, 14);
        ctx.fillStyle = 'rgba(255, 193, 150, 0.34)';
        ctx.fillRect(x - 9, cutY + 12, 18, 1.2);
      }
      ctx.fillStyle = 'rgba(79, 24, 35, 0.84)';
      ctx.fillRect(x - 12, ggbDeckY + 9, 24, 8);

      const beacon = 0.45 + (Math.sin(frame * 0.1 + phase) + 1) * 0.23;
      ctx.fillStyle = `rgba(255, 250, 240, ${beacon})`;
      ctx.beginPath();
      ctx.arc(x, top - 2.5, 2.4, 0, Math.PI * 2);
      ctx.fill();
    };
    drawGgbTower(ggbTower1X, ggbTower1Top, 0);
    drawGgbTower(ggbTower2X, ggbTower2Top, Math.PI);

    const cableYAt = x => {
      const tCable = Math.max(0, Math.min(1, (x - ggbStartX) / (ggbEndX - ggbStartX)));
      const arch = 4 * tCable * (1 - tCable);
      return ggbDeckY - 12 - 63 * arch;
    };

    // Main suspension cable pair with one smooth consistent arc.
    const drawCable = (offset, color, width) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      for (let x = ggbStartX; x <= ggbEndX; x += 4) {
        const y = cableYAt(x) + offset;
        if (x === ggbStartX) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };
    drawCable(0, 'rgba(255, 151, 118, 0.96)', 3.2);
    drawCable(3.4, 'rgba(255, 213, 176, 0.56)', 1.7);

    // Vertical suspenders.
    ctx.strokeStyle = 'rgba(255, 191, 153, 0.66)';
    ctx.lineWidth = 1.2;
    for (let x = ggbStartX + 10; x <= ggbEndX - 8; x += 8) {
      ctx.beginPath();
      ctx.moveTo(x, cableYAt(x) + 0.8);
      ctx.lineTo(x, ggbDeckY + 2.5);
      ctx.stroke();
    }

    ctx.fillStyle = '#070414';
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 8);
    ctx.lineTo(canvas.width * 0.15, horizonY + 12);
    ctx.lineTo(canvas.width * 0.23, horizonY + 2);
    ctx.lineTo(canvas.width * 0.36, horizonY + 14);
    ctx.lineTo(canvas.width * 0.47, horizonY + 1);
    ctx.lineTo(canvas.width * 0.56, horizonY + 12);
    ctx.lineTo(canvas.width * 0.68, horizonY - 10);
    ctx.lineTo(canvas.width * 0.77, horizonY + 12);
    ctx.lineTo(canvas.width * 0.89, horizonY + 0);
    ctx.lineTo(canvas.width, horizonY + 10);
    ctx.lineTo(canvas.width, horizonY + 30);
    ctx.lineTo(0, horizonY + 30);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 175, 125, 0.2)';
    ctx.fillRect(0, horizonY + 24, canvas.width, 5);

    // Bay water with subtle distant wave lines.
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(0, bayTopY, canvas.width, roadBottom - bayTopY);
    for (let i = 0; i < 8; i++) {
      const waveW = canvas.width * (0.5 + i * 0.06);
      const wx = (canvas.width - waveW) * 0.5 + Math.sin(frame * 0.02 + i * 0.9) * 10;
      const wy = bayTopY + 5 + i * 10 + Math.sin(frame * 0.035 + i * 1.3) * 1.2;
      const waveA = 0.04 + i * 0.009;
      ctx.fillStyle = `rgba(147, 197, 253, ${waveA})`;
      ctx.fillRect(wx, wy, waveW, 1);
    }

    for (let y = road.topY; y <= roadBottom; y += 1) {
      const t = (y - road.topY) / (roadBottom - road.topY);
      const center = roadCenterAt(y);
      const hw = roadHalfWidthAt(y);
      const left = center - hw;
      const right = center + hw;

      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(0, y, Math.max(0, left), 1);
      ctx.fillRect(right, y, Math.max(0, canvas.width - right), 1);

      const roadTone = t < 0.45 ? '#6330c2' : '#7a3fe0';
      ctx.fillStyle = roadTone;
      ctx.fillRect(left, y, right - left, 1);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(left, y, 2, 1);
      ctx.fillRect(right - 2, y, 2, 1);

      if (Math.floor((y + dash) / 11) % 2 === 0) {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(left + 3, y, 3 + t * 4, 1);
        ctx.fillRect(right - (6 + t * 4), y, 3 + t * 4, 1);
      }

      if (Math.floor((y + dash) / 18) % 2 === 0) {
        const midW = 1 + t * 3;
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(center - midW / 2, y, midW, 1);
      }
    }

    trees.forEach(drawTree);

    skid.forEach(s => {
      ctx.fillStyle = `rgba(2, 6, 23, ${0.45 * s.life})`;
      ctx.fillRect(s.x - 1, s.y, 2, 9);
    });

    smoke.forEach(p => {
      ctx.fillStyle = `rgba(226, 232, 240, ${0.16 * p.life})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r + (1 - p.life) * 3, 0, Math.PI * 2);
      ctx.fill();
    });

    drawCar();

    const hudY = canvas.height - hudH;
    const speedNorm = Math.max(0, Math.min(1, (car.speed - 4.8) / 3.4));
    const mphVal = Math.max(0, Math.floor(car.speed * 22));
    const rpmVal = 0.8 + speedNorm * 6.4 + (boostActive ? 0.55 : 0);
    const rpmNorm = Math.max(0, Math.min(1, rpmVal / 7.2));

    ctx.fillStyle = '#010504';
    ctx.fillRect(0, hudY, canvas.width, hudH);
    const hudGrad = ctx.createLinearGradient(0, hudY, 0, canvas.height);
    hudGrad.addColorStop(0, 'rgba(6, 18, 14, 0.92)');
    hudGrad.addColorStop(0.55, 'rgba(2, 8, 7, 0.95)');
    hudGrad.addColorStop(1, 'rgba(1, 4, 3, 0.98)');
    ctx.fillStyle = hudGrad;
    ctx.fillRect(0, hudY, canvas.width, hudH);
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.32)';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(0, hudY, canvas.width, hudH - 1);

    // Center-only cluster: speed + tach bars.
    const clusterW = Math.min(canvas.width - 170, 920);
    const clusterH = hudH - 24;
    const clusterX = (canvas.width - clusterW) / 2;
    const clusterY = hudY + 12;

    const clusterGrad = ctx.createLinearGradient(0, clusterY, 0, clusterY + clusterH);
    clusterGrad.addColorStop(0, 'rgba(4, 17, 14, 0.88)');
    clusterGrad.addColorStop(1, 'rgba(2, 7, 6, 0.97)');
    ctx.fillStyle = clusterGrad;
    ctx.fillRect(clusterX, clusterY, clusterW, clusterH);
    ctx.strokeStyle = 'rgba(94, 234, 212, 0.36)';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(clusterX, clusterY, clusterW, clusterH);

    const speedBoxW = Math.min(278, clusterW * 0.36);
    const speedBoxH = 58;
    const speedBoxX = canvas.width / 2 - speedBoxW / 2;
    const speedBoxY = clusterY + 8;
    ctx.fillStyle = 'rgba(2, 11, 9, 0.98)';
    ctx.fillRect(speedBoxX, speedBoxY, speedBoxW, speedBoxH);
    ctx.strokeStyle = 'rgba(94, 234, 212, 0.48)';
    ctx.lineWidth = 1;
    ctx.strokeRect(speedBoxX, speedBoxY, speedBoxW, speedBoxH);
    ctx.fillStyle = '#9efad7';
    ctx.font = "700 60px 'Orbitron', monospace";
    const mphText = (mphVal / 10).toFixed(1);
    const mphTextW = ctx.measureText(mphText).width;
    ctx.fillText(mphText, speedBoxX + speedBoxW / 2 - mphTextW / 2, speedBoxY + 42);
    ctx.fillStyle = 'rgba(148, 250, 230, 0.8)';
    ctx.font = "700 16px 'Orbitron', monospace";
    ctx.fillText('MPH', speedBoxX + speedBoxW / 2 - 25, speedBoxY + 55);

    const tachX = clusterX + 68;
    const tachY = speedBoxY + speedBoxH + 8;
    const tachW = clusterW - 136;
    const tachH = clusterH - (tachY - clusterY) - 16;
    ctx.fillStyle = 'rgba(0, 8, 6, 0.96)';
    ctx.fillRect(tachX, tachY, tachW, tachH);
    ctx.strokeStyle = 'rgba(94, 234, 212, 0.34)';
    ctx.strokeRect(tachX, tachY, tachW, tachH);

    const barCount = 78;
    const activeBars = Math.max(4, Math.floor((0.2 + speedNorm * 0.8) * barCount));
    for (let i = 0; i < barCount; i++) {
      const p = i / (barCount - 1);
      const wave = 0.2 + 0.8 * Math.exp(-Math.pow((p - 0.7) / 0.32, 2));
      const h = Math.max(5, tachH * (0.16 + wave * (0.26 + rpmNorm * 0.66)));
      const bw = Math.max(3, tachW / barCount - 2.1);
      const bx = tachX + i * (tachW / barCount) + 1;
      const by = tachY + tachH - h;
      if (i <= activeBars) {
        const glow = 0.56 + 0.4 * (i / barCount);
        ctx.fillStyle = boostActive
          ? `rgba(253, 224, 71, ${glow})`
          : `rgba(153, 246, 228, ${glow})`;
      } else {
        ctx.fillStyle = 'rgba(67, 94, 89, 0.2)';
      }
      ctx.fillRect(bx, by, bw, h);
    }

    ctx.fillStyle = 'rgba(148, 250, 230, 0.76)';
    ctx.font = "700 14px 'Orbitron', monospace";
    ctx.fillText(`TACH ${rpmVal.toFixed(1)} x1000 r/min`, tachX, tachY - 6);

    // Side NOS gauge tied to boost energy.
    const nosNorm = Math.max(0, Math.min(1, boostEnergy / 100));
    const nosW = 30;
    const nosH = clusterH - 26;
    const nosX = clusterX + clusterW + 22;
    const nosY = clusterY + 13;
    ctx.fillStyle = 'rgba(2, 11, 9, 0.95)';
    ctx.fillRect(nosX, nosY, nosW, nosH);
    ctx.strokeStyle = 'rgba(94, 234, 212, 0.45)';
    ctx.lineWidth = 1;
    ctx.strokeRect(nosX, nosY, nosW, nosH);
    for (let i = 0; i <= 5; i++) {
      const ty = nosY + 3 + (nosH - 8) * (i / 5);
      ctx.fillStyle = 'rgba(148, 250, 230, 0.25)';
      ctx.fillRect(nosX + nosW - 6, ty, 4, 1);
    }
    const nosFillH = (nosH - 8) * nosNorm;
    const nosGrad = ctx.createLinearGradient(0, nosY + nosH, 0, nosY);
    nosGrad.addColorStop(0, 'rgba(6, 182, 212, 0.85)');
    nosGrad.addColorStop(0.66, 'rgba(34, 211, 238, 0.9)');
    nosGrad.addColorStop(1, boostActive ? 'rgba(253, 224, 71, 0.9)' : 'rgba(153, 246, 228, 0.95)');
    ctx.fillStyle = nosGrad;
    ctx.fillRect(nosX + 4, nosY + nosH - 4 - nosFillH, nosW - 8, nosFillH);
    ctx.fillStyle = 'rgba(148, 250, 230, 0.84)';
    ctx.font = "700 10px 'Orbitron', monospace";
    ctx.fillText('NOS', nosX - 1, nosY - 4);

    flames.forEach(f => {
      const alpha = Math.max(0, f.life);
      const stretch = 1 + Math.min(2.2, Math.hypot(f.vx, f.vy) * 0.9);
      const tailX = f.x - f.vx * (4.4 + stretch * 2.8);
      const tailY = f.y - f.vy * (5.6 + stretch * 3.2);
      const lineGrad = ctx.createLinearGradient(f.x, f.y, tailX, tailY);
      if (f.mode === 'jet') {
        if (f.hot) {
          lineGrad.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.8})`);
          lineGrad.addColorStop(0.32, `rgba(186, 230, 253, ${alpha * 0.74})`);
          lineGrad.addColorStop(0.72, `rgba(59, 130, 246, ${alpha * 0.54})`);
          lineGrad.addColorStop(1, 'rgba(37, 99, 235, 0)');
        } else {
          lineGrad.addColorStop(0, `rgba(191, 219, 254, ${alpha * 0.55})`);
          lineGrad.addColorStop(0.62, `rgba(56, 189, 248, ${alpha * 0.38})`);
          lineGrad.addColorStop(1, 'rgba(30, 64, 175, 0)');
        }
      } else if (f.hot) {
        lineGrad.addColorStop(0, `rgba(255, 250, 200, ${alpha})`);
        lineGrad.addColorStop(0.45, `rgba(253, 224, 71, ${alpha * 0.95})`);
        lineGrad.addColorStop(1, 'rgba(249, 115, 22, 0)');
      } else {
        lineGrad.addColorStop(0, `rgba(253, 186, 116, ${alpha * 0.85})`);
        lineGrad.addColorStop(1, 'rgba(249, 115, 22, 0)');
      }
      ctx.strokeStyle = lineGrad;
      ctx.lineWidth = Math.max(1.2, f.size * 0.34);
      ctx.beginPath();
      ctx.moveTo(f.x, f.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();

      const coreR = Math.max(1.4, f.size * (0.26 + f.life * 0.55));
      const glow = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, coreR * 2.6);
      if (f.mode === 'jet') {
        if (f.hot) {
          glow.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.78})`);
          glow.addColorStop(0.38, `rgba(191, 219, 254, ${alpha * 0.62})`);
          glow.addColorStop(1, 'rgba(37, 99, 235, 0)');
        } else {
          glow.addColorStop(0, `rgba(191, 219, 254, ${alpha * 0.42})`);
          glow.addColorStop(0.54, `rgba(56, 189, 248, ${alpha * 0.32})`);
          glow.addColorStop(1, 'rgba(37, 99, 235, 0)');
        }
      } else if (f.hot) {
        glow.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
        glow.addColorStop(0.32, `rgba(253, 224, 71, ${alpha * 0.92})`);
        glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
      } else {
        glow.addColorStop(0, `rgba(255, 228, 181, ${alpha * 0.82})`);
        glow.addColorStop(0.5, `rgba(251, 146, 60, ${alpha * 0.7})`);
        glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
      }
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(f.x, f.y, coreR * 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.7})`;
      ctx.beginPath();
      ctx.arc(f.x + 0.5, f.y - 0.5, Math.max(0.8, coreR * 0.52), 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = 'rgba(226, 232, 240, 0.08)';
    for (let y = 0; y < canvas.height; y += 4) ctx.fillRect(0, y, canvas.width, 1);

    if (over) {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.55)';
      ctx.fillRect(0, 0, canvas.width, canvas.height - hudH);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = "700 26px 'Orbitron', monospace";
      ctx.fillText('OFF ROAD', canvas.width / 2 - 80, canvas.height / 2 - 10);
      ctx.font = "500 13px 'Space Grotesk', sans-serif";
      ctx.fillText('Press Restart to run again', canvas.width / 2 - 70, canvas.height / 2 + 16);
    }
  }

  function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
  }

  reset();
  requestAnimationFrame(loop);
})();

// ── Game 4: Jet Squadron Command (detailed sprites) ─────────
(function initJetSquadron() {
  const canvas = document.getElementById('ufo-canvas');
  const restartBtn = document.getElementById('ufo-restart');
  const scoreEl = document.getElementById('ufo-score');
  const highEl = document.getElementById('ufo-high');
  const stateEl = document.getElementById('ufo-state');
  if (!canvas || !restartBtn || !scoreEl || !highEl || !stateEl) return;
  registerGameFocus(canvas, 'ufo');

  const ctx = canvas.getContext('2d');
  const HIGH_KEY = 'jet_squadron_high_score_v1';
  let highScore = safeReadScore(HIGH_KEY);

  const player = {
    x: canvas.width / 2,
    y: canvas.height - 34,
    w: 56,
    h: 20,
    hp: 3,
    roll: 0,
    flash: 0,
  };

  let score = 0;
  let wave = 1;
  let tick = 0;
  let gameOver = false;
  let formationX = 0;
  let formationDir = 1;
  let formationDrop = 0;
  let enemyFireTimer = 30;
  let lastShot = 0;

  let playerShots = [];
  let enemyShots = [];
  let enemies = [];
  let particles = [];
  let stars = [];
  let clouds = [];

  function resetSky() {
    stars = Array.from({ length: 80 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.8 + 0.3,
      tw: Math.random() * Math.PI * 2,
    }));
    clouds = Array.from({ length: 6 }, (_, i) => ({
      x: (i / 6) * canvas.width + Math.random() * 35,
      y: 18 + Math.random() * 72,
      w: 90 + Math.random() * 90,
      h: 10 + Math.random() * 18,
      drift: 0.25 + Math.random() * 0.3,
    }));
  }

  function spawnWave() {
    enemies = [];
    const rows = Math.min(5, 2 + Math.floor((wave + 1) / 2));
    const cols = 10;
    const spacingX = 66;
    const spacingY = 34;
    const startX = canvas.width / 2 - ((cols - 1) * spacingX) / 2;
    const hpBase = 1 + Math.floor((wave - 1) / 4);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        enemies.push({
          baseX: startX + c * spacingX,
          baseY: 44 + r * spacingY,
          x: 0,
          y: 0,
          w: 34,
          h: 16,
          hp: hpBase,
          phase: Math.random() * Math.PI * 2,
          type: (r + c) % 2 === 0 ? 'interceptor' : 'striker',
          alive: true,
        });
      }
    }

    formationX = 0;
    formationDir = 1;
    formationDrop = 0;
    enemyFireTimer = Math.max(20, 42 - wave * 2);
  }

  function reset() {
    score = 0;
    wave = 1;
    tick = 0;
    gameOver = false;
    player.x = canvas.width / 2;
    player.y = canvas.height - 34;
    player.hp = 3;
    player.roll = 0;
    player.flash = 0;
    playerShots = [];
    enemyShots = [];
    particles = [];
    resetSky();
    spawnWave();
    scoreEl.textContent = 'Score: 0';
    highEl.textContent = `High Score: ${highScore}`;
    stateEl.textContent = 'Status: Running · Wave 1 · HP 3';
  }

  function spawnExplosion(x, y, color) {
    for (let i = 0; i < 20; i++) {
      particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 3.8,
        vy: (Math.random() - 0.5) * 3.8,
        life: 1,
        decay: 0.028 + Math.random() * 0.03,
        color,
      });
    }
  }

  function hitAABB(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  function pickEnemyShooter() {
    const alive = enemies.filter(e => e.alive);
    if (!alive.length) return null;

    const front = [];
    for (const e of alive) {
      const sameColumn = alive.filter(o => Math.abs(o.baseX - e.baseX) < 2);
      let isFront = true;
      for (const o of sameColumn) {
        if (o.baseY > e.baseY && o.alive) {
          isFront = false;
          break;
        }
      }
      if (isFront) front.push(e);
    }
    if (!front.length) return alive[Math.floor(Math.random() * alive.length)];
    return front[Math.floor(Math.random() * front.length)];
  }

  function updateEnemyPositions() {
    enemies.forEach(e => {
      if (!e.alive) return;
      const wobbleX = Math.sin(tick * 0.035 + e.phase) * 2.2;
      const wobbleY = Math.cos(tick * 0.026 + e.phase) * 1.8;
      e.x = e.baseX + formationX + wobbleX;
      e.y = e.baseY + formationDrop + wobbleY;
    });
  }

  function update(now) {
    if (!isGameFocused('ufo')) return;
    tick += 1;

    if (gameOver) {
      player.flash = Math.max(0, player.flash - 1);
      return;
    }

    const moveLeft = GLOBAL_KEYS.has('arrowleft') || GLOBAL_KEYS.has('a');
    const moveRight = GLOBAL_KEYS.has('arrowright') || GLOBAL_KEYS.has('d');
    const move = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
    player.x += move * 5.4;
    player.x = Math.max(40, Math.min(canvas.width - 40, player.x));
    player.roll += (move * 0.16 - player.roll) * 0.22;
    player.flash = Math.max(0, player.flash - 1);

    const shooting = GLOBAL_KEYS.has(' ') || GLOBAL_KEYS.has('space');
    if (shooting && now - lastShot > 130) {
      playerShots.push({
        x: player.x - 2,
        y: player.y - 18,
        w: 4,
        h: 16,
        vy: -9.4,
      });
      playerShots.push({
        x: player.x - 16,
        y: player.y - 9,
        w: 3,
        h: 12,
        vy: -8.3,
      });
      playerShots.push({
        x: player.x + 13,
        y: player.y - 9,
        w: 3,
        h: 12,
        vy: -8.3,
      });
      lastShot = now;
    }

    playerShots.forEach(s => {
      s.y += s.vy;
    });
    playerShots = playerShots.filter(s => s.y + s.h > -24);

    formationX += formationDir * (0.72 + Math.min(0.9, wave * 0.03));
    updateEnemyPositions();

    let minX = Number.POSITIVE_INFINITY;
    let maxX = Number.NEGATIVE_INFINITY;
    enemies.forEach(e => {
      if (!e.alive) return;
      minX = Math.min(minX, e.x - e.w / 2);
      maxX = Math.max(maxX, e.x + e.w / 2);
    });
    if (minX <= 20 || maxX >= canvas.width - 20) {
      formationDir *= -1;
      formationDrop += 9;
      updateEnemyPositions();
    }

    enemyFireTimer -= 1;
    if (enemyFireTimer <= 0) {
      const shooter = pickEnemyShooter();
      if (shooter) {
        const spread = shooter.type === 'interceptor' ? 0.35 : 0.12;
        enemyShots.push({
          x: shooter.x - 2,
          y: shooter.y + 10,
          w: 4,
          h: 12,
          vx: (Math.random() - 0.5) * spread,
          vy: 4.1 + wave * 0.16,
          type: shooter.type === 'interceptor' ? 'plasma' : 'missile',
        });
      }
      enemyFireTimer = Math.max(10, 40 - wave) + Math.floor(Math.random() * 24);
    }

    enemyShots.forEach(s => {
      s.x += s.vx;
      s.y += s.vy;
      if (s.type === 'missile') s.vx *= 0.995;
    });
    enemyShots = enemyShots.filter(s => s.y < canvas.height + 24);

    for (let si = playerShots.length - 1; si >= 0; si--) {
      const shot = playerShots[si];
      let removeShot = false;
      for (const enemy of enemies) {
        if (!enemy.alive) continue;
        const box = {
          x: enemy.x - enemy.w / 2,
          y: enemy.y - enemy.h / 2,
          w: enemy.w,
          h: enemy.h,
        };
        if (hitAABB(shot, box)) {
          enemy.hp -= 1;
          removeShot = true;
          if (enemy.hp <= 0) {
            enemy.alive = false;
            score += 15;
            spawnExplosion(enemy.x, enemy.y, enemy.type === 'interceptor' ? 'cyan' : 'orange');
          } else {
            spawnExplosion(shot.x, shot.y, 'white');
          }
          break;
        }
      }
      if (removeShot) playerShots.splice(si, 1);
    }

    const playerBox = {
      x: player.x - player.w / 2 + 6,
      y: player.y - player.h / 2 + 3,
      w: player.w - 12,
      h: player.h - 6,
    };

    for (let si = enemyShots.length - 1; si >= 0; si--) {
      const shot = enemyShots[si];
      if (hitAABB(shot, playerBox)) {
        enemyShots.splice(si, 1);
        player.hp -= 1;
        player.flash = 14;
        spawnExplosion(player.x, player.y, 'red');
        if (player.hp <= 0) {
          gameOver = true;
          stateEl.textContent = 'Status: Game Over';
        }
      }
    }

    const alive = enemies.filter(e => e.alive);
    if (alive.some(e => e.y + e.h / 2 >= player.y - 14)) {
      gameOver = true;
      stateEl.textContent = 'Status: Game Over';
    }

    if (!alive.length && !gameOver) {
      wave += 1;
      score += 100;
      spawnWave();
    }

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.98;
      p.vy *= 0.98;
      p.life -= p.decay;
    });
    particles = particles.filter(p => p.life > 0.03);

    scoreEl.textContent = `Score: ${score}`;
    if (score > highScore) {
      highScore = score;
      highEl.textContent = `High Score: ${highScore}`;
      safeWriteScore(HIGH_KEY, highScore);
    }

    if (!gameOver) {
      stateEl.textContent = `Status: Running · Wave ${wave} · HP ${player.hp}`;
    }
  }

  function drawPlayerJet() {
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.roll * 0.18);
    if (player.flash > 0 && player.flash % 4 < 2) ctx.globalAlpha = 0.6;

    const body = ctx.createLinearGradient(0, -18, 0, 18);
    body.addColorStop(0, '#cbd5e1');
    body.addColorStop(0.45, '#94a3b8');
    body.addColorStop(1, '#475569');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(12, -2);
    ctx.lineTo(10, 15);
    ctx.lineTo(-10, 15);
    ctx.lineTo(-12, -2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(6, -2);
    ctx.lineTo(0, 4);
    ctx.lineTo(-6, -2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(-8, -1);
    ctx.lineTo(0, -8);
    ctx.lineTo(8, -1);
    ctx.lineTo(0, 2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(-28, 8);
    ctx.lineTo(-9, 2);
    ctx.lineTo(-6, 11);
    ctx.lineTo(-20, 15);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(28, 8);
    ctx.lineTo(9, 2);
    ctx.lineTo(6, 11);
    ctx.lineTo(20, 15);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-14, 13, 8, 4);
    ctx.fillRect(6, 13, 8, 4);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(-13, 17, 6, 5 + Math.sin(tick * 0.5) * 1.5);
    ctx.fillRect(7, 17, 6, 5 + Math.cos(tick * 0.53) * 1.5);
    ctx.restore();
  }

  function drawEnemyJet(e) {
    ctx.save();
    ctx.translate(e.x, e.y);
    const scale = e.type === 'interceptor' ? 1 : 1.08;
    ctx.scale(scale, scale);

    const body = ctx.createLinearGradient(0, -12, 0, 12);
    body.addColorStop(0, e.type === 'interceptor' ? '#67e8f9' : '#fdba74');
    body.addColorStop(1, e.type === 'interceptor' ? '#0ea5e9' : '#f97316');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.lineTo(8, 2);
    ctx.lineTo(9, -10);
    ctx.lineTo(-9, -10);
    ctx.lineTo(-8, 2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-5, -8, 10, 5);
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(-18, -2);
    ctx.lineTo(-8, -1);
    ctx.lineTo(-7, 4);
    ctx.lineTo(-15, 6);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(18, -2);
    ctx.lineTo(8, -1);
    ctx.lineTo(7, 4);
    ctx.lineTo(15, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bg.addColorStop(0, '#030712');
    bg.addColorStop(0.5, '#0b1f3b');
    bg.addColorStop(1, '#020617');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    stars.forEach(s => {
      s.x -= 0.35 + wave * 0.02;
      if (s.x < -2) s.x = canvas.width + 2;
      const alpha = 0.28 + (Math.sin(tick * 0.05 + s.tw) + 1) * 0.2;
      ctx.fillStyle = `rgba(186, 230, 253, ${alpha})`;
      ctx.fillRect(s.x, s.y, s.r, s.r);
    });

    clouds.forEach(c => {
      c.x -= c.drift;
      if (c.x + c.w < -8) c.x = canvas.width + 16;
      ctx.fillStyle = 'rgba(148, 163, 184, 0.08)';
      ctx.fillRect(c.x, c.y, c.w, c.h);
      ctx.fillRect(c.x + c.w * 0.15, c.y - 6, c.w * 0.4, c.h * 0.7);
    });

    enemies.forEach(e => {
      if (!e.alive) return;
      drawEnemyJet(e);
    });

    playerShots.forEach(s => {
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(s.x, s.y, s.w, s.h);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(s.x + 1, s.y + 2, Math.max(1, s.w - 2), Math.max(1, s.h - 5));
    });

    enemyShots.forEach(s => {
      if (s.type === 'missile') {
        ctx.fillStyle = '#f97316';
        ctx.fillRect(s.x, s.y, s.w, s.h);
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(s.x + 1, s.y + s.h - 4, Math.max(1, s.w - 2), 3);
      } else {
        ctx.fillStyle = '#67e8f9';
        ctx.fillRect(s.x, s.y, s.w, s.h);
      }
    });

    particles.forEach(p => {
      let color = 'rgba(226, 232, 240, ';
      if (p.color === 'red') color = 'rgba(248, 113, 113, ';
      else if (p.color === 'cyan') color = 'rgba(103, 232, 249, ';
      else if (p.color === 'orange') color = 'rgba(251, 146, 60, ';
      else if (p.color === 'white') color = 'rgba(241, 245, 249, ';
      ctx.fillStyle = `${color}${Math.max(0, p.life)})`;
      ctx.fillRect(p.x, p.y, 2.6, 2.6);
    });

    drawPlayerJet();

    if (gameOver) {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = "700 34px 'Orbitron', monospace";
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 10);
      ctx.font = "500 13px 'Space Grotesk', sans-serif";
      ctx.fillText('Press Restart to launch again', canvas.width / 2, canvas.height / 2 + 18);
    }
  }

  restartBtn.addEventListener('click', reset);

  function loop(now) {
    update(now);
    draw();
    requestAnimationFrame(loop);
  }

  highEl.textContent = `High Score: ${highScore}`;
  reset();
  requestAnimationFrame(loop);
})();

// ── Chat ─────────────────────────────────────────────────────
const API_URL = 'http://localhost:8000/chat';
const LOCAL_CHAT_ONLY = true; // Browser-local chat mode (no backend required)

const messagesEl = document.getElementById('messages');
const inputEl = document.getElementById('chat-input');
const sendBtn = document.getElementById('send-btn');
const chatModeHintEl = document.getElementById('chat-mode-hint');
const chatStatusLabelEl = document.getElementById('chat-status-label');

let isSending = false;

const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'he', 'her', 'his',
  'i', 'if', 'in', 'into', 'is', 'it', 'its', 'me', 'my', 'of', 'on', 'or', 'our',
  'she', 'so', 'that', 'the', 'their', 'them', 'they', 'this', 'to', 'up', 'we',
  'what', 'who', 'with', 'you', 'your', 'yo', 'abt', 'about', 'tell',
]);

function normalizeTokens(text, keepStopwords = false) {
  return (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .filter(t => keepStopwords || !STOPWORDS.has(t));
}

function firstSnippet(text, maxLen = 150) {
  const t = (text || '').replace(/\s+/g, ' ').trim();
  if (!t) return '';
  const stop = t.search(/[.!?]/);
  const base = stop > 25 ? t.slice(0, stop + 1) : t;
  if (base.length <= maxLen) return base;
  return `${base.slice(0, maxLen - 3).trim()}...`;
}

function buildLocalKnowledgeBase() {
  const selectors = [
    '#page-home .glass-card',
    '#page-experience .glass-card',
    '#page-projects .project-card',
    '#page-contact .glass-card',
  ];
  const cards = Array.from(document.querySelectorAll(selectors.join(', ')));
  return cards.map((card, idx) => {
    const title = card.querySelector('.card-title')?.textContent?.trim() || `Item ${idx + 1}`;
    const subtitle = card.querySelector('.card-subtitle')?.textContent?.trim() || '';
    const body = card.querySelector('.card-body')?.textContent?.replace(/\s+/g, ' ').trim() || '';
    const bullets = Array.from(card.querySelectorAll('.card-body li'))
      .map(li => li.textContent?.replace(/\s+/g, ' ').trim() || '')
      .filter(Boolean);
    const tags = Array.from(card.querySelectorAll('.skill-tag'))
      .map(x => x.textContent?.trim() || '')
      .filter(Boolean)
      .join(' ');
    const blob = `${title} ${subtitle} ${body} ${tags}`.trim();
    const page = card.closest('.page')?.id || '';
    const category = card.dataset.category || '';
    const search = card.dataset.search || '';
    const listText = bullets.join(' ');
    return {
      title,
      subtitle,
      body,
      bullets,
      page,
      category,
      search,
      blob: `${blob} ${search} ${listText}`.trim(),
      tokens: normalizeTokens(`${blob} ${search} ${listText}`),
    };
  }).filter(x => x.blob.length > 0);
}

const LOCAL_KB = buildLocalKnowledgeBase();
const LOCAL_KB_RAW = LOCAL_KB.map(x => ({ ...x, rawTokens: normalizeTokens(x.blob, true) }));
const EXPERIENCE_KB = LOCAL_KB_RAW.filter(x => x.page === 'page-experience');
const PROJECT_KB = LOCAL_KB_RAW.filter(x => x.page === 'page-projects');
const CONTACT_KB = LOCAL_KB_RAW.filter(x => x.page === 'page-contact');

function buildLocalProfile() {
  const aboutMe = document.querySelector('#page-home .glass-card .card-body')?.textContent?.replace(/\s+/g, ' ').trim() || '';
  const focus = document.querySelectorAll('#page-home .glass-card .card-body')[1]?.textContent?.replace(/\s+/g, ' ').trim() || '';
  const skills = Array.from(document.querySelectorAll('#page-home .skill-tag'))
    .map(x => x.textContent?.trim())
    .filter(Boolean);
  const topExperience = Array.from(document.querySelectorAll('#page-experience .card-title'))
    .slice(0, 3)
    .map(x => x.textContent?.trim())
    .filter(Boolean);
  return { aboutMe, focus, skills, topExperience };
}

const LOCAL_PROFILE = buildLocalProfile();

function scoreLocalMatch(questionTokens, item) {
  if (!questionTokens.length || !item.tokens.length) return 0;
  const tokenSet = new Set(item.tokens);
  let overlap = 0;
  let missing = 0;
  for (const t of questionTokens) {
    if (tokenSet.has(t)) overlap += 1;
    else missing += 1;
  }
  const overlapRatio = overlap / Math.max(1, questionTokens.length);
  const overlapScore = overlap * 1.55 + overlapRatio * 2.1;
  const titleBoost = questionTokens.some(t => item.title.toLowerCase().includes(t)) ? 1.5 : 0;
  const subtitleBoost = questionTokens.some(t => item.subtitle.toLowerCase().includes(t)) ? 0.8 : 0;
  const bodyBoost = questionTokens.some(t => (item.body || '').toLowerCase().includes(t)) ? 0.55 : 0;
  const penalty = missing * 0.05;
  return overlapScore + titleBoost + subtitleBoost + bodyBoost - penalty;
}

function hasAnyToken(tokens, candidates) {
  for (const c of candidates) {
    if (tokens.includes(c)) return true;
  }
  return false;
}

function makeProfileSummary() {
  const about = firstSnippet(LOCAL_PROFILE.aboutMe, 220);
  const focus = firstSnippet(LOCAL_PROFILE.focus, 190);
  const skills = LOCAL_PROFILE.skills.slice(0, 6).join(', ');
  return `${about} ${focus}${skills ? ` Core tools: ${skills}.` : ''}`.trim();
}

function dedupeLines(lines) {
  const seen = new Set();
  const out = [];
  lines.forEach(line => {
    const k = line.toLowerCase().trim();
    if (!k || seen.has(k)) return;
    seen.add(k);
    out.push(line.trim());
  });
  return out;
}

function compactBullets(item, limit = 2) {
  const lines = [];
  if (item.bullets && item.bullets.length) lines.push(...item.bullets);
  if (!lines.length && item.body) {
    item.body
      .split(/[.!?]\s+/)
      .map(x => x.trim())
      .filter(Boolean)
      .forEach(x => lines.push(x.endsWith('.') ? x : `${x}.`));
  }
  return dedupeLines(lines).slice(0, limit);
}

function listProjectNames(max = 8) {
  return PROJECT_KB
    .map(x => x.title)
    .filter(Boolean)
    .slice(0, max);
}

function experienceByKeyword(qRaw) {
  const aliasGroups = [
    { keys: ['tesla'], label: 'Tesla' },
    { keys: ['berkeley', 'eecs', 'research', 'salahuddin'], label: 'Berkeley Research' },
    { keys: ['autodesk'], label: 'Autodesk' },
    { keys: ['socialtrait'], label: 'Socialtrait.ai' },
    { keys: ['microsoft', 'loop'], label: 'Microsoft' },
  ];

  const matched = aliasGroups.find(group => group.keys.some(key => qRaw.includes(key)));
  if (!matched) return null;

  const rows = EXPERIENCE_KB
    .filter(item => `${item.title} ${item.subtitle} ${item.body}`.toLowerCase().includes(matched.keys[0]) ||
      matched.keys.some(k => `${item.title} ${item.subtitle} ${item.body}`.toLowerCase().includes(k)))
    .slice(0, 2);

  if (!rows.length) return null;
  const top = rows[0];
  const topSummary = compactBullets(top, 1)[0] || firstSnippet(top.body || top.blob, 130);
  const secondary = rows[1] ? rows[1].title : '';
  return `${matched.label}: ${topSummary}${secondary ? ` Also includes work in ${secondary}.` : ''}`;
}

function projectsByIntent(qRaw, qTokens) {
  const intents = [];
  if (qRaw.includes('game') || qRaw.includes('racer') || qRaw.includes('arcade')) intents.push('games');
  if (qRaw.includes('ai') || qRaw.includes('ml') || qRaw.includes('model') || qRaw.includes('neural')) intents.push('ai');
  if (qRaw.includes('system') || qRaw.includes('backend') || qRaw.includes('infra')) intents.push('systems');
  if (qRaw.includes('product') || qRaw.includes('pm')) intents.push('product');

  let filtered = PROJECT_KB.slice();
  if (intents.length) {
    filtered = filtered.filter(item => intents.some(intent => (item.category || '').includes(intent)));
  }

  const ranked = filtered
    .map(item => ({ item, score: scoreLocalMatch(qTokens, item) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map(x => x.item);

  if (!ranked.length) return null;
  const names = ranked.slice(0, 3).map(item => item.title);
  const area = intents.length ? intents.join(', ') : 'AI, systems, product, and games';
  return `Project focus: ${area}. Example projects: ${names.join(', ')}.`;
}

function localChatAnswer(question) {
  const q = (question || '').trim();
  if (!q) return 'Ask about experience, projects, skills, contact, or Tesla work.';

  const qRaw = q.toLowerCase();
  const qTokens = normalizeTokens(q);
  const qAll = normalizeTokens(q, true);

  if (hasAnyToken(qAll, ['hi', 'hello', 'hey', 'yo', 'sup'])) {
    return "Hey - I can answer about Shafial's Tesla work, Berkeley research, projects, and technical skills.";
  }

  if (qRaw.includes('api') || qRaw.includes('charged') || qRaw.includes('billing') || qRaw.includes('cost')) {
    if (LOCAL_CHAT_ONLY) {
      return 'No API charges in the current browser-local mode. It does not call paid external model APIs.';
    }
    return 'If backend mode is enabled, costs depend on the backend you connect to.';
  }

  if (qRaw.includes('tell me abt shafial') || qRaw.includes('tell me about shafial') || qRaw.includes('who is shafial') || qRaw.includes('about shafial')) {
    return makeProfileSummary();
  }

  if (qRaw.includes('resume summary') || qRaw.includes('summary of resume') || (qRaw.includes('resume') && qRaw.includes('summary'))) {
    const exp = EXPERIENCE_KB.filter(x => x.title && !x.title.toLowerCase().includes('snapshot')).slice(0, 3);
    const proj = listProjectNames(4);
    const expNames = exp.map(item => item.title).filter(Boolean);
    return `${makeProfileSummary()} Key experience includes ${expNames.join(', ')}. Notable projects include ${proj.join(', ')}.`;
  }

  if (qRaw.includes('experience') || qRaw.includes('work') || qRaw.includes('job') || qRaw.includes('intern')) {
    const companyAnswer = experienceByKeyword(qRaw);
    if (companyAnswer) return companyAnswer;

    const rows = EXPERIENCE_KB
      .filter(x => x.title && !x.title.toLowerCase().includes('snapshot'))
      .slice(0, 4);
    const names = rows.map(item => item.title).filter(Boolean);
    return `He has experience across enterprise product, ML research, and technical strategy, including ${names.join(', ')}.`;
  }

  if (qRaw.includes('project') || qRaw.includes('build')) {
    if (qRaw.includes('all project') || qRaw.includes('list project') || qRaw.includes('show project')) {
      const names = listProjectNames(12);
      return `There are ${PROJECT_KB.length} projects total. Representative projects: ${names.join(', ')}.`;
    }
    const byIntent = projectsByIntent(qRaw, qTokens);
    if (byIntent) return byIntent;
  }

  if (qRaw.includes('skill') || qRaw.includes('stack') || qRaw.includes('tool') || qRaw.includes('language')) {
    const skills = LOCAL_PROFILE.skills;
    if (!skills.length) return 'Skills are not available in the local profile right now.';
    return `Core stack: ${skills.slice(0, 8).join(', ')}. Focus areas include product systems, AI/ML workflows, and enterprise automation.`;
  }

  if (qRaw.includes('what does he like') || qRaw.includes('interests') || qRaw.includes('what is he into') || qRaw.includes('likes')) {
    const skills = LOCAL_PROFILE.skills.slice(0, 8);
    const themes = [];
    if (skills.some(s => /python|sql|c#|javascript|java/i.test(s))) themes.push('shipping software systems');
    if (skills.some(s => /pytorch|tensorflow|langchain|cuda/i.test(s))) themes.push('AI/ML engineering');
    if (LOCAL_PROFILE.topExperience.some(x => /Tesla/i.test(x))) themes.push('enterprise operations at Tesla');
    if (LOCAL_PROFILE.topExperience.some(x => /Research|Berkeley|EECS/i.test(x))) themes.push('applied research');
    if (!themes.length) themes.push('AI, product strategy, and systems engineering');
    return `He mainly likes ${themes.join(', ')}.`;
  }

  if (qRaw.includes('contact') || qRaw.includes('email') || qRaw.includes('linkedin') || qRaw.includes('github') || qRaw.includes('reach')) {
    const contactHint = CONTACT_KB.length ? 'Contact links are also in the Contact section.' : '';
    return `You can reach him at shafialzaman@berkeley.edu, linkedin.com/in/shafialzaman, and github.com/shafialzaman. ${contactHint}`.trim();
  }

  const ranked = LOCAL_KB_RAW
    .map(item => ({ item, score: scoreLocalMatch(qTokens, item) }))
    .filter(x => x.score > 0.65)
    .sort((a, b) => b.score - a.score);

  if (!ranked.length) {
    return 'Try asking: "summarize Tesla experience", "top AI projects", "list all projects", "contact info", "summarize Berkeley research", "what skills does he use", or "what games are on the site".';
  }

  const top = ranked.slice(0, 2).map(({ item }) => item.title).filter(Boolean);
  if (!top.length) return 'I can summarize experience, projects, skills, or contact details.';
  return `Most relevant areas are ${top.join(' and ')}. Ask me to go deeper on either one.`;
}

if (LOCAL_CHAT_ONLY) {
  if (chatModeHintEl) chatModeHintEl.textContent = 'Shazam local mode · No external API charges';
  if (chatStatusLabelEl) chatStatusLabelEl.textContent = 'Shazam Local Mode';
}

function appendMessage({ role, content, isTyping = false }) {
  const wrapper = document.createElement('div');
  wrapper.className = `message${role === 'user' ? ' user' : ''}`;

  const avatar = document.createElement('div');
  avatar.className = `msg-avatar ${role === 'user' ? 'user-av' : 'ai'}`;
  avatar.textContent = role === 'user' ? 'You' : 'SHZ';

  const bubble = document.createElement('div');
  bubble.className = `msg-bubble ${role === 'user' ? 'user-b' : 'ai'}`;

  if (isTyping) {
    bubble.innerHTML = `
      <div class="typing-dots">
        <span></span><span></span><span></span>
      </div>`;
  } else {
    bubble.textContent = content;
  }

  wrapper.appendChild(avatar);
  wrapper.appendChild(bubble);
  messagesEl.appendChild(wrapper);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return wrapper;
}

function setLoading(loading) {
  isSending = loading;
  sendBtn.disabled = loading;
  sendBtn.style.opacity = loading ? '0.55' : '1';
}

async function sendMessage(text) {
  if (isSending) return;
  text = (text || inputEl.value).trim();
  if (!text) return;

  appendMessage({ role: 'user', content: text });
  inputEl.value = '';

  setLoading(true);
  const typingEl = appendMessage({ role: 'assistant', content: '', isTyping: true });

  try {
    if (LOCAL_CHAT_ONLY) {
      typingEl.remove();
      appendMessage({ role: 'assistant', content: localChatAnswer(text) });
      return;
    }

    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: text }),
    });

    typingEl.remove();

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      appendMessage({
        role: 'assistant',
        content: err.detail || `Backend error (${res.status}). Is FastAPI running on :8000?`,
      });
      return;
    }

    const data = await res.json();
    appendMessage({ role: 'assistant', content: data.answer || 'Empty response from model.' });
  } catch {
    typingEl.remove();
    appendMessage({ role: 'assistant', content: localChatAnswer(text) });
  } finally {
    setLoading(false);
  }
}

sendBtn.addEventListener('click', () => sendMessage());

inputEl.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

document.querySelectorAll('.chip').forEach(chip => {
  if (!chip.dataset.prompt) return;
  chip.addEventListener('click', () => {
    const prompt = chip.dataset.prompt;
    if (prompt) sendMessage(prompt);
  });
});
