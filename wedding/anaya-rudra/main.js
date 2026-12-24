import { createMusic } from "./music.js";
const I = window.INVITE, $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const Q = new URLSearchParams(location.search), reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

/* ---------- fill the page from config.js ---------- */
$$("[data-t]").forEach((e) => { e.textContent = e.dataset.t.split(".").reduce((o, k) => o[k], I); });
const guest = (Q.get("to") || "").slice(0, 60);                      // ?to=Sharma Family
if (guest) { $("#guest").textContent = `For ${guest}`; $("#guest").hidden = false; $("#f-name").value = guest; }

const fnBox = $("#functions");
I.functions.forEach((f, i) => {
  const s = el("section", `stop fn fn-${f.scene}`); s.dataset.stop = 3 + i;
  const pin = el("div", "pin"), c = el("div", "card");
  c.append(el("p", "hi", f.hindi), el("h2", "", f.name), el("p", "line", f.line));
  const dl = el("dl"); [["Date", f.date], ["Time", f.time], ["Venue", f.place], ["Wear", f.wear]].forEach(([a, b]) => { const d = el("div"); d.append(el("dt", "", a), el("dd", "", b)); dl.append(d); });
  c.append(dl); const bl = { haldi: "mari", mehendi: "rose", sangeet: "pink", pheras: "red", reception: "rose" }[f.scene]; pin.append(c); s.append(el("i", `bloom b-${bl} tl`), el("i", `bloom b-${bl} tr`), el("i", `bloom b-${bl} bl`), pin); fnBox.append(s);
  const l = el("label", "chip"), inp = el("input"); inp.type = "checkbox"; inp.checked = true; inp.value = f.name; inp.id = "f-ev-" + i; l.append(inp, el("span", "", f.name)); $("#f-events").append(l);
});
// The camera has four places after the functions (0..3); the sections share the road between them
const base = 3 + I.functions.length; Object.entries({ invite: 0, photos: .3, gallery: .6, date: 1, venue: 1.35, blessings: 1.7, rsvp: 2, end: 3 }).forEach(([id, i]) => ($("#" + id).dataset.stop = base + i));
const shots = [];                                                     // every photo that can open large
const photo = (p, cls) => { const i = shots.push(p) - 1, w = el("button", cls), im = el("img"); w.type = "button"; w.setAttribute("aria-label", "Open photo: " + p.caption); im.src = p.src; im.alt = ""; im.loading = "lazy"; im.decoding = "async"; w.append(im); w.onclick = () => openBox(i); return w; };
const framed = (p) => { const f = el("figure"); f.append(photo(p, "arch"), el("figcaption", "", p.caption)); return f; };
I.photos.forEach((p) => $("#strip").append(framed(p))); I.gallery.forEach((p) => $("#mosaic").append(photo(p, "tile"))); I.peek.forEach((p) => $("#peek").append(framed(p)));

/* the photo viewer: arrows, arrow keys or a swipe */
const box = $("#box"); let at = 0;
const show = (i) => { at = (i + shots.length) % shots.length; $("#box-img").src = shots[at].src; $("#box-img").alt = $("#box-cap").textContent = shots[at].caption; };
function openBox(i) { show(i); box.showModal(); }
$("#box-prev").onclick = () => show(at - 1); $("#box-next").onclick = () => show(at + 1); $("#box-x").onclick = () => box.close();
box.addEventListener("click", (e) => { if (e.target === box) box.close(); });
box.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") show(at - 1); if (e.key === "ArrowRight") show(at + 1); });
{ let x0 = null; box.addEventListener("touchstart", (e) => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true }); box.addEventListener("touchend", (e) => { if (x0 === null) return; const d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 45) show(at + (d < 0 ? 1 : -1)); }); }

