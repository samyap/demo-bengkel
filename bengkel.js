/* Workshop demo: content, languages, booking and scroll effects (GSAP + ScrollTrigger in /vendor).
   Effects: sparks (particles), kinetic headlines, photo mask reveal, pinned hero that zooms into the photo and
   pulls down a roller shutter (mask transition), pop-in price tags, rev counter scrubbed by scroll, parallax,
   a horizontal workshop tour, a pinned road where a car drives through the 3 steps, a liquid edge that sloshes
   (shape morph) and text reveals. "Reduce motion" or no GSAP: a normal page. */
const WA_NUMBER = "60146551155";
const WA_PREFIX = "[DEMO BENGKEL] ";
const SVC_IMG = ["oil", "brakes", "aircond", "tyres", "battery", "diagnosis", "gearbox", "suspension"];
const SERVICES = [
  {ms:["Tukar minyak hitam","Minyak enjin, penapis minyak dan pemeriksaan 20 perkara."], en:["Oil change","Engine oil, oil filter and a 20-point check."], zh:["更换机油","机油、机油滤芯及 20 项检查。"], p:"RM99"},
  {ms:["Brek","Tukar pad brek, skim disc dan minyak brek."], en:["Brakes","Brake pads, disc skimming and brake fluid."], zh:["刹车","换刹车片、磨刹车碟及刹车油。"], p:"RM120"},
  {ms:["Aircond kereta","Gas aircond, cuci cooling coil dan servis kompresor."], en:["Car aircond","Gas top-up, cooling coil cleaning and compressor service."], zh:["汽车冷气","加冷气、洗冷气格及压缩机维修。"], p:"RM80"},
  {ms:["Tayar dan alignment","Tukar tayar, balancing dan alignment."], en:["Tyres and alignment","New tyres, balancing and alignment."], zh:["轮胎与定位","换轮胎、平衡及四轮定位。"], p:"RM40"},
  {ms:["Bateri","Uji dan tukar bateri, servis di tempat."], en:["Battery","Battery test and replacement, on-site service."], zh:["电池","电池检测与更换，可上门。"], p:"RM180"},
  {ms:["Diagnosis enjin","Scan komputer untuk lampu check engine."], en:["Engine diagnosis","Computer scan for the check-engine light."], zh:["引擎检测","电脑扫描检查引擎灯故障。"], p:"RM50"},
  {ms:["Gearbox dan clutch","Minyak gear, servis auto dan manual."], en:["Gearbox and clutch","Gear oil, auto and manual servicing."], zh:["变速箱与离合器","变速箱油，自动与手动保养。"], p:"RM150"},
  {ms:["Suspension dan absorber","Tukar absorber, bush dan link."], en:["Suspension and absorbers","Absorbers, bushes and links."], zh:["避震与底盘","更换避震器、胶套及连杆。"], p:"RM200"}
];
const HOURS = [ // 0 = Sunday
  {d:{ms:"Ahad",en:"Sunday",zh:"星期日"},h:null},
  {d:{ms:"Isnin",en:"Monday",zh:"星期一"},h:[9,18]},
  {d:{ms:"Selasa",en:"Tuesday",zh:"星期二"},h:[9,18]},
  {d:{ms:"Rabu",en:"Wednesday",zh:"星期三"},h:[9,18]},
  {d:{ms:"Khamis",en:"Thursday",zh:"星期四"},h:[9,18]},
  {d:{ms:"Jumaat",en:"Friday",zh:"星期五"},h:[9,18]},
  {d:{ms:"Sabtu",en:"Saturday",zh:"星期六"},h:[9,15]}
];
const T = {
  closed:{ms:"Tutup",en:"Closed",zh:"休息"},
  openNow:{ms:"Buka sekarang",en:"Open now",zh:"营业中"},
  closedNow:{ms:"Tutup sekarang",en:"Closed now",zh:"已打烊"},
  from:{ms:"dari",en:"from",zh:"起"},
  waHello:{ms:"Hi, saya nak tanya pasal servis kereta.",en:"Hi, I'd like to ask about car service.",zh:"你好，我想询问汽车保养。"},
  bk:{ms:["Tempahan Servis","Nama","Kereta","Servis","Tarikh","Nota"],en:["Service Booking","Name","Car","Service","Date","Notes"],zh:["保养预约","姓名","车型","服务","日期","备注"]}
};
let lang = "en";
try { lang = localStorage.getItem("demoLang2") || ((navigator.language || "").startsWith("zh") ? "zh" : (navigator.language || "").startsWith("ms") ? "ms" : "en"); } catch (e) {}
if (!["en", "ms", "zh"].includes(lang)) lang = "en";
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const FX = !!(window.gsap && window.ScrollTrigger) && !reduce;
document.documentElement.classList.add(FX ? "fx" : (reduce ? "reduce" : "no-fx"));
const fmt = n => (n < 10 ? "0" : "") + n + ":00";
function nowKL() { const d = new Date(Date.now() + (new Date().getTimezoneOffset() + 480) * 60000); return { day: d.getDay(), hour: d.getHours() + d.getMinutes() / 60 }; }

