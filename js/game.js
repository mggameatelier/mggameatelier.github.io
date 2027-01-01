// Shared by the pages of the single games: videos play while they are on screen, one button stops all motion, and scrolling rolls the ball along the road.
(() => {
  const root = document.documentElement; root.classList.remove("nojs");
  const calm = matchMedia("(prefers-reduced-motion: reduce)"); let still = false; const quiet = () => still || calm.matches; window.quiet = quiet;
  const stopped = new WeakSet(), near = new Set(), eye = new IntersectionObserver(es => es.forEach(({ target: p, isIntersecting: i }) => {
    const v = p.querySelector("video"); if (i) { near.add(v); if (!quiet() && !stopped.has(v)) v.play().catch(() => {}); } else { near.delete(v); v.pause(); }
  }), { threshold: .3 });
  document.querySelectorAll(".play").forEach(p => {
    const v = p.querySelector("video"); v.addEventListener("play", () => p.classList.add("playing")); v.addEventListener("pause", () => p.classList.remove("playing"));
    p.querySelector(".pp").addEventListener("click", () => { if (v.paused) { stopped.delete(v); v.play(); } else { stopped.add(v); v.pause(); } }); eye.observe(p);
  });
  const sb = document.getElementById("still"); sb.hidden = calm.matches; calm.addEventListener("change", () => { sb.hidden = calm.matches; });
  sb.addEventListener("click", () => {
    still = !still; root.classList.toggle("still", still); sb.textContent = still ? "Play motion" : "Pause motion";
    near.forEach(v => { if (still) v.pause(); else if (!stopped.has(v)) v.play().catch(() => {}); });
  });

  // a hit, a jump: squash, fly, land
  window.hop = (e, h = 60, ms = 560) => quiet() || e.animate([
    { transform: "none", easing: "ease-out" }, { transform: "scale(1.15, .82)", offset: .13, easing: "cubic-bezier(.33,.67,.67,1)" }, { transform: `translateY(${-h}px) scale(.95, 1.06)`, offset: .47, easing: "cubic-bezier(.33,0,.67,.33)" },
    { transform: "scale(.96, 1.05)", offset: .78, easing: "ease-out" }, { transform: "scale(1.12, .87)", offset: .86, easing: "ease-in-out" }, { transform: "none" }], ms);

  const road = document.getElementById("road"); if (!road) return;
  const ride = road.querySelector(".ride"), ball = document.getElementById("roller"), loot = [...road.querySelectorAll(".loot")], parts = [...document.querySelectorAll("[data-season]")].filter(e => e.tagName === "SECTION");
  let W = 0, now = "", busy = false;
  // the treasures lie at even distances; between two of them the ball moves in step with the page
  const where = f => { const k = [0, ...loot.map(l => l.at), 1.0001]; let i = 0; while (i < k.length - 2 && f >= k[i + 1]) i++; return ((i + (f - k[i]) / Math.max(.0001, k[i + 1] - k[i])) / (k.length - 1)) * (W - (W < 821 ? 130 : 230)) + 12; };
  function place() {
    W = road.clientWidth; const all = document.documentElement.scrollHeight - innerHeight;
    loot.forEach(l => { const s = parts.find(p => p.dataset.season === l.dataset.season), y = s.offsetTop + s.offsetHeight * .55 - innerHeight / 2; l.at = Math.min(1, y / all); });
    loot.forEach(l => { l.style.transform = `translateX(${where(l.at) + 12}px)`; });
    roll();
  }
  function roll() {
    busy = false; const all = document.documentElement.scrollHeight - innerHeight, f = Math.max(0, Math.min(1, scrollY / all)), x = where(f), mid = innerHeight * .6;
    ride.style.transform = `translateX(${x}px)`;
    const s = (parts.find(p => { const b = p.getBoundingClientRect(); return b.top <= mid && b.bottom > mid; }) || { dataset: { season: "plain" } }).dataset.season, slides = s === "winter" || s === "summer";
    if (!slides) { const k = ((Math.round(x / 32 / (2 * Math.PI) * 24) % 24) + 24) % 24; ball.style.backgroundPositionX = k / 23 * 100 + "%"; }
    if (s !== now) { road.className = "road " + s; if (now) window.hop(ball, 34, 420); now = s; }
    loot.forEach(l => l.classList.toggle("got", f >= l.at - .004));
  }
  addEventListener("scroll", () => { if (!busy) { busy = true; requestAnimationFrame(roll); } }, { passive: true });
  addEventListener("resize", place); addEventListener("load", place); place();
  ball.addEventListener("click", () => window.hop(ball, 110));
})();
