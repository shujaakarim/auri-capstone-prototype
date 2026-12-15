/* ==========================================================================
   AURI — Velvet-Plum Silk Aurora + 3D Card Fan-Out & Flip + Cinema Scroll
   ========================================================================== */
let auroraUniforms = null;

document.addEventListener("DOMContentLoaded", () => {
  initSilkAuroraBackground();
  initSurpriseScroll();
  initMagneticButtons();
  initHeroGreeting();
  initStudio();
  initEvalFilter();
});

/* 1. Velvet-Plum, Electric Peach & Bioluminescent Mint Silk Aurora Shader */
function initSilkAuroraBackground() {
  const canvas = document.getElementById("webglCanvas");
  if (!canvas || typeof THREE === "undefined") return;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  auroraUniforms = {
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    uColorA: { value: new THREE.Color("#060918") }, // Sapphire Midnight
    uColorB: { value: new THREE.Color("#0e3366") }, // Deep Cobalt
    uColorC: { value: new THREE.Color("#0c749e") }, // Electric Cyan
    uColorD: { value: new THREE.Color("#8f5d14") }  // Warm Amber-Gold
  };

  const vertexShader = `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = vec4(position, 1.0); }
  `;

  const fragmentShader = `
    uniform float uTime;
    uniform float uScroll;
    uniform vec2 uResolution;
    uniform vec2 uMouse;
    uniform vec3 uColorA;
    uniform vec3 uColorB;
    uniform vec3 uColorC;
    uniform vec3 uColorD;

    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

    void main() {
      vec2 st = gl_FragCoord.xy / uResolution.xy;
      float aspect = uResolution.x / uResolution.y;
      st.x *= aspect;

      vec2 mouse = uMouse;
      mouse.x *= aspect;
      float dist = distance(st, mouse);

      float t = uTime * 0.17 + uScroll * 1.6;
      vec2 uv = st;
      uv.x += sin(t + uv.y * 2.1) * 0.13 + (mouse.x - 0.5 * aspect) * exp(-dist * 2.2) * 0.16;
      uv.y += cos(t * 0.9 + uv.x * 2.0) * 0.13 + (mouse.y - 0.5) * exp(-dist * 2.2) * 0.16;

      float w1 = sin(uv.x * 2.6 + t) * cos(uv.y * 2.4 - t * 0.8);
      float w2 = sin(uv.x * 3.8 - t * 1.2) + cos(uv.y * 4.2 + t * 0.7);
      float w3 = sin((uv.x + uv.y) * 1.9 + t * 0.6);

      vec3 col = mix(uColorA, uColorB, smoothstep(-0.8, 0.8, w1));
      col = mix(col, uColorC, smoothstep(-1.2, 1.4, w2) * 0.48);
      col = mix(col, uColorD, (w3 * 0.5 + 0.5) * 0.38);
      col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.025;

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: auroraUniforms, depthWrite: false, depthTest: false })
  );
  scene.add(plane);

  let targetMX = 0.5, targetMY = 0.5;
  window.addEventListener("mousemove", (e) => {
    targetMX = e.clientX / window.innerWidth;
    targetMY = 1.0 - e.clientY / window.innerHeight;
  });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    auroraUniforms.uTime.value = clock.getElapsedTime();
    auroraUniforms.uMouse.value.x += (targetMX - auroraUniforms.uMouse.value.x) * 0.04;
    auroraUniforms.uMouse.value.y += (targetMY - auroraUniforms.uMouse.value.y) * 0.04;
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener("resize", () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    auroraUniforms.uResolution.value.set(window.innerWidth, window.innerHeight);
  });
}

/* 2. Multi-Style Surprise Scroll Choreography */
function initSurpriseScroll() {
  const progress = document.getElementById("scrollProgress");
  window.addEventListener("scroll", () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress && max > 0) progress.style.width = `${Math.min(100, (window.scrollY / max) * 100)}%`;
  });

  if (typeof gsap === "undefined") return;
  gsap.registerPlugin(ScrollTrigger);

  if (typeof Lenis !== "undefined") {
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  if (auroraUniforms) {
    gsap.to(auroraUniforms.uScroll, {
      value: 1.0,
      ease: "none",
      scrollTrigger: { trigger: ".scroll-container", start: "top top", end: "bottom bottom", scrub: 0.8 }
    });
  }

  // Hero crisp entrance (zero dim/blur!)
  gsap.from(".line-el", { yPercent: 105, duration: 0.9, stagger: 0.08, ease: "expo.out", clearProps: "transform" });

  // FIRST-PAGE J.A.R.V.I.S. SCROLL CHOREOGRAPHY (Desktop + Mobile!)
  ScrollTrigger.matchMedia({
    "(min-width: 961px)": function () {
      const heroScrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: "#hero",
          start: "top top",
          end: "+=85%",
          pin: true,
          scrub: 0.7,
          anticipatePin: 1
        }
      });

      heroScrollTl
        .to("#jarvisHud", { scale: 1.18, rotationY: -12, rotationX: 6, duration: 1 }, 0)
        .to(".j-n1", { x: 28, y: -18, scale: 1.08, duration: 1 }, 0)
        .to(".j-n2", { x: -28, y: 12, scale: 1.08, duration: 1 }, 0)
        .to(".j-n3", { x: 24, y: 20, scale: 1.08, duration: 1 }, 0);
    },
    "(max-width: 960px)": function () {
      const mHeroTl = gsap.timeline({
        scrollTrigger: {
          trigger: "#hero",
          start: "top top",
          end: "+=75%",
          pin: true,
          scrub: 0.7,
          anticipatePin: 1
        }
      });

      mHeroTl
        .to("#jarvisHud", { scale: 1.14, rotationY: -10, rotationX: 6, duration: 1 }, 0)
        .to(".j-n1", { x: 16, y: -12, scale: 1.06, duration: 1 }, 0)
        .to(".j-n2", { x: -16, y: 10, scale: 1.06, duration: 1 }, 0)
        .to(".j-n3", { x: 14, y: 14, scale: 1.06, duration: 1 }, 0);
    }
  });

  // SURPRISE 1: 3D Card Fan-Out & 180-deg Flip (Desktop + Mobile!)
  ScrollTrigger.matchMedia({
    "(min-width: 961px)": function () {
      gsap.set(".flip-card", { scale: 0.72, rotationX: 30, y: 40, opacity: 1 });
      const deckTl = gsap.timeline({
        scrollTrigger: {
          trigger: "#deck-stage",
          start: "top top",
          end: "bottom bottom",
          scrub: 0.85
        }
      });

      deckTl
        .to(".flip-card", { y: 0, scale: 1, rotationX: 0, stagger: 0.06, duration: 0.5, ease: "power3.out" })
        .to(".fc-1", { x: -300, rotationZ: -6, duration: 0.8 }, "fan")
        .to(".fc-2", { x: 0, y: -12, scale: 1.04, duration: 0.8 }, "fan")
        .to(".fc-3", { x: 300, rotationZ: 6, duration: 0.8 }, "fan")
        .to(".flip-inner", { rotateY: 180, stagger: 0.12, duration: 1.0, ease: "back.out(1.3)" }, "+=0.1")
        .to(".fc-1, .fc-3", { rotationZ: 0, duration: 0.4 }, "-=0.3");
    },
    "(max-width: 960px)": function () {
      gsap.set(".flip-card", { scale: 0.76, rotationX: 25, opacity: 1 });
      const mDeckTl = gsap.timeline({
        scrollTrigger: {
          trigger: "#deck-stage",
          start: "top top",
          end: "bottom bottom",
          scrub: 0.85
        }
      });

      mDeckTl
        .to(".flip-card", { scale: 1, rotationX: 0, stagger: 0.06, duration: 0.45, ease: "power3.out" })
        .to(".fc-1", { y: -185, rotationZ: -3, duration: 0.8 }, "fan")
        .to(".fc-2", { y: 0, scale: 1.03, duration: 0.8 }, "fan")
        .to(".fc-3", { y: 185, rotationZ: 3, duration: 0.8 }, "fan")
        .to(".flip-inner", { rotateY: 180, stagger: 0.12, duration: 1.0, ease: "back.out(1.3)" }, "+=0.1")
        .to(".fc-1, .fc-3", { rotationZ: 0, duration: 0.4 }, "-=0.3");
    }
  });

  // SURPRISE 2: Cinema Scale-Up Reveal on Interactive Studio
  gsap.from("#studioCinema", {
    scale: 0.88,
    borderRadius: "48px",
    opacity: 0.5,
    ease: "none",
    scrollTrigger: {
      trigger: "#studio",
      start: "top 85%",
      end: "top 25%",
      scrub: 0.7
    }
  });

  // SURPRISE 3: Diagonal Cascade for Architecture
  gsap.from(".cascade-card", {
    x: -40,
    y: 50,
    rotation: -4,
    opacity: 0,
    duration: 0.85,
    stagger: 0.1,
    ease: "expo.out",
    clearProps: "transform",
    scrollTrigger: { trigger: "#archGrid", start: "top 82%", once: true }
  });

  // SURPRISE 4: Scale-In Roadmap
  gsap.from(".road-card", {
    scale: 0.86,
    y: 30,
    opacity: 0,
    duration: 0.8,
    stagger: { each: 0.1, from: "center" },
    ease: "back.out(1.3)",
    scrollTrigger: { trigger: "#roadmapGrid", start: "top 84%", once: true }
  });
}

/* 3. Magnetic Pill Buttons */
function initMagneticButtons() {
  document.querySelectorAll(".magnetic").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const r = btn.getBoundingClientRect();
      btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.22}px)`;
    });
    btn.addEventListener("mouseleave", () => { btn.style.transform = ""; });
  });
}