function split(el) {
  const text = el.textContent, parts = lang === "zh" ? [...text] : text.split(/(\s+)/);
  el.innerHTML = parts.map(p => /^\s+$/.test(p) ? p : `<span class="w"><span class="wi">${p.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</span></span>`).join("");
}
function render() {
  document.documentElement.lang = lang === "zh" ? "zh" : lang;
  $$("[data-" + lang + "]").forEach(el => el.innerHTML = el.getAttribute("data-" + lang));
  $$(".lang button").forEach(b => b.classList.toggle("on", b.dataset.l === lang));
  $("#svcGrid").innerHTML = SERVICES.map((s, i) => `<div class="svc"><div class="ph"><img src="img/svc-${SVC_IMG[i]}.jpg?v=20261208b" alt="" width="1000" height="747"></div>
    <div><h3>${s[lang][0]}</h3><p>${s[lang][1]}</p></div><div class="price"><small>${T.from[lang]}</small>${s.p}</div></div>`).join("");
  $("#fSvc").innerHTML = SERVICES.map(s => `<option>${s[lang][0]}</option>`).join("");
  const { day, hour } = nowKL();
  $("#hours").innerHTML = [1, 2, 3, 4, 5, 6, 0].map(i => { const r = HOURS[i];
    return `<li class="${i === day ? "today" : ""}"><span>${r.d[lang]}</span><span>${r.h ? fmt(r.h[0]) + " – " + fmt(r.h[1]) : T.closed[lang]}</span></li>`; }).join("");
  const h = HOURS[day].h, open = h && hour >= h[0] && hour < h[1], on = $("#openNow");
  on.className = "open-now " + (open ? "yes" : "no"); on.querySelector("span").textContent = open ? T.openNow[lang] : T.closedNow[lang];
  const hello = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(WA_PREFIX + T.waHello[lang]);
  $$(".wa-link").forEach(a => a.href = hello);
  $$(".kt").forEach(split);
}