/* the invitation card's programme, and the month with the wedding days lit */
I.functions.forEach((f) => { const li = el("li"); li.append(el("b", "", f.name), el("span", "", `${f.date}, ${f.time}`), el("span", "", f.place)); $("#plan").append(li); });
{ const { year, month, days } = I.month, first = (new Date(year, month - 1, 1).getDay() + 6) % 7, m = $("#month");
  m.append(el("p", "name", new Date(year, month - 1, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" }))); const g = el("div", "grid");
  ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].forEach((d) => g.append(el("i", "", d))); for (let k = 0; k < first; k++) g.append(el("span"));
  for (let d = 1; d <= new Date(year, month, 0).getDate(); d++) g.append(el("span", days.includes(d) ? "day" : "", String(d))); m.append(g); }

/* blessings: shown on this phone at once, and sent to the couple on WhatsApp */
const bless = (b, mine) => { const li = el("li", mine ? "mine" : ""); li.append(el("i", "flame"), el("p", "", b.text), el("b", "", b.name)); mine ? $("#wall").prepend(li) : $("#wall").append(li); };
I.blessings.forEach((b) => bless(b)); let mine = null; try { mine = JSON.parse(localStorage.getItem("anaya-rudra-blessing")); if (mine) bless(mine, true); } catch {}
if (guest) $("#b-name").value = guest;
$("#b-form").addEventListener("submit", (e) => {
  e.preventDefault(); const b = { name: $("#b-name").value.trim(), text: $("#b-text").value.trim() }; if (!b.name || !b.text) return;
  $("#wall .mine")?.remove(); bless(b, true); try { localStorage.setItem("anaya-rudra-blessing", JSON.stringify(b)); } catch {}
  $("#b-send").href = `https://wa.me/${I.whatsapp}?text=${encodeURIComponent(`Dear ${I.bride} & ${I.groom},\n\n${b.text}\n\n${b.name} 🪔`)}`; $("#b-sent").hidden = false; $("#b-text").value = "";
});

/* a shower of petals at the end */
$("#shower").onclick = () => { if (reduced) return; const r = el("div", "rain"); for (let i = 0; i < 70; i++) { const p = el("i"); p.style.cssText = `left:${Math.random() * 100}%;--x:${(Math.random() * 30 - 15).toFixed(1)}vw;--r:${Math.round(Math.random() * 900 - 450)}deg;--s:${(.6 + Math.random() * .9).toFixed(2)};--c:${["#ff9d1f", "#ffc23d", "#e0213f", "#ff7aa8", "#fff0e0"][i % 5]};animation-delay:${(Math.random() * 1.8).toFixed(2)}s;animation-duration:${(3.4 + Math.random() * 2.4).toFixed(2)}s`; r.append(p); } document.body.append(r); setTimeout(() => r.remove(), 8000); };
I.travel.forEach(([a, b]) => { const d = el("div"); d.append(el("dt", "", a), el("dd", "", b)); $("#travel").append(d); });
$("#map").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(I.venue.mapsQuery);
$("#mapframe").src = "https://www.google.com/maps?q=" + encodeURIComponent(I.venue.mapsQuery) + "&output=embed";
$("#cal").href = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(`${I.bride} & ${I.groom} · Wedding`) + `&dates=${I.calendar.start}/${I.calendar.end}&location=` + encodeURIComponent(`${I.venue.name}, ${I.venue.address}`);

const until = new Date(I.countdownTo).getTime();
const tickCount = () => { const d = Math.max(0, until - Date.now()) / 1000; [["#c-d", d / 86400], ["#c-h", d / 3600 % 24], ["#c-m", d / 60 % 60], ["#c-s", d % 60]].forEach(([q, v]) => ($(q).textContent = String(Math.floor(v)).padStart(2, "0"))); };
tickCount(); setInterval(tickCount, 1000);
$("#strip-prev").onclick = () => $("#strip").scrollBy({ left: -300, behavior: "smooth" }); $("#strip-next").onclick = () => $("#strip").scrollBy({ left: 300, behavior: "smooth" });

/* ---------- 3D ---------- */
const canvas = $("#lake"), music = createMusic(I.song); let world = null;
const progress = (p) => document.documentElement.style.setProperty("--load", p);
async function boot() {
  progress(.15);
  try {
    const t = document.createElement("canvas"); if (!t.getContext("webgl2")) throw new Error("no webgl2");
    const m = await import("./world.js"); progress(.6); await new Promise((r) => setTimeout(r, 40));
    const mobile = matchMedia("(pointer: coarse)").matches || innerWidth < 700;
    world = m.createWorld(canvas, I.functions.map((f) => f.scene), { mobile, reduced, tier: Q.has("tier") ? +Q.get("tier") : undefined, keep: Q.has("still") });
    progress(.7); await world.warm((p) => progress(.7 + p * .3));
  } catch (e) { console.warn("3D off:", e.message); world = null; document.body.classList.add("flat"); }
  try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]); } catch {}
  progress(1); document.body.classList.add("ready"); measure(); fades(scrollY); if (world && !Q.has("still")) requestAnimationFrame(frame);
}