/* 4. Hero Greeting */
function initHeroGreeting() {
  const input = document.getElementById("heroNameInput");
  const btn = document.getElementById("heroGreetBtn");
  const slots = document.querySelectorAll(".speaker-slot");
  const hud = document.getElementById("jarvisHud");

  function greet() {
    const name = (input?.value || "").trim() || "Hassan";
    slots.forEach((s) => { s.textContent = name.toUpperCase(); });
    if (hud) {
      hud.classList.add("pulsing");
      setTimeout(() => hud.classList.remove("pulsing"), 650);
    }
  }
  btn?.addEventListener("click", greet);
  input?.addEventListener("keydown", (e) => { if (e.key === "Enter") greet(); });

  // Interactive 3D hover tilt on J.A.R.V.I.S. core
  hud?.addEventListener("mousemove", (e) => {
    const r = hud.getBoundingClientRect();
    const rx = ((e.clientY - r.top) / r.height - 0.5) * -14;
    const ry = ((e.clientX - r.left) / r.width - 0.5) * 14;
    hud.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
  });
  hud?.addEventListener("mouseleave", () => { hud.style.transform = ""; });
}

/* 5. Interactive Studio + Aurora Mood Sync */
function initStudio() {
  const tabs = document.querySelectorAll(".s-tab");
  const panes = document.querySelectorAll(".s-pane");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.toggle("active", t === tab));
      panes.forEach((p) => p.classList.toggle("active", p.dataset.pane === tab.dataset.tab));
    });
  });

  let speaker = "Hassan";
  let mood = "neutral";
  const moodStatus = document.getElementById("moodStatus");
  const dialogueText = document.getElementById("dialogueText");
  const waveBars = document.getElementById("waveBars");

  function getLine() {
    if (mood === "tired") return `Hey ${speaker}, why are you not feeling good today? You look a bit worn out—want to take a breather or let me handle the heavy lifting?`;
    if (mood === "stressed") return `Hey ${speaker}, you look a little stressed with those numbers. Let me clean the spreadsheet and draft the PDF so you only have to review it.`;
    return `Hey ${speaker}! Good to see you. Want to digitize a paper note or run the Monday sales report?`;
  }

  function syncMood() {
    if (moodStatus) {
      moodStatus.textContent = mood === "neutral"
        ? "FRIEND MODE · NEUTRAL"
        : mood === "tired" ? "EXPRESSION: TIRED (>3s) · CALM CHECK-IN" : "EXPRESSION: FROWNING (>3s) · 10-MIN COOLDOWN";
    }
    if (dialogueText) dialogueText.textContent = `“${getLine()}”`;

    if (auroraUniforms && typeof gsap !== "undefined") {
      const pal = mood === "tired"
        ? { a: "#070b18", b: "#1e3a5f", c: "#38bdf8", d: "#7dd3fc" }
        : mood === "stressed"
          ? { a: "#130924", b: "#4c1d95", c: "#a855f7", d: "#818cf8" }
          : { a: "#0a0d1a", b: "#2d2b7f", c: "#6366f1", d: "#38bdf8" };

      ["A", "B", "C", "D"].forEach((k) => {
        const col = new THREE.Color(pal[k.toLowerCase()]);
        gsap.to(auroraUniforms[`uColor${k}`].value, { r: col.r, g: col.g, b: col.b, duration: 0.9 });
      });
    }
  }

  document.querySelectorAll(".sel-pill[data-name]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".sel-pill[data-name]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      speaker = btn.dataset.name;
      syncMood();
    });
  });

  document.querySelectorAll(".mood-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".mood-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      mood = btn.dataset.mood;
      syncMood();
    });
  });

  document.getElementById("speakBtn")?.addEventListener("click", () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(getLine());
      u.rate = 1.02;
      u.onstart = () => waveBars?.classList.add("speaking");
      u.onend = () => waveBars?.classList.remove("speaking");
      window.speechSynthesis.speak(u);
    }
  });

  /* Paper-to-Doc */
  let docType = "notes";
  const ocrEditor = document.getElementById("ocrEditor");
  const ocrStatus = document.getElementById("ocrStatus");
  const exportToast = document.getElementById("docExportToast");
  const samples = {
    notes: `Monday Ops Notes — Dec 15\n• Restock Pro Hub (420 units)\n• Check 3 flagged date rows in weekly CSV\n• Send approved PDF report to Sarah`,
    invoice: `Vendor Invoice #4082 — Acme Supply\n• Sync Dock (15 units) — $2,250.00\n• DeskCam Pro (10 units) — $1,400.00\nTotal Due: $3,650.00 (Net 15)`
  };

  document.querySelectorAll(".doc-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".doc-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      docType = btn.dataset.doc;
      if (exportToast) exportToast.textContent = "";
    });
  });

  document.getElementById("ocrRunBtn")?.addEventListener("click", () => {
    if (ocrStatus) ocrStatus.textContent = "Capturing snapshot & running Vision OCR...";
    setTimeout(() => {
      if (ocrEditor) ocrEditor.value = samples[docType];
      if (ocrStatus) ocrStatus.textContent = "Extracted in 1.3s (97% confidence). Edit before saving.";
    }, 500);
  });

  document.getElementById("exportDocxBtn")?.addEventListener("click", () => { if (exportToast) exportToast.textContent = "✓ Saved formatted .DOCX via python-docx."; });
  document.getElementById("exportPdfBtn")?.addEventListener("click", () => { if (exportToast) exportToast.textContent = "✓ Saved formatted .PDF via WeasyPrint."; });

  /* Sales Ops */
  const opsLog = document.getElementById("opsLog");
  const opsApprove = document.getElementById("opsApproveBtn");
  const opsStamp = document.getElementById("opsStamp");
  function logOps(msg) {
    if (!opsLog) return;
    const d = document.createElement("div");
    d.textContent = msg;
    opsLog.appendChild(d);
    opsLog.scrollTop = opsLog.scrollHeight;
  }

  document.getElementById("opsRunBtn")?.addEventListener("click", () => {
    if (opsLog) opsLog.innerHTML = "";
    logOps("[PLAN] Confirmed 4-step plan for monday_sales_w50.csv.");
    setTimeout(() => logOps("[PYTHON] R7: Flagged 3 unreadable date rows & excluded from totals."), 420);
    setTimeout(() => {
      logOps("[VERIFIER] R6: Caught mismatch ($142,100 -> $148,920.50) & auto-corrected.");
      logOps("[GATE] R9: Draft PDF ready. Waiting for Owner Approve.");
      if (opsApprove) opsApprove.disabled = false;
    }, 900);
  });

  document.getElementById("opsBlockBtn")?.addEventListener("click", () => {
    logOps("[SECURITY] R10: Blocked send_email to unlisted address external@unknown.io.");
  });

  opsApprove?.addEventListener("click", () => {
    if (opsStamp) { opsStamp.textContent = "APPROVED"; opsStamp.classList.add("approved"); }
    logOps("[DELIVERED] Saved to Drive /Reports & emailed allowlisted owner.");
  });
}

/* 6. Eval Filter */
function initEvalFilter() {
  const btns = document.querySelectorAll(".f-btn");
  const cards = document.querySelectorAll("#evalMetrics .eval-card");
  btns.forEach((btn) => {
    btn.addEventListener("click", () => {
      btns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const g = btn.dataset.group;
      cards.forEach((c) => c.classList.toggle("hidden", g !== "all" && c.dataset.group !== g));
    });
  });
}
