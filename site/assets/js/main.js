/* =========================================================
   سنتر مانجر برو — Landing page interactions
   ========================================================= */
(function () {
  "use strict";

  var CFG = window.CMP_CONFIG || {};
  var doc = document;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var mq = function (q) { return !!(window.matchMedia && window.matchMedia(q).matches); };
  var REDUCE = mq("(prefers-reduced-motion: reduce)");
  var FINE = mq("(hover: hover) and (pointer: fine)");
  var HAS_IO = "IntersectionObserver" in window;

  var FILE_NAME = "CenterManagerPro-v1.0.0.exe";
  var FILE_SHA256 = "299558ffd797a640b49030a2fa824be9ef8d4632da17e6eb8a7dd34f6ca2404f";
  var FILE_SIZE = 14418272;
  var VIDEO_SRC = "assets/video/center-manager-pro.mp4";

  /* ---------------- Helpers ---------------- */
  function fmt(n) { return Math.round(n).toLocaleString("en-US"); }
  function fmt1(n) { return (Math.round(n * 10) / 10).toLocaleString("en-US", { maximumFractionDigits: 1 }); }
  function onVisible(el, cb, opts) {
    if (!el) return;
    if (!HAS_IO) { cb(); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { io.disconnect(); cb(); } });
    }, opts || { threshold: 0.3 });
    io.observe(el);
  }
  function watchVisibility(el, cb, threshold) {
    if (!el) return;
    if (!HAS_IO) { cb(true); return; }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { cb(en.isIntersecting); });
    }, { threshold: threshold || 0.2 }).observe(el);
  }
  function tween(from, to, dur, step, done) {
    if (REDUCE || dur <= 0) { step(to); if (done) done(); return; }
    var t0 = performance.now();
    function frame(now) {
      var p = Math.min(1, (now - t0) / dur);
      step(from + (to - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(frame); else if (done) done();
    }
    requestAnimationFrame(frame);
  }
  function setPressed(group, btn) {
    $$("button", group).forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
  }
  function swapAnim(el) {
    if (!el) return;
    el.classList.remove("is-swap"); void el.offsetWidth; el.classList.add("is-swap");
  }
  function legacyCopy(text) {
    var ta = doc.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    doc.body.appendChild(ta); ta.select();
    try { doc.execCommand("copy"); } catch (e) { /* ignore */ }
    ta.remove();
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () { legacyCopy(text); });
    }
    legacyCopy(text);
    return Promise.resolve();
  }

  /* ---------------- Analytics ---------------- */
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  if (CFG.ga4Id) {
    var ga = doc.createElement("script");
    ga.async = true;
    ga.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(CFG.ga4Id);
    doc.head.appendChild(ga);
    window.gtag("js", new Date());
    window.gtag("config", CFG.ga4Id);
  }
  if (CFG.clarityId) {
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, doc, "clarity", "script", CFG.clarityId);
  }
  function track(name, params) {
    params = params || {};
    try {
      if (CFG.ga4Id) window.gtag("event", name, params);
      else window.dataLayer.push({ event: name, params: params });
      if (window.clarity) window.clarity("event", name);
    } catch (e) { /* ignore */ }
  }
  window.cmpTrack = track;

  doc.addEventListener("click", function (e) {
    var el = e.target.closest("[data-track]");
    if (!el) return;
    track(el.getAttribute("data-track"), { location: el.getAttribute("data-loc") || "" });
  });

  /* ---------------- Toasts & confetti ---------------- */
  var toastBox = $("#toasts");
  function toast(msg, kind) {
    if (!toastBox) return;
    var t = doc.createElement("div");
    t.className = "toast" + (kind === "warn" ? " is-warn" : "");
    t.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#' + (kind === "warn" ? "i-alert" : "i-check") + '"/></svg><span></span>';
    t.lastChild.textContent = msg;
    toastBox.appendChild(t);
    while (toastBox.children.length > 3) toastBox.firstChild.remove();
    setTimeout(function () {
      t.classList.add("is-out");
      setTimeout(function () { t.remove(); }, 320);
    }, 3400);
  }
  function confetti() {
    if (REDUCE) return;
    var c = doc.createElement("canvas");
    c.className = "confetti";
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = window.innerWidth, H = window.innerHeight;
    c.width = W * dpr; c.height = H * dpr;
    doc.body.appendChild(c);
    var ctx = c.getContext("2d");
    ctx.scale(dpr, dpr);
    var colors = ["#3d6bff", "#8b5cf6", "#a855f7", "#22d3ee", "#f5b70a", "#10b981"];
    var parts = [];
    for (var i = 0; i < 140; i++) {
      parts.push({
        x: W / 2 + (Math.random() - 0.5) * 160, y: H * 0.42,
        vx: (Math.random() - 0.5) * 15, vy: -Math.random() * 15 - 4,
        s: Math.random() * 7 + 4, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
        c: colors[i % colors.length]
      });
    }
    var t0 = performance.now(), LIFE = 1900;
    (function frame(now) {
      var el = now - t0;
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = Math.max(0, 1 - el / LIFE);
      parts.forEach(function (p) {
        p.vy += 0.35; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        ctx.restore();
      });
      if (el < LIFE) requestAnimationFrame(frame); else c.remove();
    })(t0);
  }

  /* ---------------- Config-driven content ---------------- */
  $$("[data-cfg]").forEach(function (el) {
    var v = CFG[el.getAttribute("data-cfg")];
    if (v) el.textContent = v;
  });
  var waNumber = (CFG.whatsappNumber || "").replace(/\D/g, "");
  function waUrl(msg, number) {
    return "https://wa.me/" + (number === undefined ? waNumber : number) + (msg ? "?text=" + encodeURIComponent(msg) : "");
  }
  $$("[data-wa]").forEach(function (a) {
    a.href = waUrl(a.getAttribute("data-wa"));
    a.target = "_blank";
    a.rel = "noopener";
  });
  $$("[data-social]").forEach(function (a) {
    var url = CFG[a.getAttribute("data-social")];
    if (url) { a.href = url; a.hidden = false; }
  });
  $$("[data-social-card]").forEach(function (c) {
    if (CFG[c.getAttribute("data-social-card")]) c.hidden = false;
  });

  /* ---------------- Header, progress, sticky bar, scroll depth ---------------- */
  var header = $(".site-header");
  var sticky = $("#sticky-dl");
  var hero = $("#hero");
  var progress = $("#scroll-progress");
  var depthHit = {};
  var scrollQueued = false;
  function onScroll() {
    scrollQueued = false;
    var y = window.scrollY || window.pageYOffset || 0;
    var max = doc.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, y / max) : 0;
    if (header) header.classList.toggle("is-scrolled", y > 10);
    if (progress) progress.style.transform = "scaleX(" + p.toFixed(4) + ")";
    if (sticky && hero) {
      var show = y > hero.offsetHeight * 0.6;
      if (show !== sticky.classList.contains("is-visible")) {
        sticky.classList.toggle("is-visible", show);
        sticky.setAttribute("aria-hidden", show ? "false" : "true");
        $$("a, button", sticky).forEach(function (el) { el.tabIndex = show ? 0 : -1; });
        doc.body.classList.toggle("has-sticky", show);
      }
    }
    [25, 50, 75, 100].forEach(function (m) {
      if (!depthHit[m] && p * 100 >= m - 0.5) { depthHit[m] = true; track("scroll_depth", { percent: m }); }
    });
  }
  function queueScroll() { if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(onScroll); } }
  window.addEventListener("scroll", queueScroll, { passive: true });
  window.addEventListener("resize", queueScroll, { passive: true });
  onScroll();

  /* ---------------- Mobile nav ---------------- */
  var navToggle = $(".nav-toggle");
  var mnav = $("#mobile-nav");
  function setNav(open) {
    if (!mnav || !navToggle) return;
    mnav.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");
    $("use", navToggle).setAttribute("href", open ? "#i-x" : "#i-menu");
  }
  if (navToggle && mnav) {
    navToggle.addEventListener("click", function () { setNav(!mnav.classList.contains("is-open")); });
    $$("a", mnav).forEach(function (a) { a.addEventListener("click", function () { setNav(false); }); });
    doc.addEventListener("click", function (e) {
      if (mnav.classList.contains("is-open") && !e.target.closest("#mobile-nav, .nav-toggle")) setNav(false);
    });
  }

  /* ---------------- Scrollspy ---------------- */
  var spyLinks = $$("[data-spy]");
  if (spyLinks.length && HAS_IO) {
    var spyMap = {};
    spyLinks.forEach(function (a) { spyMap[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        spyLinks.forEach(function (a) { a.classList.remove("is-active"); a.removeAttribute("aria-current"); });
        var link = spyMap[en.target.id];
        if (link) { link.classList.add("is-active"); link.setAttribute("aria-current", "true"); }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main > section[id]").forEach(function (s) { spy.observe(s); });
  }

  /* ---------------- Reveal + section views ---------------- */
  var reveals = $$(".reveal");
  if (!REDUCE && HAS_IO) {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); rio.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { rio.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }
  if (HAS_IO) {
    var seen = {};
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var id = en.target.id;
        if (en.isIntersecting && !seen[id]) { seen[id] = true; track("section_view", { section: id }); }
      });
    }, { threshold: 0.3 });
    $$("main > section[id]").forEach(function (s) { so.observe(s); });
  }

  /* ---------------- Hero rotator (typewriter) ---------------- */
  var rot = $("[data-rotator]");
  if (rot && !REDUCE) {
    var phrases = [];
    try { phrases = JSON.parse(rot.getAttribute("data-rotator")); } catch (e) { phrases = []; }
    var chars = function (s) { return Array.from ? Array.from(s) : s.split(""); };
    var pIndex = 0;
    var typeNext = function () {
      var cur = chars(rot.textContent);
      var del = setInterval(function () {
        cur.pop();
        rot.textContent = cur.join("");
        if (cur.length) return;
        clearInterval(del);
        pIndex = (pIndex + 1) % phrases.length;
        var target = chars(phrases[pIndex]), k = 0;
        var add = setInterval(function () {
          k++;
          rot.textContent = target.slice(0, k).join("");
          if (k >= target.length) { clearInterval(add); setTimeout(typeNext, 2600); }
        }, 55);
      }, 26);
    };
    if (phrases.length > 1) setTimeout(typeNext, 2800);
  }

  /* ---------------- Hero tilt + parallax ---------------- */
  var stage = $("[data-tilt]");
  if (stage && FINE && !REDUCE) {
    var tiltEl = $(".tilt-target", stage);
    var floats = $$(".float-card", stage);
    var tiltRaf = 0, px = 0, py = 0;
    var applyTilt = function () {
      tiltRaf = 0;
      var wide = window.innerWidth >= 1024;
      tiltEl.style.setProperty("--ry", ((wide ? 9 : 0) + px * 10).toFixed(2) + "deg");
      tiltEl.style.setProperty("--rx", ((wide ? 4 : 0) - py * 8).toFixed(2) + "deg");
      floats.forEach(function (f) {
        var d = +f.getAttribute("data-depth") || 20;
        f.style.translate = (px * d).toFixed(1) + "px " + (py * d).toFixed(1) + "px";
      });
    };
    stage.addEventListener("pointermove", function (e) {
      var r = stage.getBoundingClientRect();
      px = (e.clientX - r.left) / r.width - 0.5;
      py = (e.clientY - r.top) / r.height - 0.5;
      if (!tiltRaf) tiltRaf = requestAnimationFrame(applyTilt);
    });
    stage.addEventListener("pointerleave", function () {
      tiltEl.style.removeProperty("--rx");
      tiltEl.style.removeProperty("--ry");
      floats.forEach(function (f) { f.style.translate = ""; });
    });
  }

  /* ---------------- Hotspots ---------------- */
  $$(".hs").forEach(function (hs) {
    var x = parseFloat(hs.style.getPropertyValue("--x"));
    var y = parseFloat(hs.style.getPropertyValue("--y"));
    if (x < 30) hs.classList.add("is-l");
    else if (x > 70) hs.classList.add("is-r");
    if (y < 24) hs.classList.add("is-t");
  });
  function linkList(hs, on) {
    var n = hs.getAttribute("data-n");
    var panel = hs.closest(".shot-panel");
    if (!n || !panel) return;
    var li = $('.hs-list li[data-n="' + n + '"]', panel);
    if (li) li.classList.toggle("is-active", on);
  }
  doc.addEventListener("click", function (e) {
    if (e.target.closest(".hs-list")) return;
    var hs = e.target.closest(".hs");
    $$(".hs.is-active").forEach(function (h) {
      if (h !== hs) { h.classList.remove("is-active"); linkList(h, false); }
    });
    if (!hs) return;
    var on = !hs.classList.contains("is-active");
    hs.classList.toggle("is-active", on);
    linkList(hs, on);
    if (on) track("hotspot_open", { label: hs.getAttribute("aria-label") || "" });
  });
  $$(".hs[data-n]").forEach(function (hs) {
    ["mouseenter", "focus"].forEach(function (t) { hs.addEventListener(t, function () { linkList(hs, true); }); });
    ["mouseleave", "blur"].forEach(function (t) {
      hs.addEventListener(t, function () { if (!hs.classList.contains("is-active")) linkList(hs, false); });
    });
  });
  $$(".hs-list li").forEach(function (li) {
    var panel = li.closest(".shot-panel");
    var hs = panel && $('.hs[data-n="' + li.getAttribute("data-n") + '"]', panel);
    if (!hs) return;
    li.addEventListener("mouseenter", function () { hs.classList.add("is-active"); li.classList.add("is-active"); });
    li.addEventListener("mouseleave", function () { hs.classList.remove("is-active"); li.classList.remove("is-active"); });
    li.addEventListener("click", function () {
      if (FINE) return;
      var on = !hs.classList.contains("is-active");
      $$(".hs.is-active", panel).forEach(function (h) { h.classList.remove("is-active"); linkList(h, false); });
      hs.classList.toggle("is-active", on);
      li.classList.toggle("is-active", on);
    });
  });

  /* ---------------- Before / after slider ---------------- */
  var ba = $("[data-ba]");
  if (ba) {
    var baRange = $(".ba-range", ba);
    var dragging = false, pending = false, sx = 0, sy = 0, userMoved = false;
    var setPos = function (p) {
      p = Math.max(0, Math.min(100, p));
      ba.style.setProperty("--pos", p.toFixed(2) + "%");
      baRange.value = Math.round(p);
    };
    var fromEvent = function (e) {
      var r = ba.getBoundingClientRect();
      return (e.clientX - r.left) / r.width * 100;
    };
    var startDrag = function (e) {
      dragging = true; userMoved = true;
      ba.classList.add("is-drag");
      try { ba.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
    };
    ba.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse") {
        if (e.button !== 0) return;
        e.preventDefault();
        startDrag(e); setPos(fromEvent(e));
      } else { pending = true; sx = e.clientX; sy = e.clientY; }
    });
    ba.addEventListener("pointermove", function (e) {
      if (pending) {
        var dx = Math.abs(e.clientX - sx), dy = Math.abs(e.clientY - sy);
        if (dx > 6 && dx > dy) { pending = false; startDrag(e); }
        else if (dy > 10) pending = false;
      }
      if (dragging) setPos(fromEvent(e));
    });
    var endDrag = function (e) {
      if (pending && e && e.type === "pointerup") { userMoved = true; setPos(fromEvent(e)); }
      pending = false;
      if (dragging) { dragging = false; ba.classList.remove("is-drag"); track("before_after_drag"); }
    };
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (t) { ba.addEventListener(t, endDrag); });
    baRange.addEventListener("input", function () { userMoved = true; setPos(+baRange.value); });
    onVisible(ba, function () {
      var seq = [[50, 27, 700], [27, 73, 1100], [73, 50, 800]], i = 0;
      (function next() {
        if (userMoved || i >= seq.length) return;
        var s = seq[i++];
        tween(s[0], s[1], s[2], function (v) { if (!userMoved) setPos(v); }, function () { setTimeout(next, 120); });
      })();
    }, { threshold: 0.55 });
  }

  /* ---------------- Problem → solution switch + flip cards ---------------- */
  var pain = $(".pain-switch");
  var flips = $$(".flip");
  function setMode(mode) {
    pain.setAttribute("data-mode", mode);
    $$("button", pain).forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-mode") === mode ? "true" : "false");
    });
    flips.forEach(function (f, i) {
      setTimeout(function () { f.classList.toggle("is-flipped", mode === "after"); }, REDUCE ? 0 : i * 90);
    });
  }
  if (pain) {
    $$("button", pain).forEach(function (b) {
      b.addEventListener("click", function () {
        setMode(b.getAttribute("data-mode"));
        track("pain_switch", { mode: b.getAttribute("data-mode") });
      });
    });
  }
  flips.forEach(function (f) {
    var flip = function () { f.classList.toggle("is-flipped"); track("flip_card"); };
    f.addEventListener("click", flip);
    f.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); }
    });
  });

  /* ---------------- Orbit ---------------- */
  var orbit = $("[data-orbit]");
  if (orbit) {
    var nodes = $$(".orbit-node", orbit);
    var oDetail = $(".orbit-detail", orbit);
    var oUse = $(".od-ic use", orbit);
    var oTitle = $(".od-title", orbit);
    var oText = $(".od-text", orbit);
    var oIndex = 0, oTimer = null, oTouched = false;
    var selectNode = function (n) {
      nodes.forEach(function (x) {
        x.classList.toggle("is-active", x === n);
        x.setAttribute("aria-pressed", x === n ? "true" : "false");
      });
      oUse.setAttribute("href", "#" + n.getAttribute("data-icon"));
      oTitle.textContent = n.getAttribute("data-title");
      oText.textContent = n.getAttribute("data-text");
      swapAnim(oDetail);
    };
    var stopAuto = function () { clearInterval(oTimer); oTimer = null; };
    var startAuto = function () {
      if (REDUCE || oTouched || oTimer) return;
      oTimer = setInterval(function () { oIndex = (oIndex + 1) % nodes.length; selectNode(nodes[oIndex]); }, 3200);
    };
    nodes.forEach(function (n, i) {
      n.addEventListener("click", function () {
        oTouched = true; stopAuto(); oIndex = i; selectNode(n);
        track("orbit_select", { module: n.getAttribute("data-title") });
      });
      n.addEventListener("mouseenter", function () { if (FINE) { stopAuto(); oIndex = i; selectNode(n); } });
    });
    $(".orbit", orbit).addEventListener("mouseleave", startAuto);
    watchVisibility(orbit, function (v) { if (v) startAuto(); else stopAuto(); }, 0.4);
  }

  /* ---------------- Ad video ---------------- */
  var vWrap = $("#video-wrap");
  var vCover = $("#video-cover");
  var videoEl = null;
  function playVideo(source) {
    if (!vWrap) return;
    if (videoEl) { var pp = videoEl.play(); if (pp && pp.catch) pp.catch(function () {}); return; }
    videoEl = doc.createElement("video");
    videoEl.controls = true;
    videoEl.playsInline = true;
    videoEl.preload = "auto";
    videoEl.poster = "assets/img/ad-poster.webp";
    videoEl.setAttribute("aria-label", "إعلان سنتر مانجر برو");
    videoEl.src = VIDEO_SRC;
    vWrap.appendChild(videoEl);
    if (vCover) vCover.remove();
    var p = videoEl.play();
    if (p && p.catch) p.catch(function () { /* autoplay blocked: controls stay visible */ });
    videoEl.focus();
    track("video_play", { location: source || "video_section" });
    var marks = {};
    videoEl.addEventListener("timeupdate", function () {
      if (!videoEl.duration) return;
      var pct = videoEl.currentTime / videoEl.duration * 100;
      [25, 50, 75].forEach(function (m) {
        if (!marks[m] && pct >= m) { marks[m] = true; track("video_progress", { percent: m }); }
      });
    });
    videoEl.addEventListener("ended", function () {
      track("video_complete");
      toast("عجبك الإعلان؟ جرّب البرنامج مجاناً 7 أيام");
    });
  }
  if (vCover) vCover.addEventListener("click", function () { playVideo("video_section"); });
  $$("[data-play-video]").forEach(function (b) {
    b.addEventListener("click", function (e) {
      e.preventDefault();
      var sec = $("#video");
      if (sec) sec.scrollIntoView({ behavior: REDUCE ? "auto" : "smooth", block: "center" });
      playVideo(b.getAttribute("data-loc") || "hero");
    });
  });
  watchVisibility(vWrap, function (v) { if (!v && videoEl && !videoEl.paused) videoEl.pause(); }, 0.15);

  /* ---------------- Share ---------------- */
  var shareUrl = location.href.split("#")[0] + "#video";
  var shareText = "سنتر مانجر برو — النظام الأذكى لإدارة السناتر التعليمية. شوف الإعلان:";
  $$("[data-share]").forEach(function (b) {
    var kind = b.getAttribute("data-share");
    if (kind === "native") { if (!navigator.share) return; b.hidden = false; }
    b.addEventListener("click", function () {
      track("share_click", { method: kind });
      if (kind === "whatsapp") window.open(waUrl(shareText + " " + shareUrl, ""), "_blank", "noopener");
      else if (kind === "copy") copyText(shareUrl).then(function () { toast("تم نسخ رابط الإعلان"); });
      else if (kind === "native") navigator.share({ title: doc.title, text: shareText, url: shareUrl }).catch(function () {});
    });
  });

  /* =========================================================
     Feature demos (bento)
     ========================================================= */

  /* ---- Donut: teacher / center / expenses ---- */
  var donutWrap = $("[data-donut]");
  if (donutWrap) {
    var C = 2 * Math.PI * 46;
    var segs = $$(".donut-seg", donutWrap);
    var legend = $$(".donut-legend button", donutWrap);
    var donutSvg = $(".donut", donutWrap);
    var dcLabel = $(".dc-label", donutWrap), dcValue = $(".dc-value", donutWrap), dcSub = $(".dc-sub", donutWrap);
    var pcts = legend.map(function (b) { return parseFloat(b.getAttribute("data-pct")) || 0; });
    segs.forEach(function (s) { s.style.strokeDasharray = "0 " + C.toFixed(2); });
    onVisible(donutWrap, function () {
      var start = 0;
      segs.forEach(function (s, i) {
        var len = Math.max(0, C * pcts[i] / 100 - 1.5);
        s.style.strokeDasharray = len.toFixed(2) + " " + (C - len).toFixed(2);
        s.style.strokeDashoffset = (-start).toFixed(2);
        start += C * pcts[i] / 100;
      });
    }, { threshold: 0.4 });
    var focusSeg = function (i) {
      donutSvg.classList.toggle("has-focus", i !== null);
      segs.forEach(function (s, k) { s.classList.toggle("is-on", k === i); });
      legend.forEach(function (b, k) { b.classList.toggle("is-active", k === i); });
      if (i === null) {
        dcLabel.textContent = "إيراد الحصص"; dcValue.textContent = "28,438"; dcSub.textContent = "ج.م · آخر 30 يوم";
      } else {
        var b = legend[i];
        dcLabel.textContent = b.getAttribute("data-label");
        dcValue.textContent = b.getAttribute("data-value");
        dcSub.textContent = "ج.م · " + b.getAttribute("data-pct");
      }
    };
    legend.forEach(function (b, i) {
      b.addEventListener("mouseenter", function () { focusSeg(i); });
      b.addEventListener("focus", function () { focusSeg(i); });
      b.addEventListener("click", function () { focusSeg(!FINE && b.classList.contains("is-active") ? null : i); });
    });
    segs.forEach(function (s, i) {
      s.addEventListener("mouseenter", function () { focusSeg(i); });
      s.addEventListener("click", function () { focusSeg(i); });
    });
    donutWrap.addEventListener("mouseleave", function () { focusSeg(null); });
  }

  /* ---- Dropout radar ---- */
  var radarWrap = $("[data-radar]");
  if (radarWrap) {
    var blips = $$(".blip", radarWrap);
    var rInfo = $(".radar-info", radarWrap);
    var riTag = $(".ri-tag", rInfo), riName = $(".ri-name", rInfo), riGroup = $(".ri-group", rInfo), riWhy = $(".ri-why", rInfo);
    var rIndex = 0, rTimer = null, rTouched = false;
    var showBlip = function (b) {
      blips.forEach(function (x) { x.classList.toggle("is-active", x === b); });
      var low = b.classList.contains("blip--low");
      riTag.textContent = low ? "متابعة" : "تنبيه";
      riTag.classList.toggle("is-low", low);
      riName.textContent = b.getAttribute("data-name");
      riGroup.textContent = b.getAttribute("data-group");
      riWhy.textContent = b.getAttribute("data-why");
      swapAnim(rInfo);
    };
    blips.forEach(function (b, i) {
      b.addEventListener("click", function () {
        rTouched = true; clearInterval(rTimer); rTimer = null; rIndex = i; showBlip(b);
        track("radar_blip");
      });
    });
    watchVisibility(radarWrap, function (v) {
      if (v && !rTouched && !REDUCE && !rTimer) {
        rTimer = setInterval(function () { rIndex = (rIndex + 1) % blips.length; showBlip(blips[rIndex]); }, 4000);
      } else if (!v) { clearInterval(rTimer); rTimer = null; }
    }, 0.4);
  }

  /* ---- Silent watcher live feed ---- */
  var watchList = $("[data-watch] .watch-list");
  if (watchList) {
    var TONE = {
      green: "background:rgba(16,185,129,.16);color:#6ee7b7",
      amber: "background:rgba(245,158,11,.16);color:#fcd34d",
      violet: "background:rgba(139,92,246,.2);color:#c4b5fd",
      red: "background:rgba(239,68,68,.16);color:#fca5a5",
      blue: "background:rgba(61,107,255,.2);color:#a3b6ff"
    };
    var EVENTS = [
      { ic: "i-wallet", tone: "green", t: "تحصيل حصة", d: "آدم شريف · رياضيات 2 ث · بواسطة: سارة", a: "+70" },
      { ic: "i-edit", tone: "amber", t: "تعديل مبلغ دفعة", d: "من 70 إلى 50 · بواسطة: مساعد 2", a: "−20", flag: true },
      { ic: "i-tag", tone: "violet", t: "خصم على اشتراك", d: "خصم أخوات · فيزياء 3 ث", a: "−50" },
      { ic: "i-wallet", tone: "green", t: "بيع اشتراك شهري", d: "آية عادل · 8 حصص", a: "+480" },
      { ic: "i-trash", tone: "red", t: "حذف دفعة مسجّلة", d: "يوسف كمال · بواسطة: مساعد 2", a: "−100", flag: true },
      { ic: "i-chart", tone: "blue", t: "تسجيل مصروف", d: "أدوات مكتبية · بواسطة: المدير", a: "−150" }
    ];
    var wIndex = 0, wTimer = null;
    var pushEvent = function () {
      var ev = EVENTS[wIndex++ % EVENTS.length];
      var li = doc.createElement("li");
      li.className = "w-item" + (ev.flag ? " is-flag" : "");
      li.innerHTML = '<span class="w-ic" style="' + TONE[ev.tone] + '"><svg class="icon" aria-hidden="true"><use href="#' + ev.ic + '"/></svg></span>' +
        '<span class="w-txt"><b></b><small></small></span><span class="w-amt" dir="ltr"></span>';
      $("b", li).textContent = ev.t + (ev.flag ? " ⚠" : "");
      $("small", li).textContent = ev.d;
      $(".w-amt", li).textContent = ev.a;
      watchList.insertBefore(li, watchList.firstChild);
      var items = $$(".w-item:not(.is-out)", watchList);
      if (items.length > 4) {
        var last = items[items.length - 1];
        last.classList.add("is-out");
        setTimeout(function () { last.remove(); }, 360);
      }
    };
    for (var w = 0; w < 4; w++) pushEvent();
    watchVisibility(watchList, function (v) {
      if (v && !wTimer && !REDUCE) wTimer = setInterval(pushEvent, 2800);
      else if (!v) { clearInterval(wTimer); wTimer = null; }
    }, 0.3);
  }

  /* ---- WhatsApp parent report demo ---- */
  var waDemo = $("[data-wa-demo]");
  if (waDemo) {
    var chat = $(".phone-chat", waDemo);
    var waSeg = $(".seg", waDemo);
    var waSend = $("[data-wa-send]", waDemo);
    var msgType = "attendance", waBusy = false;
    var TEXTS = {
      attendance: "ولي أمر الطالب/ آدم شريف\nنحيطكم علماً بحضور الطالب حصة الرياضيات اليوم ✅\nحضور الشهر: 7 من 8 حصص\n— سنترك التعليمي",
      grades: "ولي أمر الطالب/ آدم شريف\nدرجة امتحان الرياضيات: 18 من 20 🌟\nأداء ممتاز، استمر!\n— سنترك التعليمي"
    };
    var REPLIES = { attendance: "شكراً جداً على المتابعة 🙏", grades: "ربنا يبارك فيكم، شكراً 🌹" };
    var nowTime = function () {
      var d = new Date(), h = d.getHours(), m = d.getMinutes(), am = h < 12;
      h = h % 12 || 12;
      return h + ":" + (m < 10 ? "0" : "") + m + (am ? " ص" : " م");
    };
    var addMsg = function (text, out) {
      var m = doc.createElement("div");
      m.className = "msg " + (out ? "msg--out" : "msg--in");
      m.textContent = text;
      var meta = doc.createElement("span");
      meta.className = "msg-meta";
      meta.innerHTML = "<span></span>" + (out ? '<span class="ticks">✓</span>' : "");
      meta.firstChild.textContent = nowTime();
      m.appendChild(meta);
      chat.appendChild(m);
      while (chat.children.length > 4) chat.firstChild.remove();
      return m;
    };
    var sendDemo = function () {
      if (waBusy) return;
      waBusy = true; waSend.disabled = true;
      var m = addMsg(TEXTS[msgType], true);
      var ticks = $(".ticks", m);
      setTimeout(function () { ticks.textContent = "✓✓"; }, 700);
      setTimeout(function () { ticks.classList.add("is-read"); }, 1500);
      setTimeout(function () {
        var typing = doc.createElement("div");
        typing.className = "typing";
        typing.innerHTML = "<span></span><span></span><span></span>";
        chat.appendChild(typing);
        setTimeout(function () {
          typing.remove();
          addMsg(REPLIES[msgType], false);
          waBusy = false; waSend.disabled = false;
        }, 1400);
      }, 1900);
    };
    waSend.addEventListener("click", function () { sendDemo(); track("wa_demo_send", { type: msgType }); });
    $$("button", waSeg).forEach(function (b) {
      b.addEventListener("click", function () { setPressed(waSeg, b); msgType = b.getAttribute("data-msg"); });
    });
    onVisible(waDemo, function () { setTimeout(sendDemo, 600); }, { threshold: 0.5 });
  }

  /* ---- Cloud backup demo ---- */
  var backup = $("[data-backup]");
  if (backup) {
    var bkPct = $(".bk-pct", backup), bkBar = $(".bk-bar span", backup), bkSteps = $$(".bk-steps li", backup);
    var bkStatus = $(".bk-status span", backup), bkBtn = $("[data-backup-run]", backup);
    var setSteps = function (active) {
      bkSteps.forEach(function (li, i) {
        li.classList.toggle("is-done", i < active || active >= bkSteps.length);
        li.classList.toggle("is-active", i === active);
      });
    };
    setSteps(bkSteps.length);
    var LABELS = ["جاري تجهيز النسخة…", "جاري تشفير البيانات…", "جاري الرفع للسحابة…"];
    bkBtn.addEventListener("click", function () {
      if (backup.classList.contains("is-running")) return;
      backup.classList.add("is-running");
      bkBtn.disabled = true;
      tween(0, 100, 3200, function (v) {
        bkPct.textContent = Math.round(v) + "%";
        bkBar.style.width = v + "%";
        var step = v < 25 ? 0 : v < 55 ? 1 : v < 100 ? 2 : 3;
        setSteps(step);
        if (step < 3) bkStatus.textContent = LABELS[step];
      }, function () {
        setSteps(bkSteps.length);
        backup.classList.remove("is-running");
        bkBtn.disabled = false;
        bkStatus.textContent = "آخر نسخة: الآن — مشفّرة ومرفوعة";
        toast("تمت النسخة الاحتياطية (محاكاة توضيحية)");
      });
      track("backup_demo");
    });
  }

  /* ---- Users & permissions demo ---- */
  var roles = $("[data-roles]");
  if (roles) {
    var ROLES = {
      admin: { av: "م", name: "مدير السنتر", scope: "نطاق العمل: كل البيانات", badge: "إدارة السنتر", assist: false, groups: ["math2", "math3", "phys3", "chem1"] },
      teacher: { av: "ع", name: "مساعد أ. محمد", scope: "نطاق العمل: كل مجموعات أ. محمد عبد الرحمن", badge: "مساعد مدرس", assist: true, groups: ["math2", "math3"] },
      group: { av: "ن", name: "مساعدة مجموعة الفيزياء", scope: "نطاق العمل: فيزياء 3 ثانوي فقط", badge: "مساعد مدرس", assist: true, groups: ["phys3"] }
    };
    var rSeg = $(".seg", roles), rUser = $(".roles-user", roles);
    var rAv = $(".ru-avatar", roles), rName = $(".ru-name", roles), rScope = $(".ru-scope", roles), rBadge = $(".ru-badge", roles);
    var rGroups = $$(".roles-groups li", roles), rCount = $(".roles-count b", roles);
    $$("button", rSeg).forEach(function (b) {
      b.addEventListener("click", function () {
        var r = ROLES[b.getAttribute("data-role")];
        if (!r) return;
        setPressed(rSeg, b);
        rAv.textContent = r.av; rName.textContent = r.name; rScope.textContent = r.scope;
        rBadge.textContent = r.badge; rBadge.classList.toggle("is-assist", r.assist);
        rGroups.forEach(function (li, i) {
          setTimeout(function () {
            li.classList.toggle("is-locked", r.groups.indexOf(li.getAttribute("data-g")) < 0);
          }, REDUCE ? 0 : i * 70);
        });
        rCount.textContent = r.groups.length;
        swapAnim(rUser);
        track("roles_demo", { role: b.getAttribute("data-role") });
      });
    });
  }

  /* =========================================================
     Playground: session screen simulation
     ========================================================= */
  var pg = $("[data-pg]");
  if (pg) {
    var STUDENTS = [
      { n: "آدم شريف", c: "#3d6bff" },
      { n: "آية عادل", c: "#8b5cf6", sub: 4 },
      { n: "أحمد إبراهيم", c: "#06b6d4" },
      { n: "إبراهيم طارق", c: "#f59e0b" },
      { n: "تسنيم جمال", c: "#ec4899" },
      { n: "حبيبة سامح", c: "#10b981" }
    ];
    var ICON_OK = '<svg class="icon" aria-hidden="true"><use href="#i-check"/></svg>';
    var ICON_X = '<svg class="icon" aria-hidden="true"><use href="#i-x"/></svg>';
    var pgState = [], price = 70, pct = 75, pgTouched = false;
    var pgBody = $(".pg-body", pg), pctInput = $("#pg-pct", pg), pctOut = $("#pg-pct-out", pg), priceSeg = $(".seg", pg);
    var splitT = $(".pg-split-t", pg), splitC = $(".pg-split-c", pg);
    var statEls = {}, shown = {}, tokens = {};
    $$("[data-stat]", pg).forEach(function (el) { statEls[el.getAttribute("data-stat")] = el; shown[el.getAttribute("data-stat")] = 0; });
    var money = function (v) { return fmt1(v) + " ج.م"; };
    var resetState = function () {
      pgState = STUDENTS.map(function () { return { present: false, paid: false, touched: false }; });
    };
    var totals = function () {
      var present = 0, paid = 0, unpaid = 0;
      pgState.forEach(function (st, i) {
        if (st.present) present++;
        if (st.paid) paid++;
        if (st.present && !st.paid && !STUDENTS[i].sub) unpaid++;
      });
      var total = paid * price, teacher = total * pct / 100;
      return { present: present, unpaid: unpaid, total: total, teacher: teacher, center: total - teacher };
    };
    var animateStat = function (key, to, format) {
      var el = statEls[key];
      if (!el) return;
      var from = shown[key];
      shown[key] = to;
      var tok = (tokens[key] || 0) + 1;
      tokens[key] = tok;
      if (from === to) { el.textContent = format(to); return; }
      tween(from, to, 450, function (v) { if (tokens[key] === tok) el.textContent = format(v); });
      var box = el.parentNode;
      box.classList.remove("is-bump"); void box.offsetWidth; box.classList.add("is-bump");
    };
    var renderRows = function () {
      $$(".pg-row", pgBody).forEach(function (row, i) {
        var s = STUDENTS[i], st = pgState[i];
        row.classList.toggle("is-present", st.present);
        var att = $(".tg.att", row), pay = $(".tg.pay", row);
        att.setAttribute("aria-pressed", st.present ? "true" : "false");
        att.classList.toggle("is-touched", st.touched);
        att.innerHTML = st.present ? ICON_OK + "حاضر" : (st.touched ? ICON_X + "غائب" : "حضور؟");
        if (s.sub) {
          $(".pg-type", row).textContent = "اشتراك · باقي " + (s.sub - (st.present ? 1 : 0)) + " حصص";
          pay.textContent = "من الاشتراك";
          pay.disabled = true;
        } else {
          pay.setAttribute("aria-pressed", st.paid ? "true" : "false");
          pay.innerHTML = st.paid ? ICON_OK + "دفع " + price : (st.present ? "لم يدفع" : "دفع؟");
        }
        var dist = $(".pg-dist", row);
        if (st.paid) {
          dist.innerHTML = 'مدرس <span class="t"></span> · سنتر <span class="c"></span>';
          $(".t", dist).textContent = fmt1(price * pct / 100);
          $(".c", dist).textContent = fmt1(price - price * pct / 100);
        } else {
          dist.textContent = s.sub && st.present ? "حصة مخصومة من الاشتراك" : "—";
        }
      });
    };
    var pgUpdate = function () {
      renderRows();
      var t = totals();
      animateStat("present", t.present, function (v) { return Math.round(v) + " / " + STUDENTS.length; });
      animateStat("total", t.total, money);
      animateStat("teacher", t.teacher, money);
      animateStat("center", t.center, money);
      animateStat("unpaid", t.unpaid, function (v) { return String(Math.round(v)); });
      splitT.style.width = (t.total ? pct : 0) + "%";
      splitC.style.width = (t.total ? 100 - pct : 0) + "%";
    };
    var buildRows = function () {
      pgBody.innerHTML = "";
      STUDENTS.forEach(function (s, i) {
        var row = doc.createElement("div");
        row.className = "pg-row";
        row.setAttribute("role", "row");
        row.innerHTML =
          '<span class="pg-name" role="cell"><span class="pg-av" aria-hidden="true"></span><span class="pg-n"></span></span>' +
          '<span class="pg-type' + (s.sub ? " is-sub" : "") + '" role="cell">بالحصة</span>' +
          '<span class="pg-att" role="cell"><button type="button" class="tg att" aria-pressed="false"></button></span>' +
          '<span class="pg-pay" role="cell"><button type="button" class="tg pay" aria-pressed="false"></button></span>' +
          '<span class="pg-dist" role="cell">—</span>';
        var av = $(".pg-av", row);
        av.style.background = s.c;
        av.textContent = s.n.charAt(0);
        $(".pg-n", row).textContent = s.n;
        $(".tg.att", row).setAttribute("aria-label", "حضور " + s.n);
        $(".tg.pay", row).setAttribute("aria-label", "دفع " + s.n);
        $(".tg.att", row).addEventListener("click", function () {
          var st = pgState[i];
          pgTouched = true;
          st.present = !st.present; st.touched = true;
          if (!st.present) st.paid = false;
          pgUpdate();
        });
        $(".tg.pay", row).addEventListener("click", function () {
          if (s.sub) return;
          var st = pgState[i];
          pgTouched = true;
          st.paid = !st.paid;
          if (st.paid) { st.present = true; st.touched = true; }
          pgUpdate();
        });
        pgBody.appendChild(row);
      });
    };
    var syncRange = function () {
      pctInput.style.setProperty("--p", ((pct - 50) / 40 * 100) + "%");
      pctOut.textContent = pct + "%";
    };
    $$("button", priceSeg).forEach(function (b) {
      b.addEventListener("click", function () {
        setPressed(priceSeg, b);
        price = +b.getAttribute("data-price");
        pgUpdate();
        track("pg_price", { price: price });
      });
    });
    pctInput.addEventListener("input", function () { pct = +pctInput.value; syncRange(); pgUpdate(); });
    $("[data-pg-all]", pg).addEventListener("click", function () {
      pgTouched = true;
      pgState.forEach(function (st) { st.present = true; st.touched = true; });
      pgUpdate();
      track("pg_mark_all");
    });
    $("[data-pg-reset]", pg).addEventListener("click", function () { resetState(); pgUpdate(); });
    $("[data-pg-save]", pg).addEventListener("click", function () {
      var t = totals();
      if (!t.present) { toast("سجّل حضور طالب واحد على الأقل الأول", "warn"); return; }
      toast("تم حفظ الحصة: " + t.present + " حاضر · " + fmt(t.total) + " ج.م محصّل");
      if (t.unpaid) setTimeout(function () { toast(t.unpaid + " طالب لم يدفع — يتسجلوا في المديونيات تلقائياً", "warn"); }, 800);
      track("pg_save", { present: t.present, total: t.total });
    });
    resetState();
    buildRows();
    syncRange();
    pgUpdate();
    onVisible(pg, function () {
      if (REDUCE) return;
      var demo = [[0, "paid"], [1, "present"], [2, "paid"], [3, "present"]];
      demo.forEach(function (d, k) {
        setTimeout(function () {
          if (pgTouched) return;
          var st = pgState[d[0]];
          st.present = true; st.touched = true;
          if (d[1] === "paid") st.paid = true;
          pgUpdate();
        }, 500 + k * 650);
      });
    }, { threshold: 0.35 });
  }

  /* =========================================================
     Screens showcase (tabs + auto-advance)
     ========================================================= */
  var showcase = $("[data-showcase]");
  var tabs = $$(".shot-tab");
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      var panel = doc.getElementById(t.getAttribute("aria-controls"));
      if (panel) panel.hidden = !on;
    });
    $$(".hs.is-active").forEach(function (h) { h.classList.remove("is-active"); linkList(h, false); });
    $$(".hs-list li.is-active").forEach(function (li) { li.classList.remove("is-active"); });
    if (focus) tab.focus();
    var strip = tab.parentNode;
    if (strip.scrollWidth > strip.clientWidth + 2) {
      var sr = strip.getBoundingClientRect(), tr = tab.getBoundingClientRect();
      strip.scrollBy({ left: (tr.left + tr.width / 2) - (sr.left + sr.width / 2), behavior: REDUCE ? "auto" : "smooth" });
    }
  }
  if (showcase && tabs.length) {
    var showAuto = !REDUCE;
    var stopShowAuto = function () { showAuto = false; showcase.classList.remove("is-auto"); };
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () {
        stopShowAuto();
        selectTab(t);
        track("screenshot_view", { screen: t.id });
      });
      t.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = tabs[(i + 1) % tabs.length];
        if (e.key === "ArrowRight" || e.key === "ArrowUp") next = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === "Home") next = tabs[0];
        if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); stopShowAuto(); selectTab(next, true); }
      });
    });
    showcase.addEventListener("animationend", function (e) {
      if (e.animationName !== "tabprog" || !showAuto) return;
      var cur = 0;
      tabs.forEach(function (t, i) { if (t.getAttribute("aria-selected") === "true") cur = i; });
      selectTab(tabs[(cur + 1) % tabs.length]);
    });
    showcase.addEventListener("click", function (e) { if (e.target.closest(".hs, .shot-zoom, .hs-layer > img, .hs-list")) stopShowAuto(); });
    showcase.addEventListener("mouseenter", function () { showcase.classList.add("is-paused"); });
    showcase.addEventListener("mouseleave", function () { showcase.classList.remove("is-paused"); });
    showcase.addEventListener("focusin", function () { showcase.classList.add("is-paused"); });
    showcase.addEventListener("focusout", function () { showcase.classList.remove("is-paused"); });
    watchVisibility(showcase, function (v) { if (showAuto) showcase.classList.toggle("is-auto", v); }, 0.35);
  }

  /* ---------------- Lightbox ---------------- */
  var lb = $("#lightbox");
  var lbImg = lb && $("img", lb);
  var lbLast = null;
  function openLb(src, alt) {
    lbLast = doc.activeElement;
    lbImg.src = src;
    lbImg.alt = alt || "";
    lb.hidden = false;
    requestAnimationFrame(function () { lb.classList.add("is-open"); });
    $(".lightbox-close", lb).focus();
    doc.body.style.overflow = "hidden";
  }
  function closeLb() {
    lb.classList.remove("is-open");
    doc.body.style.overflow = "";
    setTimeout(function () { lb.hidden = true; }, 220);
    if (lbLast && lbLast.focus) lbLast.focus();
  }
  if (lb) {
    doc.addEventListener("click", function (e) {
      var trigger = e.target.closest(".shot-zoom, .shot-frame .hs-layer > img");
      if (!trigger) return;
      var img = $(".hs-layer > img", trigger.closest(".shot-frame"));
      openLb(img.currentSrc || img.src, img.alt);
      track("screenshot_zoom");
    });
    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target === lbImg || e.target.closest(".lightbox-close")) closeLb();
    });
  }

  /* ---------------- Price count-up ---------------- */
  $$("[data-count]").forEach(function (el) {
    var to = +el.getAttribute("data-count");
    if (!to || REDUCE) return;
    el.textContent = "0";
    onVisible(el, function () { tween(0, to, 1300, function (v) { el.textContent = fmt(v); }); }, { threshold: 0.6 });
  });

  /* ---------------- Copy checksum ---------------- */
  $$("[data-copy]").forEach(function (btn) {
    var label = $("span", btn);
    btn.addEventListener("click", function () {
      copyText(btn.getAttribute("data-copy")).then(function () {
        btn.classList.add("is-done");
        label.textContent = "تم النسخ";
        setTimeout(function () { btn.classList.remove("is-done"); label.textContent = "نسخ"; }, 2000);
      });
    });
  });

  /* ---------------- Verify downloaded file (SHA-256, in-browser) ---------------- */
  var verify = $("[data-verify]");
  if (verify) {
    var vInput = $("#verify-file");
    var vOut = $(".verify-result", verify);
    var svgIcon = function (id) { return '<svg class="icon" aria-hidden="true"><use href="#' + id + '"/></svg>'; };
    var esc = function (s) {
      return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]; });
    };
    var showResult = function (kind, html) {
      vOut.hidden = false;
      vOut.className = "verify-result" + (kind ? " is-" + kind : "");
      vOut.innerHTML = html;
    };
    var checkFile = function (file) {
      if (!file) return;
      track("verify_start");
      if (!(window.crypto && crypto.subtle && file.arrayBuffer)) {
        showResult("bad", svgIcon("i-alert") + "<div><strong>المتصفح ده مش بيدعم الفحص التلقائي</strong>استخدم أمر PowerShell الموجود تحت.</div>");
        return;
      }
      showResult("busy", '<span class="spinner" aria-hidden="true"></span><div><strong>جاري فحص الملف…</strong><span class="mono">' + esc(file.name) + "</span></div>");
      file.arrayBuffer().then(function (buf) {
        return crypto.subtle.digest("SHA-256", buf);
      }).then(function (hash) {
        var hex = Array.prototype.map.call(new Uint8Array(hash), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
        if (hex === FILE_SHA256) {
          showResult("ok", svgIcon("i-shield") + "<div><strong>الملف سليم ومطابق للنسخة الرسمية</strong>البصمة مطابقة 100% — تقدر تشغّله وانت مطمّن.<code>" + hex + "</code></div>");
          track("verify_ok");
        } else {
          showResult("bad", svgIcon("i-alert") + "<div><strong>البصمة غير مطابقة — لا تشغّل هذا الملف</strong>" +
            (file.size !== FILE_SIZE ? "حجم الملف مختلف عن النسخة الرسمية. " : "") +
            "احذفه وحمّل البرنامج من هذه الصفحة فقط، أو كلّمنا على واتساب.<code>" + hex + "</code></div>");
          track("verify_mismatch");
        }
      }).catch(function () {
        showResult("bad", svgIcon("i-alert") + "<div><strong>تعذّر قراءة الملف</strong>جرّب تاني أو استخدم أمر PowerShell الموجود تحت.</div>");
      });
    };
    vInput.addEventListener("change", function () {
      var f = vInput.files && vInput.files[0];
      checkFile(f);
      vInput.value = "";
    });
    ["dragenter", "dragover"].forEach(function (t) {
      verify.addEventListener(t, function (e) { e.preventDefault(); verify.classList.add("is-drag"); });
    });
    verify.addEventListener("dragleave", function (e) {
      if (!verify.contains(e.relatedTarget)) verify.classList.remove("is-drag");
    });
    verify.addEventListener("drop", function (e) {
      e.preventDefault();
      verify.classList.remove("is-drag");
      checkFile(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]);
    });
    ["dragover", "drop"].forEach(function (t) {
      window.addEventListener(t, function (e) {
        if (e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], "Files") >= 0) e.preventDefault();
      });
    });
  }

  /* =========================================================
     FAQ: search, categories, animated accordion
     ========================================================= */
  var faqItems = $$(".faq-item");
  var faqSearch = $("[data-faq-search]");
  var faqEmpty = $(".faq-empty");
  var faqCat = "all";
  var norm = function (s) {
    return (s || "").toLowerCase()
      .replace(/[ً-ْـ]/g, "")
      .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");
  };
  // مرادفات عامية/إنجليزي: لو السؤال فيه كلمة من المجموعة، يتلاقى بأي كلمة تانية منها
  var faqSyn = [
    "excel|xlsx|اكسل|اكسيل|شيت",
    "إنترنت|النت|اوفلاين|offline|اونلاين|online",
    "موبايل|موبيل|تليفون|تلفون|اندرويد|ايفون|mobile|android|iphone",
    "تحديث|ابديت|update",
    "ويندوز|وندوز|windows",
    "واتساب|واتس|whatsapp",
    "فودافون|vodafone|كاش|إنستاباي|instapay|تحويل",
    "احتياطي|باك اب|باكاب|backup",
    "مدرس|استاذ|مستر|teacher",
    "سعر|أسعار|باقة|باقات|اشتراك|فلوس"
  ].map(function (g) { return g.split("|").map(norm); });
  faqItems.forEach(function (d) {
    d._q = $(".q-text", d);
    d._qText = d._q.textContent;
    var t = norm(d.textContent);
    faqSyn.forEach(function (g) {
      if (g.some(function (w) { return t.indexOf(w) >= 0; })) t += " " + g.join(" ");
    });
    d._norm = t;
  });
  function filterFaq() {
    var raw = faqSearch ? faqSearch.value.trim() : "";
    var q = norm(raw);
    var any = false;
    faqItems.forEach(function (d) {
      var cats = (d.getAttribute("data-cat") || "").split(/\s+/);
      var match = (faqCat === "all" || cats.indexOf(faqCat) >= 0) && (!q || d._norm.indexOf(q) >= 0);
      d.hidden = !match;
      if (match) any = true;
      var idx = raw ? d._qText.toLowerCase().indexOf(raw.toLowerCase()) : -1;
      if (idx >= 0) {
        var mark = doc.createElement("mark");
        mark.textContent = d._qText.slice(idx, idx + raw.length);
        d._q.textContent = "";
        d._q.append(d._qText.slice(0, idx), mark, d._qText.slice(idx + raw.length));
      } else {
        d._q.textContent = d._qText;
      }
    });
    if (faqEmpty) faqEmpty.hidden = any;
  }
  $$(".chips button").forEach(function (b) {
    b.addEventListener("click", function () {
      faqCat = b.getAttribute("data-cat");
      setPressed(b.parentNode, b);
      filterFaq();
      track("faq_filter", { category: faqCat });
    });
  });
  if (faqSearch) {
    var faqTimer = null;
    faqSearch.addEventListener("input", function () {
      filterFaq();
      clearTimeout(faqTimer);
      faqTimer = setTimeout(function () {
        var term = faqSearch.value.trim();
        if (term) track("faq_search", { term: term.slice(0, 40) });
      }, 900);
    });
  }
  faqItems.forEach(function (d) {
    var sum = $("summary", d);
    var anim = null, closing = false;
    sum.addEventListener("click", function (e) {
      if (REDUCE || !d.animate) return;
      e.preventDefault();
      var startH = d.offsetHeight;
      if (anim) anim.cancel();
      d.style.overflow = "hidden";
      var opening = !d.open || closing;
      var endH;
      if (opening) { closing = false; d.open = true; endH = d.offsetHeight; }
      else { closing = true; endH = sum.offsetHeight + (d.offsetHeight - d.clientHeight); }
      anim = d.animate({ height: [startH + "px", endH + "px"] }, { duration: opening ? 340 : 260, easing: "cubic-bezier(.22,1,.36,1)" });
      anim.onfinish = function () {
        if (closing) { d.open = false; closing = false; }
        d.style.overflow = "";
        anim = null;
      };
    });
    d.addEventListener("toggle", function () {
      if (d.open) track("faq_open", { question: d._qText.slice(0, 60) });
    });
  });

  /* ---------------- WhatsApp widget ---------------- */
  var waPanel = $("#wa-panel");
  function setWa(open) {
    if (!waPanel) return;
    waPanel.hidden = !open;
    $$("[data-wa-toggle]").forEach(function (b) { b.setAttribute("aria-expanded", open ? "true" : "false"); });
    if (open) track("wa_widget_open");
  }
  $$("[data-wa-toggle]").forEach(function (b) {
    b.addEventListener("click", function (e) { e.stopPropagation(); setWa(waPanel.hidden); });
  });
  $$("[data-wa-close], .wa-quick a").forEach(function (b) { b.addEventListener("click", function () { setWa(false); }); });
  doc.addEventListener("click", function (e) {
    if (waPanel && !waPanel.hidden && !e.target.closest("#wa-widget")) setWa(false);
  });

  /* =========================================================
     Download: desktop confirmation / mobile "send to PC"
     ========================================================= */
  var dlModal = $("#dl-modal");
  var modalLast = null;
  function isMobileDevice() {
    var ua = navigator.userAgent || "";
    if (/Android|iPhone|iPad|iPod|Mobile|Windows Phone/i.test(ua)) return true;
    return navigator.maxTouchPoints > 1 && /Macintosh/.test(ua);
  }
  function openModal(view) {
    if (!dlModal) return;
    modalLast = doc.activeElement;
    $$(".dl-view", dlModal).forEach(function (v) { v.hidden = v.getAttribute("data-view") !== view; });
    $(".modal-card", dlModal).setAttribute("aria-labelledby", view === "mobile" ? "dl-modal-title-m" : "dl-modal-title");
    dlModal.hidden = false;
    requestAnimationFrame(function () { requestAnimationFrame(function () { dlModal.classList.add("is-open"); }); });
    doc.body.style.overflow = "hidden";
    setTimeout(function () { $(".modal-x", dlModal).focus(); }, 60);
  }
  function closeModal() {
    if (!dlModal || dlModal.hidden) return;
    dlModal.classList.remove("is-open");
    doc.body.style.overflow = "";
    setTimeout(function () { dlModal.hidden = true; }, 320);
    if (modalLast && modalLast.focus) modalLast.focus({ preventScroll: true });
  }
  if (dlModal) {
    $$("[data-close]", dlModal).forEach(function (el) { el.addEventListener("click", closeModal); });
    dlModal.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      var f = $$("a[href], button:not([disabled])", $(".modal-card", dlModal)).filter(function (el) { return el.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    var pageLink = location.href.split("#")[0] + "#download";
    var sendPc = $("[data-send-pc]", dlModal);
    if (sendPc) sendPc.href = waUrl("رابط تحميل برنامج سنتر مانجر برو (افتحه من كمبيوتر Windows): " + pageLink, "");
    var copyLinkBtn = $("[data-copy-link]", dlModal);
    if (copyLinkBtn) {
      copyLinkBtn.addEventListener("click", function () {
        copyText(pageLink).then(function () { toast("تم نسخ الرابط — افتحه من الكمبيوتر"); });
        track("send_to_pc", { location: "copy" });
      });
    }
  }
  $$("[data-download]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var loc = a.getAttribute("data-loc") || "";
      if (isMobileDevice()) {
        e.preventDefault();
        track("download_mobile_intercept", { location: loc });
        openModal("mobile");
        return;
      }
      track("download_click", { location: loc, file_name: FILE_NAME, version: "1.0.0" });
      setTimeout(function () { openModal("desktop"); confetti(); }, 250);
    });
  });

  /* ---------------- Escape closes the top-most layer ---------------- */
  doc.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (lb && !lb.hidden) closeLb();
    else if (dlModal && !dlModal.hidden) closeModal();
    else if (waPanel && !waPanel.hidden) setWa(false);
    else setNav(false);
  });

  /* ---------------- Pointer spotlight on cards ---------------- */
  if (FINE && !REDUCE) {
    var spotRaf = 0, spotEv = null;
    doc.addEventListener("pointermove", function (e) {
      spotEv = e;
      if (spotRaf) return;
      spotRaf = requestAnimationFrame(function () {
        spotRaf = 0;
        var t = spotEv.target;
        var el = t && t.closest ? t.closest(".spot") : null;
        if (!el) return;
        var r = el.getBoundingClientRect();
        el.style.setProperty("--mx", (spotEv.clientX - r.left).toFixed(0) + "px");
        el.style.setProperty("--my", (spotEv.clientY - r.top).toFixed(0) + "px");
      });
    }, { passive: true });
  }
})();
