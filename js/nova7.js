// The nine giants of Nova-7: eyes follow the ball (or you), the heart beats, and the ball breaks the first rock in its way. Needs game.js and nova7-data.js.
(() => {
  const CW = 15, CH = 6.5, TOP = .75, H = .5, R = .17, SPEED = 17, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pic = s => { const i = new Image(); i.src = "../img/nova/" + s + ".webp"; i.onload = () => giants.forEach(g => { if (g.seen) g.draw(); }); return i; };
  const ufo = document.getElementById("ufo"), map = document.getElementById("map"), stops = [...map.querySelectorAll("a")], way = document.getElementById("way"), parts = stops.map(a => document.querySelector(a.hash));
  const giants = []; const rocks = pic("rocks"), eyeP = pic("eye"), pupils = pic("pupils");
  // Supernova, as in the game: hits charge the ship, and a full charge makes the next ball melt everything, steel too
  const FULL = 9; let charge = 0; const power = n => { charge = Math.min(FULL, n); ufo.style.setProperty("--glow", charge / FULL); ufo.classList.toggle("full", charge === FULL); };
  let ship = innerWidth / 2, aim = ship, queue = [], mouse = null, moved = -9, lift = 0, vx = 0, vy = 0, clock = 0, last = 0, run = 0;

  class Giant {
    constructor(box) {
      this.box = box; this.i = +box.dataset.g; this.def = GIANTS[this.i]; this.cv = box.querySelector("canvas"); this.c = this.cv.getContext("2d"); this.won = box.querySelector(".won"); this.balls = []; this.seen = false; this.t = this.i; this.build();
      this.cv.addEventListener("click", e => { if (!e.detail) return; const b = this.cv.getBoundingClientRect(); this.ask((e.clientX - b.left) / b.width * CW, (e.clientY - b.top) / b.width * CW); });
      this.cv.addEventListener("keydown", e => { if (e.key !== "Enter" && e.key !== " ") return; e.preventDefault(); if (!e.repeat) this.ask(this.heart.x, this.heart.y); });
    }
    build() {
      const d = this.def; this.cells = []; this.bits = []; this.gone = false; this.hurt = 0; this.end = 0;
      d.rows.forEach((row, r) => [...row].forEach((k, c) => {
        if (k === ".") return; const core = c === d.core[0] && r === d.core[1];
        this.cells.push({ c, r, k: core ? "core" : k, hp: core ? 3 : k > "0" && k < "4" ? +k : 1, x: c + .5, y: TOP + (r - 1) * H + H / 2, v: (c * 7 + r * 3) % 2, hit: 0, alive: true });
      }));
      this.cells.forEach(b => b.max = b.hp); this.heart = this.cells.find(b => b.k === "core");
      this.eyes = []; for (let i = 0; i < d.eyes.length; i += 2) { const c = d.eyes[i], r = d.eyes[i + 1]; this.eyes.push({ x: c + .5, y: TOP + (r - 1) * H + H / 2, host: this.cells.find(b => b.c === c && b.r === r), lx: 0, ly: 0, open: 1, blink: 1 + i, shut: false }); }
      this.won.textContent = "";
    }
    // the first rock on a straight line; null when the line is free
    first(x0, y0, x1, y1) {
      const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / .05);
      for (let i = 1; i <= n; i++) { const b = this.at(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); if (b) return b; } return null;
    }
    at(x, y) { return this.cells.find(b => b.alive && Math.abs(x - b.x) < .5 + R * .8 && Math.abs(y - b.y) < H / 2 + R * .8); }
    // slide the ship to where a shot makes sense: as near as possible, and not against a steel plate
    ask(x, y) {
      if (this.gone) return; const b = this.cv.getBoundingClientRect(), u = b.width / CW, sy = (ufo.getBoundingClientRect().top - b.top) / u, m = 50 / u;
      let best = clamp(x, m - b.left / u, (innerWidth - b.left) / u - m);
      if (sy > y + .5 && charge < FULL) for (let d = 0; d < 9; d += .25) { const s = [x + d, x - d].find(q => q * u + b.left > 40 && q * u + b.left < innerWidth - 40 && (this.first(q, sy, x, y) || { k: "M" }).k !== "M"); if (s !== undefined) { best = s; break; } }
      if (window.quiet()) { aim = ship = best * u + b.left; lift = vx = vy = 0; setShip(); const nova = charge === FULL; if (nova) power(0); for (let h, n = 0; n < (nova ? 12 : 1) && !this.gone && (h = this.first(best, sy, x, y)); n++) this.hit(h, nova); this.draw(); return; }
      if (queue.length + this.balls.length < 4) queue.push({ g: this, x, y, at: best * u + b.left }); go();
    }
    fire(x, y) {
      const b = this.cv.getBoundingClientRect(), u = b.width / CW, bx = (ship - b.left) / u, by = (ufo.getBoundingClientRect().top + 8 - b.top) / u, l = Math.hypot(x - bx, y - by) || 1;
      const nova = charge === FULL, el = document.createElement("i"); el.className = nova ? "ball super" : "ball"; if (nova) power(0); this.box.append(el); this.balls.push({ x: bx, y: by, vx: (x - bx) / l * SPEED, vy: (y - by) / l * SPEED, hits: 0, t: 0, nova, el, floor: by });
      ufo.animate([{ translate: "0 0" }, { translate: "0 9px" }, { translate: "0 0" }], 180);
    }
    hit(b, nova) {
      b.hit = 1; if (nova) { b.hp = 1; if (b.k === "M") return this.kill(b); } else power(charge + 1); if (b.k === "M") { this.spark(b, 4, "#cfe3f2"); return; }
      if (b.k === "core") this.hurt = .35; if (--b.hp > 0) { this.spark(b, 5, "#fff"); return; }
      this.kill(b); if (b.k === "core") return this.burst();
      if (b.k === "X") { this.spark(b, 16, "#ffb53a", 9); this.cells.filter(o => o.alive && o !== this.heart && o.k !== "M" && Math.abs(o.c - b.c) < 2 && Math.abs(o.r - b.r) < 2).forEach(o => o.k === "X" ? setTimeout(() => { if (o.alive && !this.gone) { o.hp = 1; this.hit(o); if (window.quiet()) this.draw(); } }, window.quiet() ? 0 : 130) : this.kill(o)); }
    }
    kill(b) { b.alive = false; this.spark(b, 9, { 1: "#d9c49a", 2: "#6fa8d8", 3: "#d8587c", G: "#ffd84a", L: "#b57bff", X: "#ff9a3a", M: "#b9c6d4", core: "#ff4d5e" }[b.k]); this.eyes.forEach(e => { if (e.host === b && !e.shut) { e.shut = true; this.spark(b, 10, `rgb(${this.def.rgb})`); } }); }
    spark(b, n, col, v = 5) { if (window.quiet()) return; for (let i = 0; i < n && this.bits.length < 420; i++) { const a = Math.random() * 6.3, s = v * (.3 + Math.random() * .8); this.bits.push({ x: b.x + Math.random() - .5, y: b.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1.5, a: 1, s: .07 + Math.random() * .15, r: Math.random() * 6, col }); } }
    burst() {
      this.gone = true; this.eyes.forEach(e => e.shut = true); const h = this.heart; this.cells.forEach(o => { o.fuse = Math.hypot(o.x - h.x, (o.y - h.y) * 1.4) / 9; });
      if (window.quiet()) this.cells.forEach(o => o.alive = false); stops[this.i].classList.add("clear");
      this.won.textContent = ["The belt is open.", "The storm is over.", "The trail is open.", "The network is quiet.", "The maze is open.", "Nobody is watching now.", "The rings are free.", "The gate is open.", "Nova-7 is home."][this.i];
      const b = document.createElement("button"); b.type = "button"; b.textContent = "Bring it back"; b.onclick = () => { this.build(); stops[this.i].classList.remove("clear"); count(); this.cv.focus({ preventScroll: true }); this.draw(); go(); }; this.won.append(b); count();
    }
    step(dt) {
      this.t += dt; this.hurt = Math.max(0, this.hurt - dt); this.cells.forEach(b => { b.hit = Math.max(0, b.hit - dt * 7); if (this.gone && b.alive && (b.fuse -= dt) <= 0) this.kill(b); });
      for (const p of this.bits) { p.vy += 9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a -= dt * 1.3; p.r += dt * 5; } this.bits = this.bits.filter(p => p.a > 0);
      for (const o of this.balls) {
        o.t += dt; const n = Math.ceil(SPEED * dt / .1);
        for (let i = 0; i < n; i++) {
          o.x += o.vx * dt / n; o.y += o.vy * dt / n; if (o.x < R && o.vx < 0 || o.x > CW - R && o.vx > 0) { if (o.y < CH) o.vx *= -1; } if (o.y < R && o.vy < 0) o.vy *= -1;
          const b = this.at(o.x, o.y); if (!b) continue; if (o.nova) { this.hit(b, true); continue; } const px = .5 + R - Math.abs(o.x - b.x), py = H / 2 + R - Math.abs(o.y - b.y);
          if (px < py) o.vx = Math.abs(o.vx) * Math.sign(o.x - b.x || 1); else o.vy = Math.abs(o.vy) * Math.sign(o.y - b.y || 1); o.hits++; this.hit(b); if (o.hits > 4) o.vy = Math.abs(o.vy) || SPEED;
        }
        o.dead = o.t > 3 || o.t > .2 && o.vy > 0 && o.y > o.floor || o.hits > 9 || o.nova && o.y < .3;
      }
      this.balls = this.balls.filter(o => { if (o.dead) o.el.remove(); return !o.dead; });
      // eyes: the ball first, then the ship
      const box = this.cv.getBoundingClientRect(), u = box.width / CW, to = this.balls[0], sx = (ship - box.left) / u;
      for (const e of this.eyes) {
        if (e.shut) { e.open = Math.max(0, e.open - dt * 5); continue; } const dx = to ? to.x - e.x : sx - e.x, dy = to ? to.y - e.y : 3.2, l = Math.hypot(dx, dy) || 1, k = Math.min(1, l / 2.5) / l, q = 1 - Math.exp(-9 * dt); e.lx += (dx * k - e.lx) * q; e.ly += (dy * k - e.ly) * q;
        e.blink -= dt; if (e.blink < -.16) e.blink = 2.2 + 1.8 * Math.random(); e.open = e.blink < 0 ? Math.max(.12, Math.abs(e.blink + .08) / .08) : 1; if (this.hurt) e.open = Math.min(e.open, .3);
      }
    }
    draw() {
      const w = this.cv.clientWidth, d = Math.min(2, devicePixelRatio || 1), W = Math.round(w * d), hh = Math.round(W * CH / CW); if (this.cv.width !== W || this.cv.height !== hh) { this.cv.width = W; this.cv.height = hh; }
      const g = this.c, u = W / CW, t = this.t; g.setTransform(u, 0, 0, u, 0, 0); g.clearRect(0, 0, CW, CH); const sway = (x, y) => [.05 * Math.sin(t * 1.1 + y * .7), .035 * Math.sin(t * 1.5 + x * .45)];
      const eyes = front => { for (const e of this.eyes) { if (!e.open || (!!e.host || this.def.size > 1.2) !== front) continue; const s = this.def.size * 1.12, [sx, sy] = sway(e.x, e.y); g.save(); g.translate(e.x + sx, e.y + sy); g.scale(e.shut ? e.open : 1, e.open); g.drawImage(eyeP, -s / 2, -s / 2, s, s); g.drawImage(pupils, this.i * 128, 0, 128, 128, e.lx * s * .15 - s / 4, e.ly * s * .15 - s / 4, s / 2, s / 2); g.restore(); } };
      if (!rocks.complete || !eyeP.complete || !pupils.complete) return; eyes(false);
      for (const b of this.cells) {
        if (!b.alive) continue; const n = { 1: b.v, 2: 2 + b.v, 3: 4 + b.v, core: 6, G: 7, M: 8, L: 9, X: 10 }[b.k], [sx, sy] = sway(b.x, b.y); let k = 1 - b.hit * .12;
        if (b.k === "core") { const q = b.hp < 3 ? b.hp > 1 ? .8 : .55 : 1.1, p = t % q; k *= 1.12 + .16 * (Math.exp(-p * 14) + (p > .22 ? .7 * Math.exp(-(p - .22) * 14) : 0)); }
        const x = b.x + sx - k / 2, y = b.y + sy - k * .47 / 2; g.drawImage(rocks, 0, n * 75, 160, 75, x, y, k, k * .47); if (b.hp < b.max && b.k !== "core") g.drawImage(rocks, 0, (b.hp === 1 ? 12 : 11) * 75, 160, 75, x, y, k, k * .47);
        if (b.hit > .5) { g.globalAlpha = b.hit - .4; g.fillStyle = "#fff"; g.beginPath(); g.ellipse(b.x, b.y, .46, .2, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
      }
      eyes(true); for (const p of this.bits) { g.globalAlpha = Math.min(1, p.a * 1.6); g.fillStyle = p.col; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .7); g.restore(); } g.globalAlpha = 1;
      for (const o of this.balls) o.el.style.transform = `translate(${o.x * w / CW}px, ${o.y * w / CW}px)`;
    }
  }
  const score = document.getElementById("score"), plain = score.textContent, count = () => { const n = giants.filter(g => g.gone).length; score.textContent = n === 9 ? "Nine giants, and you broke them all. Now try it with a ship and one ball." : n ? `You broke ${n} of the nine giants. 90 levels are waiting.` : plain; };
  const setShip = () => { ufo.style.transform = `translate(${ship}px, ${lift}px) rotate(${clamp(vx * .022, -20, 20)}deg)`; };
  const go = () => { if (!run && !window.quiet()) { last = 0; run = requestAnimationFrame(tick); } };

  // the big eye of the opening
  const watcher = document.querySelector(".watcher"), iris = watcher.querySelector("i"); let wx = 0, wy = .6, open = true;
  function look(dt) {   // straight at the ship, wherever it flies
    const b = watcher.getBoundingClientRect(), u = ufo.getBoundingClientRect(), dx = u.left + u.width / 2 - b.left - b.width / 2, dy = u.top + u.height / 2 - b.top - b.height / 2, l = Math.hypot(dx, dy) || 1, k = Math.min(1, l / (b.width * .55)) / l, q = 1 - Math.exp(-14 * dt);
    wx += (dx * k - wx) * q; wy += (dy * k - wy) * q; iris.style.transform = `translate(${wx * 22}%, ${wy * 22}%)`;
  }
  // the ship: over the map, except in the opening, where it flies beside the pointer or circles the eye by itself
  function fly(dt) {
    let ty = 0; const H = innerHeight - 64, b = open && !queue.length && watcher.getBoundingClientRect();
    if (b && b.top + b.height * .6 > 0) {
      if (mouse && clock - moved < 2.5) { aim = clamp(mouse.x + 64, 60, innerWidth - 60); ty = clamp(mouse.y + 50, 60, H - 30) - (H - 30); }
      else { const a = clock * 1.05; aim = clamp(b.left + b.width * (.5 + .56 * Math.sin(a)), 60, innerWidth - 60); ty = clamp(b.top + b.height * (.56 - .4 * Math.cos(a * 2) * .6 + .12 * Math.cos(a)), 60, H - 30) - (H - 30); }
    } else if (mouse && !queue.length) aim = clamp(mouse.x, 50, innerWidth - 50);
    const w = queue.length ? 30 : 8.5, n = Math.ceil(dt / .008), h = dt / n;
    for (let i = 0; i < n; i++) { vx += (w * w * (aim - ship) - 1.8 * w * vx) * h; vy += (w * w * (ty - lift) - 1.8 * w * vy) * h; ship += vx * h; lift += vy * h; }
  }
  const [upper, lower] = watcher.querySelectorAll("u"); let nap = 2.5;
  function wink(twice) {   // the lids meet, stay shut for a moment and open again
    nap = 3 + Math.random() * 3; for (const [lid, way] of [[upper, "73%"], [lower, "-100%"]]) lid.animate([{ transform: "none", easing: "ease-in" }, { transform: `translateY(${way})`, offset: .3 }, { transform: `translateY(${way})`, offset: .58, easing: "ease-out" }, { transform: "none" }], { duration: twice ? 360 : 300, iterations: twice ? 2 : 1 });
  }
  watcher.addEventListener("click", () => wink(true));

  function tick(now) {
    run = 0; if (window.quiet()) return; const dt = last ? Math.min(.04, (now - last) / 1000) : .016; last = now;
    if (queue.length) aim = queue[0].at; clock += dt; fly(dt); setShip();
    if (queue.length && Math.abs(aim - ship) < 9) { const q = queue.shift(); q.g.fire(q.x, q.y); }
    let busy = open || queue.length || Math.abs(aim - ship) > .5 || Math.abs(vx) + Math.abs(vy) + Math.abs(lift) > 1; if (open) { look(dt); if ((nap -= dt) < 0) wink(); } for (const g of giants) if (g.seen || g.balls.length) { g.step(dt); g.draw(); busy = true; } if (busy) run = requestAnimationFrame(tick);
  }
  const watch = new IntersectionObserver(es => { es.forEach(e => { if (e.target === watcher) open = e.isIntersecting; else { const g = giants.find(g => g.box === e.target); g.seen = e.isIntersecting; if (g.seen) g.draw(); } }); go(); });
  document.querySelectorAll(".giant").forEach(b => { giants.push(new Giant(b)); watch.observe(b); }); watch.observe(watcher); window.__nova = giants;
  addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; mouse = { x: e.clientX, y: e.clientY }; moved = clock; go(); }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { mouse = null; });
  document.getElementById("still").addEventListener("click", () => { giants.forEach(g => { g.balls.forEach(o => o.el.remove()); g.balls = []; g.bits = []; if (g.gone) g.cells.forEach(b => b.alive = false); if (g.seen) g.draw(); }); queue = []; if (window.quiet()) { lift = vx = vy = 0; setShip(); } go(); });
  function where() { const mid = scrollY + innerHeight / 2; let i = -1, f = 0; parts.forEach((p, k) => { if (p.offsetTop <= mid) { i = k; f = clamp((mid - p.offsetTop) / p.offsetHeight, 0, 1); } }); stops.forEach((a, k) => k === i ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")); way.style.strokeDasharray = `${clamp((i + clamp(f - .3, 0, 1)) / 8 * 100, 0, 100)} 200`; }
  let wait = false; addEventListener("scroll", () => { if (!wait) { wait = true; requestAnimationFrame(() => { wait = false; where(); }); } go(); }, { passive: true });
  addEventListener("resize", () => { ship = aim = clamp(ship, 50, innerWidth - 50); setShip(); giants.forEach(g => { if (g.seen) g.draw(); }); where(); }); setShip(); where(); go();
})();