// ---------- particles: welding / grinder sparks ----------
function sparks(canvas, origin, rate) {
  const g = canvas.getContext("2d"); let W = 0, H = 0, parts = [], running = false, acc = 0;
  const resize = () => { const dpr = Math.min(2, devicePixelRatio || 1); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  resize(); addEventListener("resize", resize);
  const emit = (n, spread) => { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * (spread || 2.2), v = 3 + Math.random() * 6;
    parts.push({ x: origin()[0] * W, y: origin()[1] * H, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, decay: .012 + Math.random() * .02 }); } };
  function draw() {
    g.clearRect(0, 0, W, H); g.globalCompositeOperation = "lighter";
    acc += rate; while (acc >= 1) { emit(1); acc -= 1; }
    for (const p of parts) {
      p.vy += .18; p.vx *= .99; const ox = p.x, oy = p.y; p.x += p.vx; p.y += p.vy; p.life -= p.decay;
      if (p.y > H - 4 && p.vy > 0) { p.vy *= -.35; p.vx *= .6; p.y = H - 4; }
      g.strokeStyle = `rgba(255,${150 + 90 * p.life | 0},${60 * p.life | 0},${Math.max(0, p.life)})`; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(ox - p.vx * 1.6, oy - p.vy * 1.6); g.lineTo(p.x, p.y); g.stroke();
    }
    parts = parts.filter(p => p.life > 0);
    if (running) requestAnimationFrame(draw);
  }
  if (!reduce) new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v && !running) { running = true; requestAnimationFrame(draw); } else if (!v) running = false; }).observe(canvas);
  return { burst(n) { if (!reduce) emit(n, 3.2); } };
}

// ---------- liquid edge: a wave that sloshes and settles as you scroll (shape morph) ----------
function wavePath(p, t) {
  const A = 30 * (1 - p) + 5, k = 3, ph = p * Math.PI * 4 + t; let d = "M0 90V";
  const pts = [];
  for (let x = 0; x <= 1440; x += 40) pts.push([x, 45 + A * Math.sin(x / 1440 * Math.PI * 2 * k + ph) * (0.6 + 0.4 * Math.sin(x / 300 + ph * .5))]);
  d += pts[0][1].toFixed(1);
  for (let i = 1; i < pts.length; i++) d += `L${pts[i][0]} ${pts[i][1].toFixed(1)}`;
  return d + "V90Z";
}

