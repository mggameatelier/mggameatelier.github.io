// The loose ball: gravity, bounces, throwing, and a cast that hops when it gets hit. Then: videos play only while they are on screen.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), stage = document.getElementById("stage"), ball = document.getElementById("ball"), note = document.getElementById("note");
  const who = [...stage.querySelectorAll(".who")], hit = new Set();
  let W, H, floor, r, bodies = [], x, y, vx, vy, turn = 0, held = null, trail = [], on = true, last = 0, rest = 0, played = false, still = false, busy = false; const quiet = () => still || calm.matches;      // nothing may move by itself
  document.documentElement.classList.remove("nojs");

  function measure() {
    const s = stage.getBoundingClientRect(), old = W; W = s.width; H = s.height; r = ball.offsetWidth / 2; floor = H - stage.querySelector(".bricks").offsetHeight;
    bodies = who.filter(e => e.offsetWidth).map(e => ({ e, x: e.offsetLeft + e.offsetWidth / 2, y: e.offsetTop + e.offsetHeight / 2, a: e.offsetWidth * .4, b: e.offsetHeight * .42, t: 0 }));
    if (old) { x *= W / old; y = Math.min(y, floor - r); }
  }
  function draw() {
    ball.style.transform = `translate(${x - r}px, ${y - r}px)`;
    const f = ((Math.round(turn / (2 * Math.PI) * 24) % 24) + 24) % 24; ball.style.backgroundPositionX = f / 23 * 100 + "%";
  }
  function hop(b, power) {
    if (!played) { if (!quiet()) jump(b.e, power, 0); return; }      // the ball's own entrance does not count
    hit.add(b.e); const all = bodies.length, n = bodies.filter(q => hit.has(q.e)).length;
    note.textContent = n === all ? "You hit everyone. They want a rematch." : n === 1 ? "Nice hit. They will remember that." : `${n} of ${all} hit. Keep going.`;
    if (n === all) { hit.clear(); if (!quiet()) bodies.forEach((q, i) => jump(q.e, 1, i * 70)); }
    else if (!quiet()) jump(b.e, power, 0);
  }
  const jump = (e, p, delay) => e.animate([
    { transform: "none", easing: "ease-out" }, { transform: `scale(${1 + .16 * p}, ${1 - .2 * p})`, offset: .14, easing: "cubic-bezier(.33,.67,.67,1)" },
    { transform: `translateY(${-70 * p}px) scale(.95, 1.06)`, offset: .46, easing: "cubic-bezier(.33,0,.67,.33)" }, { transform: "scale(.96, 1.05)", offset: .76, easing: "ease-out" },
    { transform: `scale(${1 + .12 * p}, ${1 - .14 * p})`, offset: .84, easing: "ease-in-out" }, { transform: "none" }], { duration: 620, delay });

  function step(dt, now) {
    vy += 2600 * dt; x += vx * dt; y += vy * dt; turn += vx / r * dt;
    if (x < r) { x = r; vx = Math.abs(vx) * .8; } if (x > W - r) { x = W - r; vx = -Math.abs(vx) * .8; }
    if (y < -H * .25 && vy < 0) vy = 0;      // never lost in space
    if (y > floor - r) { y = floor - r; vy = vy > 90 ? -vy * .74 : 0; vx *= vy ? .97 : 1 - 1.1 * dt; }
    for (const b of bodies) {
      const a = b.a + r, c = b.b + r, dx = (x - b.x) / a, dy = (y - b.y) / c, d = dx * dx + dy * dy; if (d >= 1) continue;
      let nx = dx / a, ny = dy / c; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const v = vx * nx + vy * ny; if (v >= 0) continue;      // on its way out
      if (-v < 160) { vx += nx * 40; continue; }                                                                                          // too slow to count: roll past in front
      vx -= 1.82 * v * nx; vy -= 1.82 * v * ny; if (now - b.t > 250) { b.t = now; hop(b, Math.min(1, -v / 1500 + .25)); }
    }
  }
  function frame(now) {
    if (!on) return; let dt = Math.min(.04, (now - last) / 1000 || 0); last = now;
    if (busy) { requestAnimationFrame(frame); return; }
    if (!held) { for (; dt > 0; dt -= 1 / 240) step(Math.min(dt, 1 / 240), now); if (y > floor - r - 2 && Math.abs(vx) < 25 && !vy) { rest += 1; if (rest > 420 && !quiet()) { rest = 0; vy = -900; vx = (x < W / 2 ? 1 : -1) * 260; } } else rest = 0; }
    draw(); requestAnimationFrame(frame);
  }
  const at = e => { const s = stage.getBoundingClientRect(); return [e.clientX - s.left, e.clientY - s.top]; };
  ball.addEventListener("pointerdown", e => { if (busy) return; held = e.pointerId; played = true; try { ball.setPointerCapture(held); } catch {} trail = [[...at(e), e.timeStamp]]; e.preventDefault(); });
  ball.addEventListener("pointermove", e => { if (held !== e.pointerId) return; const [px, py] = at(e); x = Math.max(r, Math.min(W - r, px)); y = Math.max(r, Math.min(floor - r, py)); trail.push([px, py, e.timeStamp]); while (trail.length > 2 && e.timeStamp - trail[0][2] > 90) trail.shift(); });
  const drop = e => {
    if (held !== e.pointerId) return; held = null; const [px, py, pt] = trail[0], [qx, qy, qt] = trail[trail.length - 1], dt = Math.max(.016, (qt - pt) / 1000), cap = v => Math.max(-2600, Math.min(2600, v));
    if (trail.length < 3 || Math.hypot(qx - px, qy - py) < 6) kick(); else { vx = cap((qx - px) / dt); vy = cap((qy - py) / dt); }
  };
  ball.addEventListener("pointerup", drop); ball.addEventListener("pointercancel", drop);
  const kick = () => { vx = (Math.random() < .5 ? -1 : 1) * (500 + Math.random() * 700); vy = -1100 - Math.random() * 400; };
  ball.addEventListener("click", e => { if (e.detail === 0 && !busy) { played = true; kick(); } });      // keyboard

  // js/break.js borrows the ball and the cast for its game
  window.loose = { quiet, jump, take() { busy = true; held = null; return { x, y, r }; }, give(px, py) { busy = false; measure(); x = px; y = py; vx = 260; vy = -500; draw(); } };
  addEventListener("resize", measure); measure(); x = W * .14; y = calm.matches ? floor - r : -r; vx = calm.matches ? 0 : 430; vy = 0; draw(); requestAnimationFrame(frame);
  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = 0; requestAnimationFrame(frame); } }).observe(stage);

  const stopped = new WeakSet(), near = new Set(), eye = new IntersectionObserver(es => es.forEach(({ target: p, isIntersecting: i }) => {
    const v = p.querySelector("video"); if (i) { near.add(v); p.classList.add("seen"); if (!quiet() && !stopped.has(v)) v.play().catch(() => {}); } else { near.delete(v); v.pause(); }
  }), { threshold: .35 });
  document.querySelectorAll(".play").forEach(p => {
    const v = p.querySelector("video"); v.addEventListener("play", () => p.classList.add("playing")); v.addEventListener("pause", () => p.classList.remove("playing"));
    p.querySelector(".pp").addEventListener("click", () => { if (v.paused) { stopped.delete(v); v.play(); } else { stopped.add(v); v.pause(); } }); eye.observe(p);
  });

  const sb = document.getElementById("still"); sb.hidden = calm.matches; calm.addEventListener("change", () => { sb.hidden = calm.matches; });
  sb.addEventListener("click", () => {
    still = !still; document.documentElement.classList.toggle("still", still); sb.textContent = still ? "Play motion" : "Pause motion";
    near.forEach(v => { if (still) v.pause(); else if (!stopped.has(v)) v.play().catch(() => {}); });
  });
})();
