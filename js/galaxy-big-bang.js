/* Galaxy Big Bang theme — isolated from the four existing themes. */
(() => {
  const grid = document.querySelector(".theme-grid");
  const scene = document.getElementById("scene");
  if (!grid || !scene) return;

  const card = document.createElement("button");
  card.type = "button";
  card.className = "theme-card galaxy-art-card";
  card.dataset.theme = "galaxy";
  card.setAttribute("aria-pressed", "false");
  card.innerHTML = '<span class="theme-art" aria-hidden="true">🌌 ✨</span><strong>Galaxy Big Bang</strong><small>Cosmic birth and starlight</small>';
  grid.appendChild(card);

  const canvas = document.createElement("canvas");
  canvas.id = "galaxyBigBangCanvas";
  scene.prepend(canvas);
  const ctx = canvas.getContext("2d");
  let width = 0, height = 0, stars = [], start = performance.now();
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const rect = scene.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    stars = Array.from({length: 260}, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - .5) * 22,
      vy: (Math.random() - .5) * 22,
      ax: 8 + Math.random() * 34,
      ay: 8 + Math.random() * 34,
      fx: .12 + Math.random() * .55,
      fy: .12 + Math.random() * .55,
      phase: Math.random() * Math.PI * 2,
      turn: Math.random() * Math.PI * 2,
      size: .5 + Math.random() * 1.8,
      twinkle: Math.random() * 6.28
    }));
  }
  function draw(now) {
    ctx.clearRect(0, 0, width, height);
    const phase = ((now - start) % 12000) / 12000;
    const wave = (1 - Math.cos(phase * Math.PI * 2)) / 2;
    const expansion = .22 + wave * .88;
    const pulse = Math.pow(1 - wave, 3);
    const cx = width / 2, cy = height / 2;
    const unit = Math.max(width, height);

    const clouds = [
      [cx - width * .17 * expansion, cy - height * .06, unit * .48 * expansion, "rgba(155,75,255,.30)"],
      [cx + width * .19 * expansion, cy + height * .04, unit * .43 * expansion, "rgba(30,190,255,.24)"],
      [cx, cy + height * .14 * expansion, unit * .39 * expansion, "rgba(255,65,170,.20)"],
      [cx - width * .03, cy - height * .16 * expansion, unit * .32 * expansion, "rgba(255,190,75,.16)"]
    ];
    for (const cloud of clouds) {
      const haze = ctx.createRadialGradient(cloud[0], cloud[1], 2, cloud[0], cloud[1], cloud[2]);
      haze.addColorStop(0, cloud[3]); haze.addColorStop(1, "rgba(5,8,23,0)");
      ctx.fillStyle = haze; ctx.fillRect(0, 0, width, height);
    }

    for (let ring = 0; ring < 7; ring++) {
      const radius = (unit * (.035 + ring * .027)) * (.42 + expansion * 1.55);
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius, radius * .69, phase * Math.PI * 2 + ring * .08, 0, Math.PI * 2);
      ctx.strokeStyle = ["rgba(255,194,105,.48)","rgba(75,220,255,.46)","rgba(207,125,255,.48)","rgba(255,95,190,.38)"][ring % 4];
      ctx.lineWidth = 1.2 + pulse * 2.8;
      ctx.shadowColor = ring % 2 ? "#55cfff" : "#c18bff";
      ctx.shadowBlur = 14 + pulse * 12;
      ctx.stroke();
    }
    ctx.shadowBlur = 0;

    const coreRadius = 48 + pulse * 30 + (1 - expansion) * 15;
    const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreRadius);
    core.addColorStop(0, "rgba(255,255,255,1)");
    core.addColorStop(.12, "rgba(255,226,170,.96)");
    core.addColorStop(.32, "rgba(255,116,205,.62)");
    core.addColorStop(.58, "rgba(112,170,255,.34)");
    core.addColorStop(1, "rgba(100,90,255,0)");
    ctx.fillStyle = core;
    ctx.beginPath(); ctx.arc(cx, cy, coreRadius * 1.2, 0, Math.PI * 2); ctx.fill();

    const elapsed = (now - start) / 1000;
    for (const star of stars) {
      // Each particle follows its own curved, multidirectional path.
      const breathe = .88 + expansion * .24;
      const driftX = star.vx * elapsed + Math.sin(elapsed * star.fx + star.phase) * star.ax;
      const driftY = star.vy * elapsed + Math.cos(elapsed * star.fy + star.turn) * star.ay;
      const x = ((((star.x - cx) * breathe + cx + driftX) % width) + width) % width;
      const y = ((((star.y - cy) * breathe + cy + driftY) % height) + height) % height;
      const alpha = .3 + .7 * Math.abs(Math.sin(now * .0015 + star.twinkle));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = ["#fff","#b8f2ff","#e2c4ff","#ffd99b","#79ffe1","#ff82d5","#a6a0ff"][Math.floor(star.twinkle * 3) % 7];
      ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 5 + star.size * 3;
      ctx.beginPath(); ctx.arc(x, y, star.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;

    const shock = (phase * 2) % 1;
    ctx.beginPath(); ctx.arc(cx, cy, unit * (.025 + shock * .58), 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,225,190," + ((1 - shock) * .22) + ")";
    ctx.lineWidth = 2; ctx.stroke();

    if (!reduced) requestAnimationFrame(draw);
  }

  function selectGalaxy() {
    document.body.classList.remove("theme-autumn","theme-winter","theme-flowers","theme-garden");
    document.body.classList.add("theme-galaxy");
    document.body.dataset.activeTheme = "galaxy";
    document.querySelectorAll(".theme-card").forEach(item => {
      const active = item === card;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    document.getElementById("themeStatus").textContent = "Galaxy Big Bang selected";
    document.getElementById("sceneEyebrow").textContent = "THE BIRTH OF A GALAXY";
    document.getElementById("sceneTitle").textContent = "A Universe of Possibilities";
    document.getElementById("sceneDescription").textContent = "A radiant Big Bang blooms into stars, nebulae, and endless wonder.";
    document.querySelector(".scene-bottom").textContent = "✦ FROM A SINGLE SPARK, A GALAXY IS BORN ✦";
    const videoHeading = document.querySelector(".video-studio h2");
    const videoButton = document.getElementById("videoBtn");
    if (videoHeading) videoHeading.textContent = "Create a Galaxy Memory";
    if (videoButton) videoButton.textContent = "Create Galaxy Big Bang MP4";
    start = performance.now();
    if (reduced) draw(start);
  }

  card.addEventListener("click", selectGalaxy);
  document.querySelectorAll('.theme-card:not([data-theme="galaxy"])').forEach(item => {
    item.addEventListener("click", () => {
      document.body.classList.remove("theme-galaxy");
      const videoHeading = document.querySelector(".video-studio h2");
      const videoButton = document.getElementById("videoBtn");
      const name = item.querySelector("strong")?.textContent || "Autumn Tree";
      if (videoHeading) videoHeading.textContent = "Make an " + name + " Memory";
      if (videoButton) videoButton.textContent = "Create " + name + " MP4";
    });
  });
  window.addEventListener("resize", resize);
  resize();
  if (!reduced) requestAnimationFrame(draw);
})();
