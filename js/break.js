// Break this page. The bricks are the headline, the menu and a giant from Nova-7; the paddle is its ship; a missed ball is saved by someone from the cast, who then goes home.
(() => {
  const L = window.loose, stage = document.getElementById("stage"), ball = document.getElementById("ball"), note = document.getElementById("note"), btn = document.getElementById("smash"), big = document.getElementById("bigger"), still = document.getElementById("still"); if (!L) return;
  const h1 = stage.querySelector("h1"), title = h1.textContent, hello = note.textContent, nav = [...document.querySelectorAll(".top nav a")], who = [...stage.querySelectorAll(".who:not(.kraken)")], giant = stage.querySelector(".kraken img"), acts = stage.querySelector(".acts");
  const NAME = { dragon: "The dragon", ice: "The Ice Giant", frog: "The frog", truckg: "The truck", crab: "The crab", kumo: "Kumo", car: "The car" }, name = e => NAME[[...e.classList].find(c => NAME[c])], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const COLS = 15, ROWS = 8; let on = false, G = null, cv, cx, ufo; const keys = {};

  function wrap() {
    h1.setAttribute("aria-label", title); h1.textContent = "";
    title.split(" ").forEach((w, i) => { const s = document.createElement("span"); s.className = "w"; s.ariaHidden = "true"; for (const c of w) { const l = document.createElement("span"); l.className = "l"; l.textContent = c; s.append(l); } if (i) h1.append(" "); h1.append(s); });
    return [...h1.querySelectorAll(".l")];
  }
  const rect = (e, o) => { const r = e.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }; };

  function start() {
    if (on) return stop("You gave up. The page is relieved.");
    const S = stage.getBoundingClientRect(), from = L.take(), W = S.width, H = S.height, u = who[0].offsetWidth / 3.7 || 80, floor = H - stage.querySelector(".bricks").offsetHeight, small = W < 821, unit = parseFloat(getComputedStyle(ball).width) / .92;
    const letters = wrap(); G = { W, H, floor, u: unit, r: unit * .24, full: from.r, bricks: [], balls: [], bits: [], t: 0, n: 0, lives: who.filter(e => e.offsetWidth), px: W / 2, want: W / 2, wait: 1.1, last: 0, over: false };
    for (const e of letters) { const q = rect(e, S), dot = e.textContent === "."; G.bricks.push({ e, x: q.x, y: q.y + q.h * (dot ? .66 : .14), w: q.w, h: q.h * (dot ? .2 : .68), c: "#fff" }); }
    for (const e of nav) if (e.offsetWidth) { const q = rect(e, S); G.bricks.push({ e, x: q.x, y: q.y + 6, w: q.w, h: q.h - 12, c: "#08233f" }); }
    cv = document.createElement("canvas"); cv.id = "wall"; const d = Math.min(2, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; cx = cv.getContext("2d"); cx.scale(d, d); stage.append(cv);
    // the giant comes to the middle of the wall; every piece of its picture with enough brick in it counts
    const gw = small ? Math.min(W - 40, 360) : Math.min(W * .4, 560), gh = gw / 2, old = rect(giant, S), t = document.createElement("canvas"); t.width = COLS * 8; t.height = ROWS * 8; const tc = t.getContext("2d", { willReadFrequently: true }); tc.drawImage(giant, 0, 0, t.width, t.height); const px = tc.getImageData(0, 0, t.width, t.height).data;
    G.g = { x: small ? (W - gw) / 2 : W * .95 - gw, y: small ? rect(note, S).y + rect(note, S).h + 22 : 84, w: gw, h: gh, old, k: 0 };
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) { let a = 0, R = 0, V = 0, B = 0; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const o = ((j * 8 + y) * t.width + i * 8 + x) * 4, q = px[o + 3] / 255; a += q; R += px[o] * q; V += px[o + 1] * q; B += px[o + 2] * q; } if (a > 15) G.bricks.push({ i, j, x: G.g.x + i * gw / COLS, y: G.g.y + j * gh / ROWS, w: gw / COLS, h: gh / ROWS, c: `rgb(${R / a | 0},${V / a | 0},${B / a | 0})` }); }
    G.all = G.bricks.length; ufo = new Image(); ufo.id = "ufo"; ufo.alt = ""; ufo.src = "img/nova/ufo.webp"; G.pw = small ? unit * 1.75 : unit * 1.9; ufo.style.width = G.pw + "px"; stage.append(ufo); G.py = floor - unit * 1.42;
    G.balls = [{ e: ball, x: G.px, y: G.py, vx: 0, vy: 0, turn: 0 }]; on = true; stage.classList.add("smash"); big.hidden = true; still.hidden = true; btn.textContent = "Stop"; acts.style.left = "auto"; place(); note.textContent = small ? "Slide to move the ship." : "Move the mouse. Or use the arrow keys."; requestAnimationFrame(frame);
  }
  // while playing, the button waits on the red wall, out of the way of the ball
  const place = () => { const s = acts.parentNode.getBoundingClientRect(), S = stage.getBoundingClientRect(); acts.style.top = G.H - (s.top - S.top) - 58 + "px"; acts.style.left = "0"; };

  function burst(x, y, c, n = 7) { if (L.quiet()) return; for (let i = 0; i < n && G.bits.length < 160; i++) G.bits.push({ x, y, vx: (Math.random() - .5) * 420, vy: -Math.random() * 380, r: Math.random() * 6, s: 4 + Math.random() * 7, t: 0, c }); }
  function smash(b) {
    b.dead = true; G.n++; b.e?.classList.add("gone"); burst(b.x + b.w / 2, b.y + b.h / 2, b.c, b.e ? 10 : 6); const left = G.all - G.n;
    if (!left) return win(); if (G.n % 16 === 0 && G.balls.length < 3) { const a = G.balls[0], e = document.createElement("div"); e.className = "loose2"; stage.append(e); G.balls.push({ e, x: a.x, y: a.y, vx: -a.vx || 200, vy: -Math.abs(a.vy), turn: 0 }); note.textContent = G.balls.length === 2 ? "Two loose balls." : "Three loose balls. Sorry."; }
    else if (left === Math.floor(G.all / 2)) note.textContent = "Half the page is gone."; else if (left === 5) note.textContent = "Five pieces left.";
  }
  const speed = () => Math.min(1.25, .82 + G.t * .006) * clamp(G.H, 560, 860);
  function aim(b, ang) { const v = speed(); b.vx = Math.sin(ang) * v; b.vy = -Math.cos(ang) * v; }
  function step(b, dt) {
    const r = G.r; b.x += b.vx * dt; b.y += b.vy * dt; b.turn += b.vx / r * dt;
    if (b.x < r) { b.x = r; b.vx = Math.abs(b.vx); } if (b.x > G.W - r) { b.x = G.W - r; b.vx = -Math.abs(b.vx); } if (b.y < r) { b.y = r; b.vy = Math.abs(b.vy); }
    for (const q of G.bricks) { if (q.dead) continue; const cxx = clamp(b.x, q.x, q.x + q.w), cy = clamp(b.y, q.y, q.y + q.h), dx = b.x - cxx, dy = b.y - cy; if (dx * dx + dy * dy > r * r) continue; if (!dx && !dy || Math.abs(dy) >= Math.abs(dx)) b.vy = (b.y < q.y + q.h / 2 ? -1 : 1) * Math.abs(b.vy); else b.vx = Math.sign(dx) * Math.abs(b.vx); smash(q); break; }
    if (G.over) return; if (b.vy > 0 && b.y > G.py - r * .6 && b.y < G.py + 26 && Math.abs(b.x - G.px) < G.pw / 2 + r * .5) { b.y = G.py - r * .6; aim(b, clamp((b.x - G.px) / (G.pw / 2), -1, 1) * 1.02 + (Math.random() - .5) * .06); G.dip = 1; }
    if (b.y > G.floor - r) miss(b);
  }
  function miss(b) {
    if (G.balls.length > 1) { G.balls.splice(G.balls.indexOf(b), 1); if (b.e === ball) { const c = G.balls[0]; c.e.remove(); c.e = ball; } else b.e.remove(); return; }
    const o = stage.getBoundingClientRect(), mid = e => { const q = rect(e, o); return q.x + q.w / 2; }, h = G.lives.sort((p, q) => Math.abs(mid(p) - b.x) - Math.abs(mid(q) - b.x)).shift(); if (!h) return lose();
    b.y = G.floor - G.r - 1; aim(b, clamp((G.W / 2 - b.x) / G.W, -.5, .5)); const side = mid(h) < G.W / 2 ? -1 : 1, n = G.lives.length; note.textContent = `${name(h)} saved you and went home. ${n ? n + " left." : "Nobody left. Careful."}`;
    if (!L.quiet()) L.jump(h, 1, 0); setTimeout(() => { if (on && !L.quiet()) h.animate([{ transform: "none" }, { transform: `translateX(${side * 120}vw)` }], { duration: 900, easing: "ease-in" }).onfinish = () => on && h.classList.add("gone"); else if (on) h.classList.add("gone"); }, L.quiet() ? 0 : 620);
  }
  const clock = () => `${Math.floor(G.t / 60)}:${String(Math.floor(G.t % 60)).padStart(2, "0")}`;
  function win() { G.over = true; for (let i = 0; i < 6; i++) setTimeout(() => on && burst(G.W * (.15 + i * .14), G.H * .3, ["#ff4a1c", "#ffd24a", "#fff", "#52c75c"][i % 4], 20), i * 130); end(`You broke the whole page in ${clock()}. Worth it.`); }
  function lose() { G.over = true; end("Everyone went home. The page won."); }
  function end(s) { note.textContent = s; btn.textContent = "Put it back"; big.hidden = false; acts.style.top = acts.style.left = ""; stage.classList.add("done"); if (G.W < 821 && G.bricks.some(q => !q.e && !q.dead)) { acts.style.position = "absolute"; acts.style.left = "0"; acts.style.top = G.g.y + G.g.h + 14 - rect(acts.parentNode, stage.getBoundingClientRect()).y + "px"; } G.balls.slice(1).forEach(b => b.e.remove()); G.balls.length = 1; }
  function stop(s) {
    if (!on) return; on = false; const b = G.balls[0], parts = G.bricks.filter(q => q.e && q.dead), calm = L.quiet(); G.balls.slice(1).forEach(q => q.e.remove()); ufo.remove(); cv.remove(); stage.classList.remove("smash", "done"); acts.style.position = ""; acts.style.top = acts.style.left = ""; who.forEach(e => e.classList.remove("gone")); btn.textContent = "Break this page"; big.hidden = true; still.hidden = matchMedia("(prefers-reduced-motion: reduce)").matches; note.textContent = s || hello;
    const flat = () => { if (on) return; h1.textContent = title; h1.removeAttribute("aria-label"); };
    parts.forEach((q, i) => { q.e.classList.remove("gone"); if (!calm) q.e.animate([{ transform: `translate(${(Math.random() - .5) * G.W}px, ${G.H * .8}px) rotate(${(Math.random() - .5) * 500}deg)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 620, delay: i * 14, easing: "cubic-bezier(.2,.9,.3,1)", fill: "backwards" }); }); setTimeout(flat, calm ? 0 : 1300); ball.style.scale = ""; L.give(b.x, Math.min(b.y, G.floor - G.full));
  }
  function draw() {
    const g = G.g, k = g.k * g.k * (3 - 2 * g.k), m = (a, b) => a + (b - a) * k, x = m(g.old.x, g.x), y = m(g.old.y, g.y), w = m(g.old.w, g.w), h = m(g.old.h, g.h), sw = giant.naturalWidth / COLS, sh = giant.naturalHeight / ROWS; cx.clearRect(0, 0, G.W, G.H);
    for (const q of G.bricks) if (!q.e && !q.dead) cx.drawImage(giant, q.i * sw, q.j * sh, sw, sh, x + q.i * w / COLS, y + q.j * h / ROWS, w / COLS + .4, h / ROWS + .4);
    for (const q of G.bits) { cx.save(); cx.translate(q.x, q.y); cx.rotate(q.r); cx.globalAlpha = clamp((1 - q.t) * 2.5, 0, 1); cx.fillStyle = q.c; cx.fillRect(-q.s / 2, -q.s / 2, q.s, q.s * .7); cx.restore(); }
    for (const b of G.balls) { b.e.style.scale = G.r / G.full; b.e.style.transform = `translate(${(b.x - G.full) * G.full / G.r}px, ${(b.y - G.full) * G.full / G.r}px)`; b.e.style.transformOrigin = "0 0"; const f = ((Math.round(b.turn / 6.2832 * 24) % 24) + 24) % 24; b.e.style.backgroundPositionX = f / 23 * 100 + "%"; }
    const tilt = clamp((G.want - G.px) * .05, -14, 14); ufo.style.transform = `translate(${G.px - G.pw / 2}px, ${G.py - 6 + (G.dip || 0) * 7}px) rotate(${tilt}deg)`;
  }
  function frame(now) {
    if (!on) return; requestAnimationFrame(frame); let dt = Math.min(.04, (now - (G.last || now)) / 1000); G.last = now; const s = stage.getBoundingClientRect(); if (s.bottom < 120 || document.hidden) return;
    G.g.k = Math.min(1, G.g.k + dt / .6); G.dip = Math.max(0, (G.dip || 0) - dt * 6); if (keys.ArrowLeft) G.want -= G.W * 1.1 * dt; if (keys.ArrowRight) G.want += G.W * 1.1 * dt; G.want = clamp(G.want, G.pw * .4, G.W - G.pw * .4); G.px += (G.want - G.px) * (1 - Math.exp(-22 * dt));
    for (const q of G.bits) { q.t += dt; q.vy += 1300 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += dt * 8; } G.bits = G.bits.filter(q => q.t < 1);
    if (!G.over) { if (G.wait > 0) { G.wait -= dt; const b = G.balls[0]; b.x = G.px; b.y = G.py - G.r * .6; if (G.wait <= 0) aim(b, .35 * (G.px > G.W / 2 ? -1 : 1)); } else { G.t += dt; for (; dt > 0 && !G.over; dt -= 1 / 240) for (const b of [...G.balls]) { if (G.over) break; if (Math.abs(b.vy) < speed() * .28) b.vy = (b.vy < 0 ? -1 : 1) * speed() * .28; step(b, Math.min(dt, 1 / 240)); } } }
    draw();
  }
  btn.addEventListener("click", e => { if (on && G.over) stop(); else start(); if (on) btn.blur(); });
  stage.addEventListener("pointermove", e => { if (on) G.want = e.clientX - stage.getBoundingClientRect().left; }); stage.addEventListener("pointerdown", e => { if (on && !e.target.closest("button,a")) G.want = e.clientX - stage.getBoundingClientRect().left; });
  addEventListener("keydown", e => { if (!on) return; if (e.key === "Escape") return stop("You gave up. The page is relieved."); if (e.key in { ArrowLeft: 1, ArrowRight: 1 }) { keys[e.key] = true; e.preventDefault(); } }); addEventListener("keyup", e => { keys[e.key] = false; });
  let w0 = innerWidth; addEventListener("resize", () => { if (on && innerWidth !== w0) stop("The page changed its size. Let us start again."); w0 = innerWidth; });
  window.__break = { get G() { return G; }, get on() { return on; } };
})();