/* ---------- scroll to journey ---------- */
let stops = [], sy = scrollY, vh = innerHeight; const local = [];
function measure() {
  vh = innerHeight;
  stops = $$("[data-stop]").map((e) => { const r = e.getBoundingClientRect(), top = r.top + scrollY; return { e, i: +e.dataset.stop, a: top, b: Math.max(top, top + r.height - vh), pin: e.querySelector(".pin") || e }; }).sort((x, y) => x.i - y.i);
}
let cw = 0, ch = 0;
addEventListener("resize", () => { measure(); fades(scrollY); if (canvas.clientWidth !== cw || canvas.clientHeight !== ch) { cw = canvas.clientWidth; ch = canvas.clientHeight; world?.size(); } }); new ResizeObserver(() => measure()).observe($("main"));
function journey(y) {
  let f = 0;
  for (let k = 0; k < stops.length; k++) {
    const s = stops[k], n = stops[k + 1]; local[s.i] = s.b > s.a ? Math.min(1, Math.max(0, (y - s.a) / (s.b - s.a))) : .5;
    if (y >= s.a) f = s.i; if (n && y > s.b && y < n.a) f = s.i + (y - s.b) / (n.a - s.b);
  }
  return Math.min(f, stops[stops.length - 1].i);
}
// runs every frame, so it only touches the page when a value really changes
function fades(y) {
  let tone = "";
  for (const s of stops) {
    const d = y < s.a ? (s.a - y) / vh : y > s.b ? (y - s.b) / vh : 0, o = Math.max(0, 1 - Math.max(0, d - (s.long ??= s.e.matches(".long, .fn, #bless") ? .45 : .08)) * 2.3);
    const op = o.toFixed(3); if (op !== s.op) { s.op = op; s.pin.style.opacity = op; s.pin.style.visibility = o < .01 ? "hidden" : ""; }
    if ((o > .45) !== s.on) { s.on = o > .45; s.e.classList.toggle("in", s.on); }
    if (o > .5) tone = (s.day ??= /fn-(haldi|mehendi)/.test(s.e.className)) ? "day" : "night";
  }
  if (tone && tone !== document.body.dataset.tone) document.body.dataset.tone = tone;
}

/* ---------- lighting the diya ---------- */
let litAt = -1, lit = -1, intro = 0, open = false;
function light(skip) {
  if (open) return; open = true; music.set(true); $("#sound").setAttribute("aria-pressed", "true");
  document.body.classList.add("lit"); lit = 0;
  if (skip || reduced || !world) { lit = 20; intro = 1; document.body.classList.add("opened"); measure(); if (skip) $("#invite").scrollIntoView(); }
  else { world.ripple(0, world.DZ, 1.2); setTimeout(() => document.body.classList.add("opened"), 4300); }
}
$("#light").onclick = () => light(false); $("#skip").onclick = () => light(true);
canvas.addEventListener("click", () => { if (!open) light(false); });
$("#sound").onclick = () => { music.set(!music.on); $("#sound").setAttribute("aria-pressed", music.on); };
const menu = (on) => { $("#menu").hidden = !on; $("#jump").setAttribute("aria-expanded", on); };
$("#jump").onclick = () => menu($("#menu").hidden);
$("#menu").onclick = (e) => { const a = e.target.closest("a"); if (!a) return; e.preventDefault(); menu(false); const t = $(a.hash); scrollTo({ top: t.getBoundingClientRect().top + scrollY + (a.hash === "#functions" ? innerHeight * .3 : 0) }); };
document.addEventListener("click", (e) => { if (!e.target.closest("#bar")) menu(false); }); addEventListener("keydown", (e) => { if (e.key === "Escape") menu(false); });
$("#replay").onclick = () => scrollTo({ top: 0 });

