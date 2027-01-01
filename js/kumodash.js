// Kumo Dash page: scrolling down runs Kumo to the right, through the eight chapters of the game. Scenery on one canvas, words, videos and giants in the page itself.
(() => {
  const $ = s => document.querySelector(s), run = $("#run"), stage = $("#stage"), cv = $("#world"), fv = $("#front"), back2 = cv.getContext("2d"), front = fv.getContext("2d"), zones = [...document.querySelectorAll(".zone")], D = window.KUMO, root = document.documentElement;
  let g = back2; const img = {}, load = (k, s) => { const i = new Image(); i.src = s; img[k] = i; i.onload = () => { dirty = true; }; }; let dirty = true;
  load("kumo", "../../img/kumo/kumo.webp"); load("props", "../../img/kumo/props.webp");
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), blend = (a, b, t) => { a = hex(a); b = hex(b); return `rgb(${a.map((v, i) => Math.round(mix(v, b[i], t)))})`; };
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  // sky above, sky below, far hills, ground, edge of the ground, seams
  const Z = [
    { sky: ["#8f7fc4", "#ffd9b0"], far: "#9d7fa8", g: "#8d8796", e: "#b9b2bd", s: "#6a6475", set: ["Sakura", "PostLantern", "Sakura"], fly: "#ffb7d2", hop: ["Barrel", "Fence"] },
    { sky: ["#3f8fc9", "#ffe3ad"], far: "#b98a5d", g: "#a8713f", e: "#d9a465", s: "#7a4c26", set: ["MarketStand", "Cart", "PostLantern"], fly: "#fff0c0", hop: ["Crate", "Noren"] },
    { sky: ["#b2567e", "#ffc59c"], far: "#7c4a72", g: "#3f4763", e: "#7f8bb0", s: "#2a3048", set: ["Chimney", "Plant", "Chimney"], fly: "#ffe3cf", hop: ["Barrel", "Laundry"] },
    { sky: ["#2f8a74", "#dff0a6"], far: "#3f8a5a", g: "#4b7a34", e: "#8fc24f", s: "#355a25", set: ["Bamboo", "Bamboo", "Bamboo"], fly: "#d6ef8a", hop: ["Log", "BambooArch"] },
    { sky: ["#5f9fd6", "#eaf6ff"], far: "#a9c8e4", g: "#d7e8f6", e: "#ffffff", s: "#a9c6e0", set: ["Pine", "SnowDrift", "Pine"], fly: "#ffffff", hop: ["Boulder", "IceCrystals"] },
    { sky: ["#1b1247", "#5b3a91"], far: "#2c1e63", g: "#39336f", e: "#6d63b4", s: "#272253", set: ["PostLantern", "Komainu", "PostLantern"], fly: "#ffb65c", hop: ["Fence", "BigLantern"] },
    { sky: ["#e08a4f", "#ffe9a8"], far: "#9fae4a", g: "#7f9a2f", e: "#d9cf57", s: "#5d7321", set: ["Bushes", "Plant", "Bushes"], fly: "#fff3a8", hop: ["Log", "FruitBaskets"] },
    { sky: ["#8d86d6", "#ffe4ea"], far: "#cdbfe6", g: "#a3342e", e: "#ffcf5a", s: "#7a201e", set: ["Pagoda", "Sakura", "Pagoda"], fly: "#ffffff", hop: ["RedRail", "GoldGate"] }];
  const SLIDE = new Set(["Laundry", "Noren", "GoldGate", "BambooArch", "BigLantern"]), TALL = { Sakura: 2.5, PostLantern: 1.35, MarketStand: 1.7, Cart: 1.15, Chimney: 1.5, Plant: .7, Bamboo: 3.3, SnowDrift: .6, Komainu: 1.25, Bushes: .75, Pagoda: 3.1, Barrel: .62, Fence: .6, Crate: .62, Log: .52, Boulder: .62, IceCrystals: .68, FruitBaskets: .6, RedRail: .55, Laundry: 1.42, Noren: 1.35, GoldGate: 1.5, Scroll: .3, BambooArch: 1.5, BigLantern: .95, Torii: 3, Onigiri: .3, Shuriken: .3, Moon: .62 };
  let W = 0, H = 0, R = 1, L = 0, X0 = 0, all = 0, gy = 0, U = 0, rx = 0, top = 0, cam = 0, last = 0, dir = 1, moved = -1e9, spoils = 0, seals = 0, go = false, catchX = 0, items = [], sets = [], hops = [], fars = [], bits = [], stars = [], leap = -1e9, toss = -1e9, lit = 0;

  // a far strip for each chapter, painted once and repeated
  function farTile(i) {
    const c = document.createElement("canvas"), w = c.width = 1200, h = c.height = 360, q = c.getContext("2d"), r = n => { const s = Math.sin(n * 127.1 + i * 311.7) * 43758.5; return s - Math.floor(s); };
    for (let k = 0; k < 2; k++) {
      q.globalAlpha = k ? 1 : .5; q.fillStyle = Z[i].far; q.beginPath(); q.moveTo(0, h);
      if (i === 0 || i === 1 || i === 2 || i === 5) for (let x = 0, n = 0; x < w; n++) {   // roofs of the town
        const b = Math.min(w - x, 90 + r(n + k * 50) * 90), y = h - 70 - (1 - k) * 90 - r(n + 9 + k * 50) * 70; q.lineTo(x + 8, h); q.lineTo(x + 8, y); q.lineTo(x - 6, y + 4); q.quadraticCurveTo(x + b * .25, y - 8, x + b * .36, y - 34); q.lineTo(x + b * .64, y - 34); q.quadraticCurveTo(x + b * .75, y - 8, x + b + 6, y + 4); q.lineTo(x + b - 8, y); q.lineTo(x + b - 8, h); x += b;
      } else for (let x = 0; x <= w; x += 8) { const t = x / w * Math.PI * 2, a = i === 4 ? Math.abs(Math.sin(t * 2 + k)) * 120 + Math.abs(Math.sin(t * 5)) * 34 : i === 7 ? 40 + Math.abs(Math.sin(t * 4 + k)) * 46 : 60 + Math.sin(t * 2 + k * 2) * 36 + Math.sin(t * 3) * 16; q.lineTo(x, h - 50 - (1 - k) * 60 - a); }
      q.lineTo(w, h); q.fill();
    }
    if (i === 5) { q.globalAlpha = .9; q.fillStyle = "#ffca6a"; for (let n = 0; n < 34; n++) q.fillRect(r(n + 200) * w, h - 20 - r(n + 300) * 80, 7, 9); }
    return c;
  }
  function layout() {
    go = !calm.matches && innerHeight > 430; root.classList.toggle("go", go); if (!go) return;
    W = stage.clientWidth; H = stage.clientHeight; R = Math.min(2, devicePixelRatio || 1); cv.width = W * R; cv.height = H * R; fv.width = W * R; fv.height = H * R;
    const small = W < 821; U = small ? clamp(H * .125, 78, 108) : clamp(H * .15, 96, 150); gy = H * (small ? .87 : .84); rx = W * (small ? .2 : .26); L = small ? Math.max(W * 1.95, 740) : Math.max(W * 1.12, 1280); X0 = W * (small ? 1.05 : .95); all = X0 + 8 * L;
    run.style.height = all - W + H + "px"; top = run.offsetTop; stage.style.setProperty("--ground", H - gy + "px"); stage.style.setProperty("--len", L + "px");
    zones.forEach((z, i) => { z.at = X0 + i * L; }); catchX = X0 + 3.86 * L; hops = []; sets = []; const old = items; items = [];
    const gap = Math.max(U * 5, 520);
    for (let i = 0; i < 8; i++) {
      const n = Math.max(1, Math.floor((L - U * 3) / gap)); for (let k = 0; k < n; k++) { const x = X0 + i * L + U * 2.6 + (L - U * 4.4) * (k + .5) / n; if (i === 3 && x > catchX - U * 3.5 || x > all - W + rx - U * 1.6) continue; hops.push({ x, k: Z[i].hop[(k + (small ? i : 0)) % 2] }); }
      const m = Math.ceil(L / (U * 3.1)); for (let k = 0; k < m; k++) sets.push({ x: X0 + i * L + (k + .5) / m * L, k: Z[i].set[k % 3], z: i });
    }
    for (let k = 0; k < Math.ceil(X0 / (U * 3.1)); k++) sets.push({ x: k * U * 3.1 + U * 1.6, k: k ? Z[0].set[k % 3] : "PostLantern", z: 0 });
    hops.forEach(h => { const s = SLIDE.has(h.k); for (let j = -2; j <= 2; j++) items.push({ x: h.x + j * U * .5, y: s ? U * .28 : arc(j * U * .5) + U * .5 }); });
    items.forEach((it, j) => { it.got = old[j] ? old[j].got : false; });
    if (!fars.length) fars = Z.map((_, i) => farTile(i)); dirty = true;
  }
  const SP = () => U * 1.45, arc = d => { const t = d / SP(); return Math.abs(t) >= 1 ? 0 : U * 1.12 * (1 - t * t); };
  function sprite(k, x, y, h, o = {}) {   // foot in the middle at x, y
    const s = D.props[k]; if (!s || !img.props.naturalWidth) return; const w = h * s[2] / s[3]; g.save(); g.translate(x, y); if (o.r) { g.translate(0, -h / 2); g.rotate(o.r); g.translate(0, h / 2); } if (o.a != null) g.globalAlpha = o.a; g.drawImage(img.props, s[0], s[1], s[2], s[3], -w / 2, -h, w, h); g.restore();
  }
  function actor(act, f, x, y, flip, scale = 1) {
    const a = D.acts[act]; if (!a || !img.kumo.naturalWidth) return; f = clamp(Math.floor(f), 0, a.n - 1); const c = D.cell, n = a.at + f, k = U * scale / D.tall; g.save(); g.translate(x, y); if (flip) g.scale(-1, 1); g.drawImage(img.kumo, n % D.cols * c, Math.floor(n / D.cols) * c, c, c, -c * k / 2, -D.foot[n] * k, c * k, c * k); g.restore();
  }
  function star(x, y, r, a) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = "#f4f6ff"; g.strokeStyle = "#2a1030"; g.lineWidth = 2.5; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, k = i % 2 ? r * .36 : r; g.lineTo(Math.cos(q) * k, Math.sin(q) * k); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#c62f27"; g.beginPath(); g.arc(0, 0, r * .17, 0, 7); g.fill(); g.restore(); }
  function pine(x, y, h) { g.fillStyle = "#6b4a35"; g.fillRect(x - h * .04, y - h * .16, h * .08, h * .16); for (let i = 0; i < 3; i++) { const b = y - h * (.12 + i * .25), w = h * (.3 - i * .07); g.fillStyle = "#2f7a68"; g.beginPath(); g.moveTo(x - w, b); g.lineTo(x, b - h * .42); g.lineTo(x + w, b); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(x - w * .5, b - h * .21); g.lineTo(x, b - h * .42); g.lineTo(x + w * .5, b - h * .21); g.quadraticCurveTo(x, b - h * .15, x - w * .5, b - h * .21); g.fill(); } }
  function ground(i, a, b) {
    const z = Z[i], h = H - gy; if (b <= 0 || a >= W) return; const l = Math.max(a, 0), r = Math.min(b, W); g.save(); g.beginPath(); g.rect(l, gy - 12, r - l, h + 12); g.clip(); g.fillStyle = z.g; g.fillRect(l, gy, r - l, h); g.fillStyle = g.strokeStyle = z.s; g.lineWidth = 3;
    const step = i === 2 ? 46 : i === 7 || i === 1 ? 120 : 150; for (let x = a + Math.floor((l - a) / step) * step; x < r + step; x += step) {
      if (i === 2) { g.beginPath(); for (let y = 0; y < 3; y++) { g.moveTo(x + y % 2 * 23 + 46, gy + 14 + y * 30); g.arc(x + y % 2 * 23 + 23, gy + 14 + y * 30, 23, 0, Math.PI); } g.stroke(); }
      else if (i === 0 || i === 5) { g.fillRect(x, gy, 3, 44); g.fillRect(x + 70, gy + 44, 3, 60); g.fillRect(x, gy + 44, step, 3); }
      else if (i === 1 || i === 7) { g.fillRect(x, gy, 3, h); g.fillRect(x + 12, gy + 20, 5, 5); g.fillRect(x + step - 14, gy + 20, 5, 5); }
      else { g.beginPath(); g.ellipse(x + 50, gy + 42, 34, 7, 0, 0, 7); g.ellipse(x + 118, gy + 78, 24, 5, 0, 0, 7); g.fill(); }
    }
    g.fillStyle = z.e; g.fillRect(l, gy, r - l, 11); if (i === 3 || i === 6) { g.beginPath(); for (let x = a + Math.floor((l - a) / 17) * 17; x < r + 17; x += 17) { g.moveTo(x, gy + 2); g.lineTo(x + 5, gy - 9); g.lineTo(x + 9, gy + 2); } g.fill(); } g.restore();
  }
  function puff(x, y, n, col, v = 3) { if (window.quiet()) return; for (let i = 0; i < n; i++) { const a = Math.random() * 7; bits.push({ x, y, u: Math.cos(a) * v * (.4 + Math.random()), v: Math.sin(a) * v * (.4 + Math.random()) - 1, r: 5 + Math.random() * 12, l: 1, c: col }); } }

  function draw(t) {
    const fast = Math.min(2.5, (t - (draw.t || t)) / 16.7); draw.t = t; const quiet = window.quiet(), d = cam - last; if (Math.abs(d) > .3) { dir = d > 0 ? 1 : -1; moved = t; } last = cam;
    const kx = cam + rx, zf = clamp((cam + W * .5 - X0) / L, 0, 7.999), zi = Math.floor(zf), fr = zf - zi, w = fr > .86 && zi < 7 ? (fr - .86) / .28 : fr < .14 && zi > 0 ? .5 + fr / .28 : fr < .14 ? 1 : 0, A = fr > .5 || zi === 0 ? zi : zi - 1, B = fr > .5 ? Math.min(7, zi + 1) : zi, m = A === B ? 0 : fr > .5 ? w : fr < .14 ? w : 1;
    g.setTransform(R, 0, 0, R, 0, 0); g.globalAlpha = 1; const sk = g.createLinearGradient(0, 0, 0, gy); sk.addColorStop(0, blend(Z[A].sky[0], Z[B].sky[0], m)); sk.addColorStop(1, blend(Z[A].sky[1], Z[B].sky[1], m)); g.fillStyle = sk; g.fillRect(0, 0, W, gy + 2);
    const sx = W * .78 - cam * .012, sy = H * .2; g.fillStyle = blend(["#fff2cf", "#fff8d8", "#ffdfae", "#fbffd6", "#ffffff", "#fff3c4", "#fff6cf", "#ffffff"][A], ["#fff2cf", "#fff8d8", "#ffdfae", "#fbffd6", "#ffffff", "#fff3c4", "#fff6cf", "#ffffff"][B], m); g.globalAlpha = .9; g.beginPath(); g.arc(sx, sy, U * .55, 0, 7); g.fill(); g.globalAlpha = .18; g.beginPath(); g.arc(sx, sy, U * .95, 0, 7); g.fill();
    const fh = H * .44, fw = fh / 360 * 1200; for (const [i, a] of A === B ? [[A, 1]] : [[A, 1 - m], [B, m]]) { if (a <= 0) continue; g.globalAlpha = a * .8; for (let x = -((cam * .28) % fw); x < W; x += fw) g.drawImage(fars[i], x, gy - fh + 4, fw + 1, fh); } g.globalAlpha = 1;
    for (const s of sets) { const x = s.x - cam; if (x < -U * 3 || x > W + U * 3) continue; if (s.k === "Pine") pine(x, gy + 3, U * (2 + Math.sin(s.x) * .5)); else sprite(s.k, x, gy + 3, U * TALL[s.k] * (1 + Math.sin(s.x * 3) * .12)); }
    ground(0, -cam, X0 + L - cam); for (let i = 1; i < 8; i++) ground(i, X0 + i * L - cam, X0 + (i + 1) * L - cam + (i === 7 ? 400 : 0));
    for (let i = 1; i < 8; i++) { const x = X0 + i * L - cam; if (x > -U * 3 && x < W + U * 3) sprite("Torii", x, gy + 6, U * TALL.Torii); }

    // what lies on the way
    for (const h of hops) { const x = h.x - cam; if (x < -U * 2 || x > W + U * 2) continue; sprite(h.k, x, h.k === "BigLantern" ? gy - U * .78 : gy + 4, U * TALL[h.k], h.k === "Barrel" ? { r: -x / (U * .31) } : h.k === "BigLantern" ? { r: quiet ? 0 : Math.sin(t / 500) * .08 } : {}); if (h.k === "BigLantern") { g.fillStyle = "#1b1438"; g.fillRect(x - 2, 0, 4, gy - U * 1.7); } }
    for (const it of items) { if (!it.got && kx > it.x - 6) { it.got = true; spoils++; $("#rice").textContent = spoils; puff(it.x, gy - it.y, 4, "#fff6d8", 2); } const x = it.x - cam; if (!it.got && x > -40 && x < W + 40) sprite("Onigiri", x, gy - it.y + U * .15 + (quiet ? 0 : Math.sin(t / 260 + it.x) * 3), U * TALL.Onigiri); }

    // the thief with the Moon Lantern
    const left = catchX - kx, caught = left <= 0; if (left > -U * 9) {
      const gap = clamp(left * .22, 0, Math.min(W * .42, U * 5)) + U * .75, x = kx + gap - cam, jump = caught ? 0 : Math.max(0, ...hops.map(h => SLIDE.has(h.k) ? 0 : arc(kx + gap - h.x)));
      if (!caught) { const q = g.createRadialGradient(x - U * .3, gy - U * .6 - jump, 0, x - U * .3, gy - U * .6 - jump, U * 1.3); q.addColorStop(0, "rgba(255,206,110,.75)"); q.addColorStop(1, "rgba(255,206,110,0)"); g.fillStyle = q; g.fillRect(x - U * 2, gy - U * 2.2 - jump, U * 4, U * 3); actor("thief", ((kx + gap) / (U * .17)) % D.acts.thief.n, x, gy + 4 - jump, false, 1.08); }
      else { const lx = catchX + U * .75 - cam; const q = g.createRadialGradient(lx, gy - U * .4, 0, lx, gy - U * .4, U * 2); q.addColorStop(0, "rgba(255,216,130,.9)"); q.addColorStop(1, "rgba(255,206,110,0)"); g.fillStyle = q; g.fillRect(lx - U * 2, gy - U * 2.4, U * 4, U * 3.4); sprite("Moon", lx, gy + 2, U * TALL.Moon); }
      if (caught && !lit) { puff(catchX + U * .8, gy - U * .7, 26, "#f3ecff", 6); for (let i = 0; i < 9; i++) bits.push({ x: catchX + U * .8, y: gy - U * .7, u: (Math.random() - .3) * 7, v: -3 - Math.random() * 5, r: 7, l: 1.5, c: "#3a2a5e", f: 1 }); } lit = caught;
    }
    // Kumo runs in front of the giants: second canvas
    g = front; g.setTransform(R, 0, 0, R, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W, H);
    let y = 0, act = "run", f = (kx / (U * .17)) % D.acts.run.n; const near = hops.find(h => Math.abs(kx - h.x) < SP());
    if (f < 0) f += D.acts.run.n; if (near) { const p = (kx - near.x) / SP() * .5 + .5; if (SLIDE.has(near.k)) { act = "slide"; f = p * D.acts.slide.n; } else { act = "jump"; y = arc(kx - near.x); f = p * D.acts.jump.n; } }
    else if (left < U * 1.5 && left > -U * .7) { act = "jump"; f = 8; y = Math.sin(clamp(1 - (left + U * .7) / (U * 2.2), 0, 1) * Math.PI) * U * .4; }
    else if (t - moved > 170) { act = lit && left > -U * 6 ? "cheer" : "idle"; f = quiet ? 0 : (t / (act === "idle" ? 190 : 120)) % D.acts[act].n; }
    const lp = (t - leap) / 620; if (lp < 1 && !near) { y = Math.sin(lp * Math.PI) * U * 1.15; act = "jump"; f = lp * D.acts.jump.n; } else if (t - toss < 320 && !near) { act = "throw"; f = (t - toss) / 320 * D.acts.throw.n; }
    g.fillStyle = "rgba(20,8,30,.28)"; g.beginPath(); g.ellipse(rx, gy + 5, U * (.36 - y / U * .1), U * .06, 0, 0, 7); g.fill(); actor(act, f, rx, gy + 4 - y, dir < 0); draw.y = y; draw.act = act;
    if (act === "run" && !quiet && Math.random() < .25) bits.push({ x: kx - dir * U * .25, y: gy, u: -dir * 1.2, v: -.8, r: 6, l: .6, c: Z[zi].e });

    for (const s of stars) { s.t += fast / 20; const p = Math.min(1, s.t), q = s.e.getBoundingClientRect(), o = stage.getBoundingClientRect(), ex = q.left + q.width / 2 - o.left, ey = q.top + q.height * .45 - o.top; star(mix(s.x, ex, p), mix(s.y, ey, p) - Math.sin(p * 3.14) * U * .5, U * .2, p * 16); if (p >= 1) s.hit(ex + cam, ey); } stars = stars.filter(s => s.t < 1);
    for (const b of bits) { b.x += b.u * fast; b.y += b.v * fast; if (b.f) b.v += .22 * fast; else { b.u *= .95; b.v *= .95; } b.l -= .028 * fast; if (b.l <= 0) continue; g.globalAlpha = Math.min(1, b.l); g.fillStyle = b.c; g.beginPath(); if (b.f) g.ellipse(b.x - cam, b.y, b.r, b.r * .35, b.x / 9, 0, 7); else g.arc(b.x - cam, b.y, b.r * (1.7 - b.l * .7), 0, 7); g.fill(); } bits = bits.filter(b => b.l > 0);
    g = back2; g.fillStyle = Z[zi].fly; g.globalAlpha = .85; const T = quiet ? 0 : t, up = zi === 5; for (let i = 0; i < 26; i++) { const s = .5 + (i * 37 % 10) / 10, fx = ((i * 211.3 - cam * (.3 + s * .5) - T * .02 * s) % (W + 40) + W + 40) % (W + 40) - 20, v = ((i * 97.7 + T * .045 * s) % (gy + 20)), fy = up ? gy - v : v; g.beginPath(); if (zi === 4 || up) g.arc(fx, fy, 2 + s * 2, 0, 7); else g.ellipse(fx, fy, 3 + s * 3, 2 + s, i + T / 700, 0, 7); g.fill(); } g.globalAlpha = 1;
    zones.forEach(z => { const x = z.at - cam, on = x < W + 60 && x > -L - 60; if (on !== z.on) { z.on = on; z.style.visibility = on ? "visible" : "hidden"; } if (on) z.style.transform = `translate3d(${x}px,0,0)`; }); const lead = $("#lead"); lead.style.transform = `translate3d(${-cam}px,0,0)`; lead.style.visibility = cam < W * 1.1 ? "visible" : "hidden";
  }
  let seen = true; new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; }).observe(run); addEventListener("scroll", () => $("#hud").classList.toggle("over", $("#moves").getBoundingClientRect().top < innerHeight * .65), { passive: true });
  function loop(t) { requestAnimationFrame(loop); if (!go || !seen) return; const c = clamp(scrollY - top, 0, all - W); const still = window.quiet() && c === cam && !stars.length && !bits.length && !dirty && t - leap > 700 && t - moved > 300; if (still) return; dirty = false; cam = c; draw(t); }

  // three shuriken for every giant
  document.querySelectorAll(".giant").forEach(b => {
    b.hp = 3; const parts = [...b.querySelectorAll("img")], name = () => parts[b.dataset.form | 0].alt, say = b.closest(".zone").querySelector(".say");
    const hit = (x, y) => {
      b.hp--; if (x != null) puff(x, y, 9, "#ffe08a", 4); b.style.setProperty("--hp", b.hp); window.quiet() || parts[b.dataset.form | 0].animate([{ transform: "none" }, { transform: "translateX(18px) rotate(5deg) scale(.96)", filter: "brightness(1.9)" }, { transform: "translateX(-9px) rotate(-3deg)" }, { transform: "none" }], 320);
      if (b.hp > 0) { say.textContent = b.hp === 1 ? "One more!" : "Two more. It is getting angry."; return; }
      if (x != null) puff(x, y, 22, "#f3ecff", 7); if (parts[1] && !+b.dataset.form) { b.dataset.form = 1; b.hp = 3; b.style.setProperty("--hp", 3); say.textContent = "The Paper Dragon falls, and the Giant Crow rises!"; b.setAttribute("aria-label", "Throw a shuriken at the Giant Crow"); return; }
      b.classList.add("down"); b.disabled = true; seals++; $("#seals").textContent = seals; say.textContent = seals === 4 ? "All four seal pieces are yours." : "Down! You have a piece of the seal."; if (seals === 4) $("#done").textContent = "All four yokai are back behind the seal.";
    };
    b.addEventListener("click", () => { if (b.hp - stars.filter(s => s.e === b).length < 1) return; if (!go) return hit(); toss = performance.now(); stars.push({ x: rx + U * .3, y: gy - U * .7 - (draw.y || 0), e: b, t: 0, hit }); dirty = true; });
  });
  stage.addEventListener("click", e => { if (go && !window.quiet() && !e.target.closest("button,a,.paper") && performance.now() - leap > 620) leap = performance.now(); });
  // keyboard: bring the chapter of the focused thing into view
  stage.addEventListener("focusin", e => { if (!go || !e.target.matches(":focus-visible")) return; stage.scrollLeft = 0; const z = e.target.closest(".zone"), b = e.target.getBoundingClientRect(); if (z && (b.left < 0 || b.right > W)) scrollTo({ top: top + cam + b.left + b.width / 2 - W * .55, behavior: "instant" }); else if (!z && cam > W * .5) scrollTo({ top, behavior: "instant" }); });
  window.__run = { get cam() { return cam; }, get L() { return L; }, get X0() { return X0; }, get all() { return all - W; }, get top() { return top; }, get act() { return draw.act; }, get spoils() { return spoils; }, items: () => items.length };
  addEventListener("resize", () => { const f = all ? (cam - X0) / L : 0, was = go && scrollY > top && scrollY < top + all, w = W; layout(); if (was && go && w !== W) scrollTo({ top: top + X0 + f * L, behavior: "instant" }); }); calm.addEventListener("change", layout); layout(); requestAnimationFrame(loop);

  // ---------- try the moves: three lanes seen from behind
  const tv = $("#lanes"), q = tv.getContext("2d"), P = { lane: 1, x: 1, jump: -9, slide: -9, z: 0, n: 0, hurt: -9, row: [], score: 0, live: false }; window.__lanes = P; let tw = 0, th = 0, tr = 1, vis = false, lt = 0; const text = $("#say"), START = text.textContent;
  new IntersectionObserver(e => { vis = e[e.length - 1].isIntersecting; if (!vis && P.live) { P.live = false; P.row = []; P.lane = 1; tv.classList.remove("live"); text.textContent = START; } }, { threshold: .15 }).observe(tv);
  const KIND = ["hop", "duck", "wall"];
  function add(z) { const k = KIND[P.n++ % 3], l = Math.floor(Math.random() * 3); P.row.push({ z, k, l, rice: (l + 1 + Math.floor(Math.random() * 2)) % 3 }); }
  function reset() { P.row = []; P.z = 0; P.n = 0; P.score = 0; P.live = true; tv.classList.add("live"); for (let i = 1; i < 5; i++) add(6 + i * 9); }
  function move(k) { const t = lt; if (!P.live) { reset(); text.textContent = "Go! Dodge, jump and slide."; } if (k === "l") P.lane = Math.max(0, P.lane - 1); if (k === "r") P.lane = Math.min(2, P.lane + 1); if (k === "u" && t - P.jump > .6) { P.jump = t; P.slide = -9; } if (k === "d" && t - P.slide > .6) { P.slide = t; P.jump = -9; } }
  window.__move = move;
  const KEYS = { ArrowLeft: "l", ArrowRight: "r", ArrowUp: "u", ArrowDown: "d" }; tv.addEventListener("keydown", e => { if (KEYS[e.key]) { e.preventDefault(); move(KEYS[e.key]); } }); document.querySelectorAll(".pad button").forEach(b => b.addEventListener("click", () => move(b.dataset.k)));
  let p0 = null; tv.addEventListener("pointerdown", e => { p0 = [e.clientX, e.clientY]; tv.setPointerCapture(e.pointerId); }); tv.addEventListener("pointermove", e => { if (!p0) return; const a = e.clientX - p0[0], b = e.clientY - p0[1]; if (Math.hypot(a, b) < 26) return; move(Math.abs(a) > Math.abs(b) ? a > 0 ? "r" : "l" : b > 0 ? "d" : "u"); p0 = null; }); tv.addEventListener("pointerup", () => { if (p0 && !P.live) move(); p0 = null; }); tv.addEventListener("pointercancel", () => { p0 = null; });
  function back(act, f, x, y, h) { const a = D.acts[act], c = D.cell, n = a.at + clamp(Math.floor(f), 0, a.n - 1), k = h / D.tall; q.drawImage(img.kumo, n % D.cols * c, Math.floor(n / D.cols) * c, c, c, x - c * k / 2, y - D.foot[n] * k, c * k, c * k); }
  function spr(k, x, y, h) { const s = D.props[k], w = h * s[2] / s[3]; q.drawImage(img.props, s[0], s[1], s[2], s[3], x - w / 2, y - h, w, h); }
  function lanes(ms) {
    requestAnimationFrame(lanes); const t = ms / 1000, dt = Math.min(.05, t - lt); if (!vis || !img.kumo.naturalWidth || !img.props.naturalWidth) { lt = t; return; } lt = t; const w = tv.clientWidth, h = tv.clientHeight, r = Math.min(2, devicePixelRatio || 1); if (w !== tw || h !== th || r !== tr) { tw = w; th = h; tr = r; tv.width = w * r; tv.height = h * r; }
    const on = P.live && !root.classList.contains("still"); if (on) P.z += dt * 8.5; P.x += (P.lane - P.x) * Math.min(1, dt * 14); const hy = h * .3, by = h * .88, sp = Math.min(w * .27, 190), at = (l, z) => { const k = 4 / (4 + z); return [w / 2 + (l - 1) * sp * k, hy + (by - hy) * k, k]; };
    q.setTransform(r, 0, 0, r, 0, 0); let s = q.createLinearGradient(0, 0, 0, hy); s.addColorStop(0, "#8d86d6"); s.addColorStop(1, "#ffe4ea"); q.fillStyle = s; q.fillRect(0, 0, w, hy + 1); q.fillStyle = "#cdbfe6"; q.fillRect(0, hy, w, h); q.fillStyle = "#fff"; for (let i = 0; i < 9; i++) { q.beginPath(); q.arc(w * i / 8, hy + 6, 26 + i * 37 % 22, 0, 7); q.fill(); }
    const edge = [-.62, 2.62]; q.fillStyle = "#9a6a48"; q.beginPath(); let a = at(edge[0], 60), b = at(edge[1], 60); q.moveTo(a[0], a[1]); q.lineTo(b[0], b[1]); b = at(edge[1], -2.2); a = at(edge[0], -2.2); q.lineTo(b[0], b[1]); q.lineTo(a[0], a[1]); q.fill();
    q.strokeStyle = "#7d5236"; for (let i = 0; i < 34; i++) { const z = i * 1.6 - P.z % 1.6 - 2; if (z < -2.2) continue; a = at(edge[0], z); b = at(edge[1], z); q.lineWidth = 2.5 * a[2]; q.beginPath(); q.moveTo(a[0], a[1]); q.lineTo(b[0], b[1]); q.stroke(); }
    for (const l of [-.62, .5, 1.5, 2.62]) { a = at(l, 60); b = at(l, -2.2); const o = l < 0 || l > 2, e = o ? 9 : 4; q.fillStyle = o ? "#c62f27" : "#ffcf5a"; q.beginPath(); q.moveTo(a[0], a[1]); q.lineTo(b[0] - e, b[1]); q.lineTo(b[0] + e, b[1]); q.fill(); }
    const jp = (t - P.jump) / .72, sl = (t - P.slide) / .8, air = jp < 1 ? Math.sin(jp * Math.PI) * h * .2 : 0, kh = h * .3, hero = () => { const x = w / 2 + (P.x - 1) * sp; q.fillStyle = "rgba(20,8,30,.3)"; q.beginPath(); q.ellipse(x, by, kh * .22, kh * .05, 0, 0, 7); q.fill(); if (t - P.hurt < .9 && Math.floor(t * 14) % 2) return; const n = D.acts; if (jp < 1) back("bjump", jp * n.bjump.n, x, by + 4 - air, kh); else if (sl < 1) back("bslide", sl * n.bslide.n, x, by + 4, kh); else back("brun", on ? (t * 19) % n.brun.n : 0, x, by + 4, kh); };
    if (!P.live) { q.textAlign = "center"; }
    let drawn = false; for (const o of [...P.row].sort((m, n) => n.z - m.z)) {
      const z = o.z - P.z; if (z < .1 && !drawn) { hero(); drawn = true; } if (z < -2.4 || z > 52) continue; const [x, y, k] = at(o.l, z);
      if (!o.ate) { const c = at(o.rice, z); spr("Onigiri", c[0], c[1] - h * .03 * k, h * .1 * k); if (z < .2 && Math.abs(P.x - o.rice) < .45) { o.ate = true; P.score++; text.textContent = P.score + (P.score === 1 ? " onigiri" : " onigiri") + ". Keep going!"; } }
      const all3 = o.k !== "wall" ? [0, 1, 2] : [o.l, (o.l + (o.rice === (o.l + 1) % 3 ? 2 : 1)) % 3]; for (const l of all3) { const c = at(l, z); if (o.k === "hop") spr("RedRail", c[0], c[1], h * .115 * k); else if (o.k === "wall") spr("Barrel", c[0], c[1], h * .25 * k); } if (o.k === "duck") { const c = at(1, z), W3 = sp * 3.2 * k, top3 = c[1] - h * .42 * k; q.fillStyle = "#c62f27"; q.fillRect(c[0] - W3 / 2, top3, 12 * k, h * .42 * k); q.fillRect(c[0] + W3 / 2 - 12 * k, top3, 12 * k, h * .42 * k); q.fillRect(c[0] - W3 / 2 - 14 * k, top3, W3 + 28 * k, 16 * k); q.fillStyle = "#2b2350"; for (let i = 0; i < 6; i++) q.fillRect(c[0] - W3 / 2 + W3 * (i + .12) / 6, top3 + 16 * k, W3 * .76 / 6, h * .19 * k); }
      if (!o.done && z < .25) { o.done = true; const safe = o.k === "hop" ? air > h * .05 : o.k === "duck" ? sl < 1 : !all3.some(l => Math.abs(P.x - l) < .5); if (!safe) { P.hurt = t; text.textContent = o.k === "hop" ? "Ouch. Swipe up to jump over the rail." : o.k === "duck" ? "Ouch. Swipe down to slide under the gate." : "Ouch. Swipe sideways around the barrels."; } }
    } if (!drawn) hero();
    if (on) { P.row = P.row.filter(o => o.z - P.z > -2.4); while (P.row.length < 5) add(P.row.length ? P.row[P.row.length - 1].z + 9 : P.z + 20); }
  }
  requestAnimationFrame(lanes);
})();
