// Retro Ball page: bonk a boss to see it dizzy, and a tiny level that uses the game's real rules (enough treasures open the gate, all of them give a star).
(() => {
  document.querySelectorAll(".boss").forEach(b => { let t; b.addEventListener("click", () => { b.classList.add("dizzy"); window.hop(b.querySelector(".f2"), 34, 520); clearTimeout(t); t = setTimeout(() => b.classList.remove("dizzy"), 1900); }); });

  const cv = document.getElementById("field"), g = cv.getContext("2d"), say = document.getElementById("say"), U = 48;      // U = one block
  const pic = s => { const i = new Image(); i.src = s; i.onload = () => on || draw(); return i; }, ballPic = pic("../img/cast/ball.webp"), lootPic = [0, 1, 2, 3].map(i => pic(`../img/retro/treasure${i}.webp`));
  // # brick, . air, 0-3 treasure, ^ spikes, G gate
  const MAP = ["................................", "................................", "................................", ".........1..............2.......", "........###............###......", "....0............^........3...G.", "#########...####################", "#########...####################"], MW = MAP[0].length, MH = MAP.length, NEED = 3;
  const solid = (x, y) => x < 0 || x >= MW ? true : y < 0 || y >= MH ? false : MAP[y][x] === "#";
  let p, loot, over, on = false, last = 0, cam = 0, w = 960, h = 400, s = 1; const key = { l: 0, r: 0, j: 0 }; let jumpAt = -9, groundAt = -9, T = 0;
  function reset() { p = { x: 1.6, y: 5.5, vx: 0, vy: 0, a: 0, r: .42 }; over = 0; loot = []; MAP.forEach((r, y) => [...r].forEach((c, x) => { if (c >= "0" && c <= "3") loot.push({ k: +c, x: x + .5, y: y + .45, t: 0 }); })); }
  const got = () => loot.filter(l => l.t).length;
  function die() { p.x = p.safe || 1.6; p.y = 3; p.vx = p.vy = 0; say.textContent = "Ouch. Try again."; }
  function step(dt) {
    T += dt; const want = (key.r - key.l) * 6.2; p.vx += (want - p.vx) * Math.min(1, dt * (want ? 6 : 3.2)); p.vy += 30 * dt;
    if (T - jumpAt < .12 && T - groundAt < .1) { p.vy = -12.6; jumpAt = groundAt = -9; } if (!key.j && p.vy < -5) p.vy += 40 * dt;      // short press, short jump
    const r = p.r; p.x += p.vx * dt; const row = [Math.floor(p.y - r * .7), Math.floor(p.y + r * .7)];
    for (const y of row) { if (p.vx > 0 && solid(Math.floor(p.x + r), y)) { p.x = Math.floor(p.x + r) - r - .001; p.vx = 0; } if (p.vx < 0 && solid(Math.floor(p.x - r), y)) { p.x = Math.floor(p.x - r) + 1 + r + .001; p.vx = 0; } }
    p.y += p.vy * dt; const col = [Math.floor(p.x - r * .6), Math.floor(p.x + r * .6)];
    for (const x of col) { if (p.vy >= 0 && solid(x, Math.floor(p.y + r))) { p.y = Math.floor(p.y + r) - r; if (p.vy > 9) p.vy *= -.16; else p.vy = 0; groundAt = T; } if (p.vy < 0 && solid(x, Math.floor(p.y - r))) { p.y = Math.floor(p.y - r) + 1 + r; p.vy = 0; } }
    p.a += p.vx / r * dt; if (T - groundAt < .05 && MAP[5][Math.floor(p.x)] !== "^" && solid(Math.floor(p.x - 1), 6) && solid(Math.floor(p.x + 1), 6)) p.safe = p.x < 9 ? 1.6 : p.x < 17 ? 13 : 19;
    if (p.y > MH + 1) die(); if (MAP[5][Math.floor(p.x)] === "^" && p.y > 5.2 && Math.abs(p.x % 1 - .5) < .42) die();
    for (const l of loot) if (!l.t && Math.hypot(l.x - p.x, l.y - p.y) < .8) { l.t = T; const n = got(); say.textContent = n === 4 ? "All four. That is an extra life and a star." : n >= NEED ? "The gate is open. There is still one treasure left." : `${n} of 4 treasures.`; }
    if (!over && p.x > 30.1) { if (got() >= NEED) { over = T; say.textContent = got() === 4 ? "Level complete, with a star." : "Level complete. One treasure is still out there."; } else { p.x = 30.1; p.vx = Math.min(0, p.vx); say.textContent = `The gate needs ${NEED} treasures. You have ${got()}.`; } }
    if (over && T - over > 2.6) { reset(); say.textContent = "Collect the treasures, then roll through the gate."; }
  }
  function size() { const d = Math.min(2, devicePixelRatio || 1); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * d; cv.height = h * d; s = h / (MH * U) * d; draw(); }
  function draw() {
    if (!p) return; const view = cv.width / s / U; cam = Math.max(0, Math.min(MW - view, p.x - view * .42)); g.setTransform(s, 0, 0, s, 0, 0);
    const sky = g.createLinearGradient(0, 0, 0, MH * U); sky.addColorStop(0, "#3fb4d8"); sky.addColorStop(1, "#d5f1e6"); g.fillStyle = sky; g.fillRect(0, 0, view * U, MH * U); g.translate(-cam * U, 0);
    g.fillStyle = "#1b93b8"; g.fillRect(0, 4.7 * U, MW * U, 1.3 * U); g.fillStyle = "#ffeec2"; g.fillRect(0, 5.35 * U, MW * U, .7 * U); g.fillStyle = "#1278a0"; g.fillRect(0, 6 * U, MW * U, 2 * U);
    MAP.forEach((row, y) => [...row].forEach((c, x) => {
      if (c === "#") { const top = !solid(x, y - 1); g.fillStyle = "#d99b3b"; g.fillRect(x * U, y * U, U + .5, U + .5); g.fillStyle = "#9a6319"; g.fillRect(x * U, (y + 1) * U - 3, U, 3); g.fillRect(x * U + (y % 2 ? U / 2 : 0), y * U, 3, U); if (top) { g.fillStyle = "#ffe2a0"; g.fillRect(x * U, y * U, U + .5, 10); } }
      if (c === "^") { g.fillStyle = "#47130a"; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo((x + i / 3) * U, 6 * U); g.lineTo((x + i / 3 + 1 / 6) * U, 5.45 * U); g.lineTo((x + (i + 1) / 3) * U, 6 * U); g.fill(); } }
      if (c === "G") { const open = got() >= NEED, lift = open ? .95 : 0; g.fillStyle = "#8c1a14"; g.fillRect(x * U - 4, 3.6 * U, 11, 2.4 * U); g.fillRect((x + 1) * U - 7, 3.6 * U, 11, 2.4 * U); g.fillRect(x * U - 10, 3.4 * U, U + 20, 14); g.fillStyle = open ? "#57b72c" : "#e8412f"; g.fillRect(x * U + 7, (3.7) * U, U - 14, 2.3 * U * (1 - lift)); }
    }));
    for (const l of loot) { const i = lootPic[l.k], k = l.t ? (T - l.t) / .35 : 0; if (k >= 1 || !i.naturalWidth) continue; const H = U * .95 * (1 + k * .7), L = H * i.naturalWidth / i.naturalHeight; g.globalAlpha = 1 - k; g.drawImage(i, l.x * U - L / 2, (l.y - k) * U - H / 2 + (window.quiet() ? 0 : Math.sin(T * 3 + l.k) * 3), L, H); g.globalAlpha = 1; }
    g.fillStyle = "rgba(71,19,10,.25)"; if (T - groundAt < .1) { g.beginPath(); g.ellipse(p.x * U, (p.y + p.r) * U, p.r * U * .8, 4, 0, 0, 7); g.fill(); }
    const f = ((Math.round(p.a / (2 * Math.PI) * 24) % 24) + 24) % 24, R = p.r * U * 1.1, q = ballPic.naturalHeight; if (q) g.drawImage(ballPic, f * q, 0, q, q, p.x * U - R, p.y * U - R, 2 * R, 2 * R);
  }
  function frame(t) { if (!on) return; let dt = Math.min(.05, (t - last) / 1000 || 0); last = t; for (; dt > 0; dt -= 1 / 120) step(Math.min(dt, 1 / 120)); draw(); requestAnimationFrame(frame); }
  const press = (k, v) => { if (v && k === "j" && !key.j) jumpAt = T; key[k] = v; document.querySelector(`.keys [data-k=${k}]`).classList.toggle("on", !!v); };
  document.querySelectorAll(".keys button").forEach(b => { const k = b.dataset.k; b.addEventListener("pointerdown", e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} press(k, 1); }); for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(n, () => press(k, 0)); b.addEventListener("contextmenu", e => e.preventDefault()); b.addEventListener("click", e => { if (e.detail === 0) { press(k, 1); setTimeout(() => press(k, 0), k === "j" ? 180 : 320); } }); });
  const K = { ArrowLeft: "l", a: "l", ArrowRight: "r", d: "r", ArrowUp: "j", w: "j", " ": "j" };
  cv.addEventListener("keydown", e => { const k = K[e.key]; if (k) { e.preventDefault(); if (!e.repeat) press(k, 1); } }); cv.addEventListener("keyup", e => { const k = K[e.key]; if (k) press(k, 0); }); cv.addEventListener("blur", () => "lrj".split("").forEach(k => press(k, 0)));
  cv.addEventListener("pointerdown", () => cv.focus({ preventScroll: true }));
  reset(); new ResizeObserver(size).observe(cv); new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = 0; requestAnimationFrame(frame); } }).observe(cv);
  window.__field = { get p() { return p; }, get got() { return got(); }, press };
})();