let ctx = null, sp1 = null, sp2 = null;
const hb = () => $("header").getBoundingClientRect().bottom; // pinned sections sit just under the fixed header
function initFX() {
  if (ctx) ctx.revert();
  $("#wavePath").setAttribute("d", wavePath(FX ? 0 : 1, 0));
  if (!FX) return;
  gsap.registerPlugin(ScrollTrigger);
  ctx = gsap.context(() => {
    const mm = gsap.matchMedia();
    // load: kinetic headline, photo mask reveal, pop-ins
    gsap.from("#heroH .wi", { yPercent: 115, skewY: 8, duration: 1, ease: "expo.out", stagger: lang === "zh" ? .04 : .07, delay: .1 });
    gsap.from(".badge, .hero .lead, .hero .cta, .trust > div", { y: 22, opacity: 0, duration: .8, ease: "power3.out", stagger: .07, delay: .45 });
    gsap.fromTo("#heroPh", { clipPath: "inset(0% 0% 0% 100% round 14px)" }, { clipPath: "inset(0% 0% 0% 0% round 14px)", duration: 1.2, ease: "expo.inOut", delay: .15 });
    gsap.from("#heroImg", { scale: 1.35, duration: 1.8, ease: "expo.out", delay: .15 });
    gsap.from("#hoursCard", { y: 50, scale: .85, opacity: 0, duration: .9, ease: "back.out(1.7)", delay: .9 });

    mm.add("(min-width: 981px)", () => {
      // hero pinned: copy slides away, photo zooms to fill the screen, the roller shutter comes down with the next title
      const ph = $("#heroPhoto");
      const tl = gsap.timeline({ scrollTrigger: { trigger: "#hero", start: () => "top " + hb() + "px", end: "+=160%", scrub: .8, pin: true, anticipatePin: 1, invalidateOnRefresh: true } });
      tl.to(".hero-copy", { x: -120, opacity: 0, ease: "power1.in", duration: .3 }, 0)
        .to("#hoursCard", { y: 120, opacity: 0, ease: "power1.in", duration: .25 }, 0)
        .to(ph, { x: () => { const r = ph.getBoundingClientRect(); return innerWidth / 2 - (r.left + r.width / 2); },
                  y: () => { const r = ph.getBoundingClientRect(), hero = $("#hero").getBoundingClientRect(); return (hero.top + hero.height / 2) - (r.top + r.height / 2); },
                  scale: () => { const r = ph.getBoundingClientRect(), hero = $("#hero").getBoundingClientRect(); return Math.max(innerWidth / r.width, hero.height / r.height) * 1.04; },
                  ease: "power2.inOut", duration: .55 }, .05)
        .to("#heroPh", { borderRadius: 0, duration: .3 }, .3)
        .to("#heroImg", { scale: 1.15, duration: .55 }, .05)
        .fromTo("#shutter", { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.in", duration: .35 }, .6)
        .from("#shutH .wi", { yPercent: 120, stagger: .02, duration: .2, ease: "power3.out" }, .85)
        .from("#shutter p", { opacity: 0, y: 16, duration: .1 }, .92);

    });
    mm.add("(max-width: 980px)", () => {
      gsap.from(".step", { y: 40, opacity: 0, stagger: .12, duration: .7, ease: "power3.out", scrollTrigger: { trigger: "#stepsSec", start: "top 75%" } });
      gsap.to("#heroImg", { yPercent: 12, ease: "none", scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true } });
    });

    // price board: rows slide in, price tags pop in
    gsap.from(".svc", { x: -40, opacity: 0, stagger: .06, duration: .7, ease: "power3.out", scrollTrigger: { trigger: "#svcGrid", start: "top 80%" } });
    gsap.from(".svc .price", { scale: 0, rotate: -20, stagger: .06, duration: .6, ease: "back.out(2.4)", delay: .25, scrollTrigger: { trigger: "#svcGrid", start: "top 80%" } });

    // why: rev counter needle + count-up, both scrubbed by scroll; photo parallax
    const g = { v: 0 };
    gsap.to(g, { v: 1, ease: "none", scrollTrigger: { trigger: "#kenapa", start: "top 80%", end: "bottom 40%", scrub: .5 }, onUpdate: () => {
      $("#needle").style.transform = `rotate(${-135 + 245 * g.v}deg)`;
      $("#gArc").setAttribute("stroke-dashoffset", (100 - 88 * g.v).toFixed(1));
      $("#gNum").textContent = Math.round(7 * g.v);
      $$(".count").forEach(c => c.textContent = Math.round(+c.dataset.to * Math.min(1, g.v * 1.4)));
    } });
    gsap.fromTo("#whyImg", { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: "none", scrollTrigger: { trigger: "#kenapa", start: "top bottom", end: "bottom top", scrub: true } });
    gsap.from(".why-item", { y: 40, opacity: 0, stagger: .08, duration: .7, ease: "power3.out", scrollTrigger: { trigger: ".why-list", start: "top 82%" } });
    gsap.from(".gauge", { scale: 0, rotate: -90, duration: .9, ease: "back.out(1.6)", scrollTrigger: { trigger: ".why-art", start: "top 70%" } });

    // workshop tour: horizontal scroll on vertical scroll, photos drift inside their frames
    const track = $("#tourTrack"), dist = () => Math.max(0, track.scrollWidth - innerWidth);
    const hs = gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: "#tourWrap", start: () => "top " + hb() + "px", end: () => "+=" + dist(), pin: true, scrub: .6, invalidateOnRefresh: true, anticipatePin: 1 } });
    $$(".tour figure").forEach(f => {
      gsap.fromTo(f.querySelector("img"), { xPercent: -9 }, { xPercent: 0, ease: "none", scrollTrigger: { trigger: f, containerAnimation: hs, start: "left right", end: "right left", scrub: true } });
      gsap.from(f.querySelector("figcaption"), { scale: 0, opacity: 0, duration: .5, ease: "back.out(2)", scrollTrigger: { trigger: f, containerAnimation: hs, start: "left 70%", toggleActions: "play none none reverse" } });
    });

    // pinned sections must be created in page order: the road comes after the tour
    mm.add("(min-width: 981px)", () => {
      // a car drives along the road; each step lights up as it passes
      const steps = $$(".step");
      const st = gsap.timeline({ scrollTrigger: { trigger: "#stepsSec", start: () => "top " + hb() + "px", end: "+=120%", scrub: .6, pin: true, anticipatePin: 1,
        onUpdate: self => { const k = Math.min(2, Math.floor(self.progress * 3)); steps.forEach((s, i) => s.classList.toggle("on", i === k)); } } });
      st.fromTo("#car", { left: "0%" }, { left: "100%", ease: "none" }, 0).to("#roadDone", { attr: { "stroke-dashoffset": 0 }, ease: "none" }, 0);
      gsap.from(".step", { y: 50, opacity: 0, stagger: .1, duration: .7, ease: "power3.out", scrollTrigger: { trigger: "#stepsSec", start: "top 75%" } });
    });

    // liquid edge
    const w = { p: 0 };
    gsap.to(w, { p: 1, ease: "none", onUpdate: () => $("#wavePath").setAttribute("d", wavePath(w.p, 0)), scrollTrigger: { trigger: "#wave", start: "top bottom", end: "bottom 30%", scrub: .4 } });

    // booking photo: mask reveal; reviews pop in; text blocks rise
    gsap.fromTo("#bookPh", { clipPath: "inset(30% 30% 30% 30% round 12px)" }, { clipPath: "inset(0% 0% 0% 0% round 12px)", ease: "none", scrollTrigger: { trigger: "#bookPh", start: "top 95%", end: "center 60%", scrub: .5 } });
    gsap.from("#bookForm", { y: 60, opacity: 0, duration: .9, ease: "power3.out", scrollTrigger: { trigger: "#bookForm", start: "top 85%" } });
    gsap.from(".rev", { scale: .85, y: 30, opacity: 0, stagger: .1, duration: .7, ease: "back.out(1.6)", scrollTrigger: { trigger: ".rev-grid", start: "top 85%" } });
    $$(".reveal").forEach(el => gsap.from(el.children, { y: 36, opacity: 0, duration: .8, stagger: .07, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%" } }));
    gsap.from(".faq details", { x: -30, opacity: 0, stagger: .06, duration: .6, ease: "power3.out", scrollTrigger: { trigger: ".faq", start: "top 85%" } });

    // final call: kinetic title + a shower of sparks
    gsap.from("#finalH .wi", { yPercent: 120, skewY: 10, stagger: lang === "zh" ? .04 : .08, duration: 1, ease: "expo.out", scrollTrigger: { trigger: "#final", start: "top 65%", onEnter: () => sp2 && sp2.burst(120) } });
  });
  ScrollTrigger.refresh();
}

$$(".lang button").forEach(b => b.onclick = () => { lang = b.dataset.l; try { localStorage.setItem("demoLang2", lang); } catch (e) {} render(); initFX(); });
$("#fDate").min = new Date().toISOString().slice(0, 10);
$("#bookForm").addEventListener("submit", e => {
  e.preventDefault(); const L = T.bk[lang], v = id => document.getElementById(id).value.trim();
  const msg = `${WA_PREFIX}${L[0]}\n${L[1]}: ${v("fName")}\n${L[2]}: ${v("fCar")}\n${L[3]}: ${v("fSvc")}\n${L[4]}: ${v("fDate")}` + (v("fNote") ? `\n${L[5]}: ${v("fNote")}` : "");
  window.open("https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg), "_blank");
});
$("#yr").textContent = new Date().getFullYear();
render();
sp1 = sparks($("#sparks"), () => [.6, .62], .9);
sp2 = sparks($("#sparks2"), () => [.5, 1.02], .35);
initFX();
addEventListener("load", () => FX && ScrollTrigger.refresh());
