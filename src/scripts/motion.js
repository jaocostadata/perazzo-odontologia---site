const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ---------- hero: variant, sky by real time in João Pessoa, intro, light ---------- */
const hero = $("#hero");
const v = new URLSearchParams(location.search).get("hero");
if (v && /^[abc]$/.test(v)) hero.dataset.v = v;
$$(".vswitch a").forEach(a => { if (a.dataset.v === hero.dataset.v) a.setAttribute("aria-current", "true"); });

const h = +new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "America/Fortaleza" }).format(new Date());
hero.dataset.sky = h >= 5 && h < 7 ? "dawn" : h >= 7 && h < 17 ? "day" : h >= 17 && h < 19 ? "dusk" : "night";

const intro = $$("[data-hero]");
if (!reduce) {
  intro.forEach((el, i) => {
    el.animate(
      [{ opacity: 0, transform: "translateY(22px)" }, { opacity: 1, transform: "none" }],
      { duration: 1000, delay: 150 + i * 110, easing: "cubic-bezier(.23,1,.32,1)", fill: "both" }
    );
  });
}
setTimeout(() => hero.classList.add("lit"), reduce ? 0 : 1100);

/* ---------- parallax planes (scroll + pointer), transform only ---------- */
const planes = $$(".hero .plane[data-depth]");
let px = 0, py = 0, tx = 0, ty = 0;
if (!reduce && matchMedia("(hover: hover)").matches) {
  hero.addEventListener("pointermove", e => {
    const r = hero.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width - 0.5;
    ty = (e.clientY - r.top) / r.height - 0.5;
  });
}

/* ---------- header, sticky CTA ---------- */
const hdr = $("#hdr"), sticky = $("#stickyCta");
new IntersectionObserver(([e]) => {
  hdr.classList.toggle("solid", !e.isIntersecting);
  sticky.classList.toggle("show", !e.isIntersecting);
}, { rootMargin: "-68px 0px 0px 0px" }).observe(hero);

/* ---------- reveals (once) ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { threshold: 0.15 });
$$("[data-reveal],[data-reveal-mask]").forEach((el, i) => {
  if (el.matches("[data-reveal]")) el.style.transitionDelay = `${(i % 4) * 70}ms`;
  io.observe(el);
});

/* ---------- tour: pinned frame-by-frame walk + stops ---------- */
const track = $("#tourTrack"), canvas = $("#tourCanvas"), fallback = $("#tourFallback");
const card = $("#stopCard"), prog = $("#tourProgress");
const stops = JSON.parse($("#tourData").textContent);
const btns = $$("[data-stop]");
let frames = [], N = 0, cur = -1, curStop = 0, exact = false;
const ctx = canvas.getContext("2d");

async function loadFrames() {
  try {
    const mobile = innerWidth < 768;
    const m = await (await fetch("/tour/manifest.json")).json();
    const set = mobile && m.mobile ? m.mobile : m.desktop;
    N = set.count;
    frames = new Array(N);
    // progressive: keyframes first (every 8th), then the rest
    const order = [...Array(N).keys()].sort((a, b) => (a % 8 === 0 ? 0 : 1) - (b % 8 === 0 ? 0 : 1));
    order.forEach(i => { const im = new Image(); im.decoding = "async"; im.src = set.pattern.replace("{n}", String(i + 1).padStart(4, "0")); frames[i] = im; });
    frames[0].onload = () => { canvas.hidden = false; fallback.style.visibility = "hidden"; size(); draw(0); };
    if (m.stopsAt) m.stopsAt.forEach((a, i) => { if (stops[i]) stops[i].at = a; });
  } catch { /* no frames yet: fallback photo with slow push-in */ }
}
function size() { const dpr = Math.min(devicePixelRatio, 2); canvas.width = canvas.clientWidth * dpr; canvas.height = canvas.clientHeight * dpr; cur = -1; }
function draw(i) {
  let im = frames[i];
  exact = !!(im && im.complete && im.naturalWidth);
  if (!exact) { // nearest loaded frame
    for (let d = 1; d < N; d++) { im = frames[i - d] || frames[i + d]; if (im && im.complete && im.naturalWidth) break; }
    if (!im || !im.naturalWidth) return;
  }
  const s = Math.max(canvas.width / im.naturalWidth, canvas.height / im.naturalHeight);
  const w = im.naturalWidth * s, hh = im.naturalHeight * s;
  ctx.drawImage(im, (canvas.width - w) / 2, (canvas.height - hh) / 2, w, hh);
}
function setStop(i) {
  if (i === curStop) return;
  curStop = i;
  btns.forEach((b, k) => b.setAttribute("aria-current", k === i ? "true" : "false"));
  card.innerHTML = `<b>${stops[i].t}</b><p>${stops[i].d}</p>`;
}
btns.forEach(b => b.addEventListener("click", () => {
  const i = +b.dataset.stop;
  const top = track.getBoundingClientRect().top + scrollY;
  const span = track.offsetHeight - innerHeight;
  scrollTo({ top: top + span * stops[i].at, behavior: reduce ? "auto" : "smooth" });
  setStop(i);
}));
if (!reduce) { new IntersectionObserver(([e]) => { if (e.isIntersecting && !N) loadFrames(); }, { rootMargin: "100% 0px" }).observe(track); addEventListener("resize", size); }

/* ---------- single rAF loop ---------- */
let tp = 0, lp = 0;
function tick() {
  // hero parallax
  const hr = hero.getBoundingClientRect();
  if (hr.bottom > 0) {
    const sp = clamp(-hr.top / hr.height);
    px += (tx - px) * 0.06; py += (ty - py) * 0.06;
    planes.forEach(p => {
      const d = +p.dataset.depth;
      p.style.transform = `translate3d(${(-px * d * 60).toFixed(2)}px, ${(sp * d * 260 - py * d * 30).toFixed(2)}px, 0)`;
    });
  }
  // tour progress (lerped for a softer walk)
  const r = track.getBoundingClientRect();
  if (r.top < innerHeight && r.bottom > 0) {
    tp = clamp(-r.top / (r.height - innerHeight));
    lp += (tp - lp) * 0.14;
    track.style.setProperty("--p", lp.toFixed(4));
    prog.style.setProperty("--p", lp.toFixed(4));
    if (N) { const i = Math.round(lp * (N - 1)); if (i !== cur || !exact) { cur = i; draw(i); } }
    let s = 0; stops.forEach((st, k) => { if (lp >= st.at - 0.06) s = k; }); setStop(s);
  }
  requestAnimationFrame(tick);
}
if (!reduce) requestAnimationFrame(tick);