addEventListener("pointermove", (e) => { if (world && e.pointerType === "mouse") { world.mouse.x = e.clientX / innerWidth * 2 - 1; world.mouse.y = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
document.addEventListener("click", (e) => { if (open && world && !e.target.closest("a,button,input,label,form,.panel,#strip")) world.touch(e.clientX, e.clientY); });

let last = performance.now();
function step(dt) {
  if (open) { lit += dt; intro = Math.min(1, intro + dt / 6.2); }
  sy = reduced ? scrollY : sy + (scrollY - sy) * (1 - Math.exp(-dt * 6)); if (Math.abs(scrollY - sy) > vh * 5) sy = scrollY;
  fades(scrollY); world.update(dt, open ? journey(sy) : 0, local, intro, open ? lit : -1);
}
function frame(now) { const dt = Math.min(.05, (now - last) / 1000), raw = (now - last) / 1000; last = now; if (!document.hidden) { step(dt); world.render(); world.adapt(raw); } requestAnimationFrame(frame); }
addEventListener("scroll", () => { if (!world) fades(scrollY); }, { passive: true });
if (Q.has("still")) window.WORLD = () => world, window.STILL = (sec, y = 0, dt = .1) => { if (sec && !open) light(false); document.body.classList.add("opened"); measure(); scrollTo(0, y); sy = y; lit = sec - dt; intro = Math.min(1, sec / 6.2) - dt / 6.2; for (let i = 0; i < 2; i++) step(dt / 2); world.render(); return stops.map((s) => [s.i, Math.round(s.a), Math.round(s.b)]); };

/* ---------- RSVP ---------- */
const form = $("#form"); let count = 2;
const setCount = (n) => { count = Math.min(20, Math.max(1, n)); $("#f-count").textContent = count; };
$("#f-minus").onclick = () => setCount(count - 1); $("#f-plus").onclick = () => setCount(count + 1);
form.addEventListener("change", () => { $("#f-more").hidden = form.going.value === "no"; });
try { const d = JSON.parse(sessionStorage.getItem("rsvp") || "null"); if (d && !guest) { $("#f-name").value = d.n || ""; setCount(d.c || 2); } } catch {}
form.addEventListener("input", () => { try { sessionStorage.setItem("rsvp", JSON.stringify({ n: $("#f-name").value, c: count })); } catch {} });
form.addEventListener("submit", (e) => {
  e.preventDefault(); const name = $("#f-name").value.trim(); if (!name) { $("#f-name").focus(); return; }
  const yes = form.going.value === "yes", ev = $$("#f-events input:checked").map((x) => x.value);
  const msg = yes ? `Dear ${I.bride} & ${I.groom},\n\nWe are coming! 🪔\nName: ${name}\nGuests: ${count}\nFunctions: ${ev.length ? ev.join(", ") : "to be confirmed"}\n\n${I.hashtag}` : `Dear ${I.bride} & ${I.groom},\n\nThank you for the invitation. We are sorry we can't be there, but our blessings are with you. 🙏\n\n${name}`;
  $("#send").href = `https://wa.me/${I.whatsapp}?text=${encodeURIComponent(msg)}`;
  $("#sent-name").textContent = name; form.hidden = true; $("#sent").hidden = false; document.body.classList.add("flying"); world?.releaseLantern(name); measure(); $("#rsvp").scrollIntoView({ block: "end", behavior: reduced ? "auto" : "smooth" }); $("#send").focus({ preventScroll: true });
});
$("#again").onclick = () => { form.hidden = false; $("#sent").hidden = true; document.body.classList.remove("flying"); };

boot();
