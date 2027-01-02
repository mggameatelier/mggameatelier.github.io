// Tiny cinema: nothing is loaded from YouTube until somebody presses play. Films with a later date hang themselves up when that time has come.
(() => {
  const hall = document.getElementById("films"), screen = hall.querySelector(".screen"), list = [...hall.querySelectorAll(".bill a")], go = hall.querySelector(".go"), pic = screen.querySelector("img"), name = hall.querySelector(".now b"), from = hall.querySelector(".now span"), crowd = [...hall.querySelectorAll(".crowd img")], quiet = () => window.loose?.quiet() ?? true;
  list.filter(a => a.dataset.from && Date.parse(a.dataset.from) > Date.now()).forEach(a => a.parentNode.remove());
  const films = list.filter(a => a.isConnected), wait = t => new Promise(r => setTimeout(r, t)); let now = films[0], frame = null, turn = 0;
  const say = (f, c) => frame?.contentWindow?.postMessage(JSON.stringify({ event: "command", func: f, args: c || "" }), "https://www.youtube-nocookie.com");
  function show(a) { now = a; films.forEach(f => f.toggleAttribute("aria-current", f === a)); pic.src = a.querySelector("img").src; name.textContent = a.dataset.title; from.innerHTML = a.dataset.note; go.setAttribute("aria-label", "Play " + a.dataset.title); }
  async function play(a) {
    const my = ++turn; hall.classList.add("shut"); hall.classList.remove("on"); await wait(quiet() ? 0 : 420); if (my !== turn) return; frame?.remove(); show(a);
    frame = document.createElement("iframe"); frame.title = a.dataset.title; frame.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture"; frame.referrerPolicy = "strict-origin-when-cross-origin"; frame.src = `https://www.youtube-nocookie.com/embed/${a.dataset.id}?autoplay=1&playsinline=1&rel=0&enablejsapi=1`; screen.append(frame); frame.focus({ preventScroll: true });
    await wait(quiet() ? 0 : 260); if (my !== turn) return; hall.classList.remove("shut"); hall.classList.add("on"); if (!quiet()) crowd.forEach((c, i) => window.loose.jump(c, .35, 90 * (i * 3 % 7)));
  }
  films.forEach(a => a.addEventListener("click", e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); const r = screen.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight + 40) screen.scrollIntoView({ block: "center", behavior: quiet() ? "auto" : "smooth" }); play(a); }));
  go.addEventListener("click", () => play(now)); show(now);
  // nobody in the hall: the film waits
  new IntersectionObserver(([e]) => { hall.classList.toggle("open", e.isIntersecting); if (!e.isIntersecting) say("pauseVideo"); }, { threshold: .15 }).observe(screen);
  hall.classList.add("live"); window.__films = { films, get now() { return now; } };
})();
