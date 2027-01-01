// Driftset: scrolling drives the car down the page. The road, the tyre marks and the car's angle all come from one curve x(y). Needs game.js.
(() => {
  const $ = id => document.getElementById(id), main = document.querySelector("main"), scene = $("scene"), skids = $("skids"), puffs = $("puffs"), car = $("car"), metres = $("metres"), total = $("total"), lands = [...document.querySelectorAll(".land")];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), STEP = 6, NS = "http://www.w3.org/2000/svg", plain = total.textContent;
  let W = 0, H = 0, RW = 150, CW = 60, X = [], A = [], S = [], B = [], D = [], y = 0, v = 0, top = 0, far = 0, run = 0, last = 0, lastPuff = 0, puffI = 0, spin = 0, seed = 3, bits = [], done = 0;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, smooth = (a, r) => { const o = []; let s = 0, n = 0; for (let i = -r; i < a.length; i++) { if (i + r < a.length) { s += a[i + r]; n++; } if (i - r - 1 >= 0) { s -= a[i - r - 1]; n--; } if (i >= 0) o.push(s / n); } return o; };

  function build() {
    W = main.clientWidth; H = main.offsetHeight; const phone = W < 821; RW = phone ? 62 : clamp(W * .105, 110, 160); CW = RW * .4; car.style.setProperty("--cw", CW + "px"); seed = 3;
    // where the road swings: every point is the outside of a bend
    const P = [], col = s => phone ? W - 46 : W * (.5 + .315 * (+s.dataset.side));
    lands.forEach((s, i) => {
      const t = s.offsetTop, h = s.offsetHeight, cx = col(s), gap = phone ? 130 : 235, a = t + (i ? gap : 0), b = t + h - (i < lands.length - 1 ? gap : 0), n = Math.max(1, Math.round((b - a) / (phone ? 210 : 190))), amp = phone ? 11 : W * .045;
      for (let k = 0; k <= n; k++) { const start = !i || i === lands.length - 1 && k > n - 3; P.push([cx + (start || k === 0 || k === n ? 0 : (k % 2 ? 1 : -1) * amp), a + (b - a) * k / n]); }
      if (phone && i < lands.length - 1) P.push([52, t + h]);
    });
    X = []; let j = 0; for (let q = 0; q <= H; q += STEP) { while (j < P.length - 2 && q > P[j + 1][1]) j++; const t = clamp((q - P[j][1]) / (P[j + 1][1] - P[j][1]), 0, 1), e = t * t * t * (t * (t * 6 - 15) + 10); X.push(P[j][0] + (P[j + 1][0] - P[j][0]) * e); }
    { const r = phone ? 6 : 15; X = smooth(smooth(X, r), r); }   // rounder bends, so the inner edge never folds
    A = X.map((x, i) => Math.atan2(STEP * (i && i < X.length - 1 ? 2 : 1), X[Math.min(i + 1, X.length - 1)] - X[Math.max(0, i - 1)])); S = [0]; for (let i = 1; i < X.length; i++) S.push(S[i - 1] + Math.hypot(STEP, X[i] - X[i - 1]));
    // the slide: the nose points into the bend, more in tighter bends
    const turn = A.map((a, i) => { const p = Math.max(0, i - 2), n = Math.min(A.length - 1, i + 2); return (A[n] - A[p]) / (S[n] - S[p]); }); B = smooth(smooth(turn.map(k => clamp(k * RW * 2, -1, 1) * .85), 7), 5);
    D = [0]; for (let i = 1; i < B.length; i++) D.push(D[i - 1] + (Math.abs(B[i]) > .2 ? (S[i] - S[i - 1]) * 2.2 / CW : 0));
    done = 0; draw(phone); y = clamp(y || goal(), 0, H - 1); far = Math.max(far, 0); place();
  }
  const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.append(e); return e; };
  const line = (i0, i1, off) => { let d = ""; for (let i = i0; i <= i1; i += 2) { const k = Math.min(i, X.length - 1); d += (d ? "L" : "M") + (X[k] - Math.sin(A[k]) * off).toFixed(1) + " " + (k * STEP + Math.cos(A[k]) * off).toFixed(1); } return d; };
  function draw(phone) {
    scene.textContent = ""; skids.textContent = ""; const g = el("svg", { width: W, height: H }, scene), n = X.length - 1;
    const near = (x, q, r) => { for (let k = Math.max(0, Math.floor((q - r) / STEP)); k <= Math.min(n, (q + r) / STEP); k += 3) if (Math.hypot(X[k] - x, k * STEP - q) < r) return true; return false; };
    // things beside the road, only on the road's half of the page
    lands.forEach(s => {
      const kind = s.id, t = s.offsetTop, h = s.offsetHeight, side = phone ? 1 : +s.dataset.side; if (!["garage", "mount", "canyon", "circuit", "try", "pick"].includes(kind)) return; const count = phone ? 14 : 46;
      for (let k = 0; k < count; k++) {
        const r = (phone ? .6 : 1) * (16 + rnd() * 30), q = t + 30 + rnd() * (h - 60), edge = Math.min(q - t, t + h - q) < (phone ? 110 : 170), x = edge ? rnd() * W : phone ? W - rnd() * 90 : side > 0 ? W * (.64 + .36 * rnd()) : W * .36 * rnd(); if (near(x, q, RW / 2 + r + 8)) continue;
        if (kind === "mount" || kind === "circuit" && k % 2 || kind === "try" && k % 2) { const c = kind === "mount" ? ["#122628", "#1d4444", "#2a5c55"] : ["#1b3d2a", "#34704a", "#468a5c"]; c.forEach((f, z) => { let p = ""; const m = 9, R = r * (1 - z * .3); for (let a = 0; a < m * 2; a++) { const u = a / m / 2 * 6.283 + z * .3, w = a % 2 ? R * .72 : R; p += (x + Math.cos(u) * w).toFixed(1) + "," + (q + Math.sin(u) * w).toFixed(1) + " "; } el("polygon", { points: p, fill: f }, g); }); }
        else if (kind === "canyon") { const m = 7, u = rnd() * 6; ["#5f2410", "#b3532a", "#cf6d3b"].forEach((f, z) => { let p = ""; const R = r * (1.25 - z * .36); for (let a = 0; a < m; a++) { const w = R * (.78 + .22 * Math.sin(a * 2.4 + u)); p += (x - z * 3 + Math.cos(a / m * 6.283 + u) * w).toFixed(1) + "," + (q - z * 4 + Math.sin(a / m * 6.283 + u) * w).toFixed(1) + " "; } el("polygon", { points: p, fill: f }, g); }); }
      }
      if (kind === "garage" || kind === "pick") {   // bays with parked cars along the outer wall
        const bw = CW * 1.5, bl = CW * 2.5, x = side > 0 ? W - bl : 0; if (phone) return; for (let q = t + (kind === "pick" ? 330 : 240); q < t + h - 260; q += bw) { if (near(x + bl / 2, q, RW / 2 + bl / 2 - 6)) continue; el("path", { d: `M${x} ${q - bw / 2}h${bl}M${x} ${q + bw / 2}h${bl}`, stroke: "#e9e6da", "stroke-width": 4, opacity: .7 }, g); if (rnd() < .6) { const c = document.createElement("i"); c.className = "car parked"; c.style.cssText = `--b:${Math.floor(rnd() * 5)};--c:${Math.floor(rnd() * 8)};width:${CW}px;left:${x + bl / 2 - CW / 2}px;top:${q - CW}px;rotate:${side > 0 ? -90 : 90}deg;filter:brightness(.72)`; scene.append(c); } }
      }
    });
    // the road itself
    const all = line(0, n, 0); el("path", { d: all, fill: "none", stroke: "rgba(0,0,0,.28)", "stroke-width": RW + 26 }, g);
    lands.forEach((s, i) => {
      const a = Math.floor(s.offsetTop / STEP), b = Math.min(n, Math.ceil((s.offsetTop + s.offsetHeight) / STEP) + 2), k = s.id, e = RW / 2;
      for (const q of [-e, e]) { const d = line(a, b, q); if (k === "circuit" || k === "try") { el("path", { d, fill: "none", stroke: "#f3efe6", "stroke-linejoin": "round", "stroke-width": RW * .12 }, g); el("path", { d, fill: "none", stroke: "#d3262c", "stroke-width": RW * .12, "stroke-dasharray": `${RW * .17} ${RW * .17}` }, g); } else if (k === "mount") { el("path", { d, fill: "none", stroke: "#8fa3ad", "stroke-width": RW * .07 }, g); el("path", { d, fill: "none", stroke: "#37474f", "stroke-width": RW * .11, "stroke-dasharray": `${RW * .05} ${RW * .3}` }, g); } else el("path", { d, fill: "none", stroke: { garage: "#f2c230", pick: "#f2c230", canyon: "#6b2a12" }[k] || "#e9e6da", "stroke-width": RW * .07 }, g); }
    });
    el("path", { d: all, fill: "none", stroke: "#262731", "stroke-width": RW * .97 }, g); el("path", { d: all, fill: "none", stroke: "#2e303c", "stroke-width": RW * .6 }, g);
    el("path", { d: all, fill: "none", stroke: "#e9e6da", "stroke-width": RW * .035, "stroke-dasharray": `${RW * .32} ${RW * .36}`, opacity: .8 }, g);
    for (const q of [home() + CW * 1.25, H - innerHeight * .4]) { const k = clamp(Math.round(q / STEP), 0, n), m = 8, c = RW * .94 / m; for (let a = 0; a < m; a++) for (let b = 0; b < 2; b++) el("rect", { x: X[k] - RW * .47 + a * c, y: k * STEP + b * c, width: c, height: c, fill: (a + b) % 2 ? "#15151c" : "#f5f2ea" }, g); }
    // tyre marks of the whole drive; the box above them only opens as far as the car has come
    bits = []; for (let t0 = 0; t0 < H; t0 += 600) { const box = document.createElement("div"); box.className = "bit"; box.style.top = t0 + "px"; skids.append(box); bits.push(box); const w = el("svg", { width: W, height: 600, viewBox: `0 ${t0} ${W} 600` }, box); for (const side of [-1, 1]) { let d = "", on = false; for (let i = Math.max(0, Math.floor(t0 / STEP) - 20); i <= Math.min(n, (t0 + 600) / STEP + 20); i++) { const hot = Math.abs(B[i]) > .2; if (hot) { const a = A[i] + B[i], fx = Math.cos(a), fy = Math.sin(a); d += (on ? "L" : "M") + (X[i] - fx * CW * .6 - fy * side * CW * .36).toFixed(1) + " " + (i * STEP - fy * CW * .6 + fx * side * CW * .36).toFixed(1); } on = hot; } el("path", { d, fill: "none", stroke: "#08080c", "stroke-width": CW * .17, opacity: .62, "stroke-linejoin": "round" }, w); } }
  }
  const home = () => innerHeight * .56, goal = () => { const all = document.documentElement.scrollHeight - innerHeight, f = clamp(scrollY / Math.max(1, all), 0, 1); return clamp(scrollY + home() + f * innerHeight * .04, 0, H - innerHeight * .2); };
  const at = (a, q) => { const i = clamp(q / STEP, 0, a.length - 1.001), k = Math.floor(i); return a[k] + (a[k + 1] - a[k]) * (i - k); };
  function place() {
    const a = at(A, y) + at(B, y) + spin; car.style.transform = `translate(${at(X, y) - CW / 2}px, ${y - CW}px) rotate(${a + Math.PI / 2}rad)`;
    if (y > far) { far = y; const b = Math.floor(far / 600); for (; done < b; done++) bits[done].style.height = "600px"; if (bits[b]) bits[b].style.height = far - b * 600 + "px"; const m = Math.round(at(D, far)); if (metres.textContent !== m + "") metres.textContent = m; total.textContent = far > H - innerHeight * .75 ? `You drifted ${m} metres down this page.` : plain; }
  }
  function puff(x, q, big = 1) {
    const e = puffs.children[puffI++ % puffs.children.length], dx = (Math.random() - .5) * 40; e.getAnimations().forEach(a => a.cancel());
    e.animate([{ transform: `translate(${x}px, ${q}px) scale(${.35 * big})`, opacity: .9 }, { transform: `translate(${x + dx}px, ${q - 26}px) scale(${1.7 * big})`, opacity: 0 }], { duration: 1100, easing: "ease-out" });
  }
  function rear(s) { const a = at(A, y) + at(B, y) + spin, fx = Math.cos(a), fy = Math.sin(a); return [at(X, y) - fx * CW * .7 - fy * s * CW * .36, y - fy * CW * .7 + fx * s * CW * .36]; }
  function tick(now) {
    run = 0; if (window.quiet()) { y = goal(); v = 0; spin = 0; place(); return; } const dt = last ? Math.min(.04, (now - last) / 1000) : .016; last = now;
    const g = goal(), old = y, n = Math.ceil(dt / .008), h = dt / n; for (let i = 0; i < n; i++) { v += (64 * (g - y) - 15 * v) * h; y += v * h; } y = clamp(y, scrollY + 40, Math.max(scrollY + 41, scrollY + innerHeight - 110)); y = clamp(y, 0, H - 1);
    lastPuff += Math.abs(y - old) * Math.hypot(1, 1 / Math.tan(at(A, y)) || 0); if (lastPuff > CW * .5 && Math.abs(at(B, y)) > .2 && v > 60) { lastPuff = 0; puff(...rear(-1), CW / 60); puff(...rear(1), CW / 60); }
    place(); if (Math.abs(g - y) > .3 || Math.abs(v) > 2) run = requestAnimationFrame(tick); else last = 0;
  }
  const go = () => { if (!run) run = requestAnimationFrame(tick); };
  for (let i = 0; i < 26; i++) { const e = document.createElement("i"); e.className = "puff"; puffs.append(e); }
  car.addEventListener("click", () => { if (window.quiet() || spin) return; const t0 = performance.now(); let k = 0; const turn = now => { const t = clamp((now - t0) / 1300, 0, 1); spin = (1 - (1 - t) ** 2.4) * 4 * Math.PI; if (t >= 1 || window.quiet()) { spin = 0; place(); return; } if (k++ % 4 === 0) puff(...rear(k % 8 ? 1 : -1), CW / 50); place(); requestAnimationFrame(turn); }; requestAnimationFrame(turn); });
  const pick = () => { document.body.style.setProperty("--c", document.querySelector("[name=paint]:checked").value); car.style.setProperty("--b", document.querySelector("[name=body]:checked").value); };
  document.querySelectorAll(".pick input").forEach(i => i.addEventListener("change", () => { pick(); if (!window.quiet()) window.hop(car.lastElementChild, 6, 320); })); pick();
  addEventListener("scroll", go, { passive: true }); $("still").addEventListener("click", go); let wait = 0; new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(() => { if (main.clientWidth !== W || main.offsetHeight !== H) { far = 0; y = 0; build(); } }, 60); }).observe(main); build(); window.__drift = { get y() { return y; }, get X() { return X; }, get B() { return B; }, goal };

  /* ---------- the small track: one finger */
  const cv = $("lap"), c = cv.getContext("2d"), say = $("say"), img = new Image(); img.src = "../img/drift/cars.webp";
  const raw = document.querySelectorAll(".tracks path")[11].getAttribute("d").slice(1).split(/[LZ]/).filter(Boolean).map(p => p.split(" ").map(Number)), cl = raw.concat([raw[0]]), T = []; let L = 0;
  { const s = [0]; for (let i = 1; i < cl.length; i++) s.push(s[i - 1] + Math.hypot(cl[i][0] - cl[i - 1][0], cl[i][1] - cl[i - 1][1])); L = s[s.length - 1]; let j = 0; for (let i = 0; i < 480; i++) { const d = i / 480 * L; while (s[j + 1] < d) j++; const f = (d - s[j]) / (s[j + 1] - s[j]); T.push([cl[j][0] + (cl[j + 1][0] - cl[j][0]) * f, cl[j][1] + (cl[j + 1][1] - cl[j][1]) * f]); } }
  for (let r = 0; r < 3; r++) { const o = T.map(p => p.slice()); T.forEach((p, i) => [0, 1].forEach(k => { p[k] = (o[(i + 479) % 480][k] + o[i][k] * 2 + o[(i + 1) % 480][k]) / 4; })); }
  const dir = T.map((p, i) => { const a = T[(i + 478) % 480], b = T[(i + 2) % 480]; return Math.atan2(b[1] - a[1], b[0] - a[0]); }), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)); let bend = dir.map((a, i) => wrap(dir[(i + 6) % 480] - dir[(i + 474) % 480]) / (12 * L / 480)); bend = bend.map((_, i) => { let s = 0; for (let k = -7; k <= 7; k++) s += bend[(i + k + 480) % 480]; return s / 15; });
  const TIGHT = .05, g = { d: 0, v: 20, hold: false, ang: 0, held: 0, pts: 0, mult: 1, turbo: 0, t: 0, started: false, best: 0, marks: [], fog: [], note: "", noteT: 0, inBend: 0, good: 0 }; let seen = false, loop = 0, lt = 0; g.L = L; g.bend = bend; window.__lap = g;
  function press(on) { if (on === g.hold) return; g.hold = on; if (on && !g.started) { g.started = true; g.d = 0; g.t = g.pts = g.inBend = g.good = 0; g.mult = 1; say.textContent = "Hold in the bends, let go on the straights."; } if (!on) { const i = Math.floor(g.d / L * 480) % 480; if (g.held > .6 && Math.abs(bend[i]) < TIGHT * 1.5) { g.turbo = .9; note("TURBO"); } g.held = 0; } if (!loop) { lt = 0; loop = requestAnimationFrame(lapTick); } }
  const note = t => { g.note = t; g.noteT = 1; };
  function lapStep(dt) {
    const i = Math.floor(g.d / L * 480) % 480, k = bend[i], tight = Math.abs(k) > TIGHT; g.turbo = Math.max(0, g.turbo - dt); g.noteT = Math.max(0, g.noteT - dt);
    const top = (tight ? g.hold ? 30 : 20 : g.hold ? 17 : 38) + (g.turbo ? 16 : 0); g.v += (top - g.v) * (1 - Math.exp(-(top > g.v ? 1.6 : 3.2) * dt)); const want = g.hold ? tight ? clamp(k * 9, -1, 1) * .5 + Math.sign(k) * .3 : .12 * Math.sin(g.t * 9) : 0; g.ang += (want - g.ang) * (1 - Math.exp(-7 * dt));
    if (tight) { g.inBend += dt; if (g.hold) { g.held += dt; g.good += dt; g.mult = Math.min(10, g.mult + dt * 1.1); g.pts += g.v * g.mult * dt * 4; } } else if (g.hold) g.mult = Math.max(1, g.mult - dt * 4);
    g.t += dt; g.d += g.v * dt; if (g.hold && Math.abs(g.ang) > .15) { g.marks.push([g.d % L, g.ang]); if (g.marks.length > 900) g.marks.shift(); if (!window.quiet() && Math.random() < dt * 30) g.fog.push({ d: g.d % L, a: 1, r: Math.random() * 6 }); } g.fog.forEach(f => { f.a -= dt * 1.1; }); g.fog = g.fog.filter(f => f.a > 0);
    if (g.d >= L) { g.d -= L; if (g.started) { const p = Math.round(g.pts), q = Math.round(g.good / Math.max(.1, g.inBend) * 100), first = !g.best; if (p > 0) say.textContent = `${p} points in ${g.t.toFixed(1)} seconds, ${q}% of the bends sideways.` + (p > g.best && !first ? " That is your best lap." : ""); g.best = Math.max(g.best, p); } g.t = g.pts = g.inBend = g.good = 0; g.mult = 1; }
  }
  function lapDraw() {
    const w = cv.clientWidth, r = Math.min(2, devicePixelRatio || 1), pw = Math.round(w * r), ph = Math.round(w * .75 * r); if (!w) return; if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; } const u = pw / 128; c.setTransform(u, 0, 0, u, 14 * u, -3 * u); c.clearRect(-14, 3, 128, 96); c.lineJoin = "round";
    const path = () => { c.beginPath(); T.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }; path(); c.strokeStyle = "#f3efe6"; c.lineWidth = 11.6; c.stroke(); c.setLineDash([2, 2]); c.strokeStyle = "#d3262c"; c.stroke(); c.setLineDash([]); c.strokeStyle = "#2b2d38"; c.lineWidth = 10; c.stroke();
    const spot = d => { const f = d / L * 480, i = Math.floor(f) % 480, n = (i + 1) % 480, q = f - Math.floor(f); return [T[i][0] + (T[n][0] - T[i][0]) * q, T[i][1] + (T[n][1] - T[i][1]) * q, dir[i] + wrap(dir[n] - dir[i]) * q]; };
    { const [x, y0, a] = spot(0); c.save(); c.translate(x, y0); c.rotate(a); for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? "#15151c" : "#f5f2ea"; c.fillRect(j * 1.2, -4.8 + i * 1.2, 1.2, 1.2); } c.restore(); }
    c.fillStyle = "rgba(8,8,12,.5)"; for (const [d, b] of g.marks) { const [x, y0, a] = spot(d), q = a + b; for (const s of [-1, 1]) { c.beginPath(); c.arc(x - Math.cos(q) * 2.2 - Math.sin(q) * s * 1.2, y0 - Math.sin(q) * 2.2 + Math.cos(q) * s * 1.2, .38, 0, 7); c.fill(); } }
    for (const f of g.fog) { const [x, y0, a] = spot(f.d); c.fillStyle = `rgba(255,235,240,${f.a * .35})`; c.beginPath(); c.arc(x - Math.cos(a) * 3 + Math.cos(f.r), y0 - Math.sin(a) * 3 + Math.sin(f.r), 1.4 + (1 - f.a) * 3.4, 0, 7); c.fill(); }
    const [x, y0, a] = spot(g.d % L), body = +getComputedStyle(car).getPropertyValue("--b"), paint = +document.body.style.getPropertyValue("--c"); c.save(); c.translate(x, y0); c.rotate(a + g.ang + Math.PI / 2); if (g.turbo) { c.fillStyle = "#6fe3ff"; c.beginPath(); c.moveTo(-1, 3.4); c.lineTo(1, 3.4); c.lineTo(0, 4.6 + Math.random() * 3); c.fill(); } if (img.complete) c.drawImage(img, paint * 160, body * 320, 160, 320, -1.9, -3.8, 3.8, 7.6); c.restore();
    c.fillStyle = "#fff"; c.font = "900 6px Lato, sans-serif"; c.textAlign = "left"; c.fillText(Math.round(g.pts), -10, 12); if (g.mult > 1.4) { c.fillStyle = "#ffb52e"; c.fillText("x" + Math.floor(g.mult), -10, 19); } if (g.noteT) { c.globalAlpha = Math.min(1, g.noteT * 2); c.fillStyle = "#6fe3ff"; c.textAlign = "center"; c.fillText(g.note, x, y0 - 7); c.globalAlpha = 1; }
  }
  function lapTick(now) { loop = 0; const dt = lt ? Math.min(.04, (now - lt) / 1000) : .016; lt = now; if (!window.quiet() || g.hold) lapStep(dt); lapDraw(); if (seen && (!window.quiet() || g.hold)) loop = requestAnimationFrame(lapTick); }
  new IntersectionObserver(es => { seen = es[0].isIntersecting; if (!seen) press(false); if (seen && !loop) { lt = 0; loop = requestAnimationFrame(lapTick); } }).observe(cv); img.onload = lapDraw; $("still").addEventListener("click", () => { if (seen && !loop) { lt = 0; loop = requestAnimationFrame(lapTick); } });
  cv.addEventListener("pointerdown", e => { press(true); }); ["pointerup", "pointercancel"].forEach(n => addEventListener(n, () => press(false))); addEventListener("blur", () => press(false)); cv.addEventListener("contextmenu", e => e.preventDefault());
  cv.addEventListener("keydown", e => { if (e.key === " ") { e.preventDefault(); press(true); } }); cv.addEventListener("keyup", e => { if (e.key === " ") press(false); }); cv.addEventListener("blur", () => press(false));
})();
