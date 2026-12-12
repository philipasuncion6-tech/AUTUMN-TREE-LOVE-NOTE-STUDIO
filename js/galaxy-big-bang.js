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
    stars = Array.from({length: 190}, () => ({
      angle: Math.random() * Math.PI * 2,
      radius: Math.random() * Math.max(width, height) * .72,
      speed: .08 + Math.random() * .48,
      size: .5 + Math.random() * 1.8,
      twinkle: Math.random() * 6.28
    }));
  }
  function draw(now) {
    ctx.clearRect(0, 0, width, height);
    const elapsed = (now - start) % 9000;
    const phase = elapsed / 9000;
    const cx = width / 2, cy = height / 2;
    const pulse = Math.pow(1 - phase, 2);
    const spread = 18 + phase * Math.max(width, height) * .72;

    const nebula = ctx.createRadialGradient(cx, cy, 2, cx, cy, Math.max(width, height) * .72);
    nebula.addColorStop(0, "rgba(255,244,210," + (.18 + pulse * .34) + ")");
    nebula.addColorStop(.16, "rgba(139,104,255,.18)");
    nebula.addColorStop(.48, "rgba(61,88,190,.12)");
    nebula.addColorStop(1, "rgba(5,8,23,0)");
    ctx.fillStyle = nebula;
    ctx.fillRect(0, 0, width, height);

    for (let ring = 0; ring < 4; ring++) {
      const r = spread * (0.34 + ring * .2);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(178,157,255," + Math.max(0, .42 - phase * .34 - ring * .055) + ")";
      ctx.lineWidth = 1.2 + pulse * 2;
      ctx.shadowColor = "#a98bff";
      ctx.shadowBlur = 15;
      ctx.stroke();
    }
    ctx.shadowBlur = 0;

    const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, 48 + pulse * 30);
    core.addColorStop(0, "rgba(255,255,245,.98)");
    core.addColorStop(.12, "rgba(255,220,170,.85)");
    core.addColorStop(.38, "rgba(165,132,255,.42)");
    core.addColorStop(1, "rgba(100,90,255,0)");
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(cx, cy, 90 + pulse * 20, 0, Math.PI * 2);
    ctx.fill();

    for (const star of stars) {
      star.radius += reduced ? 0 : star.speed;
      if (star.radius > Math.max(width, height) * .8) star.radius = Math.random() * 14;
      const x = cx + Math.cos(star.angle + phase * .45) * star.radius;
      const y = cy + Math.sin(star.angle + phase * .45) * star.radius * .58;
      const alpha = .35 + .55 * Math.abs(Math.sin(now * .0015 + star.twinkle));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#fff";
      ctx.shadowColor = "#a9caff";
      ctx.shadowBlur = 7;
      ctx.beginPath();
      ctx.arc(x, y, star.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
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
