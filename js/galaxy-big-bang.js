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
      vx: (Math.random() - .5) * 1.8,
      vy: (Math.random() - .5) * 1.8,
      ax: 2 + Math.random() * 9,
      ay: 2 + Math.random() * 9,
      fx: .018 + Math.random() * .045,
      fy: .016 + Math.random() * .04,
      phase: Math.random() * Math.PI * 2,
      turn: Math.random() * Math.PI * 2,
      size: .5 + Math.random() * 1.8,
      twinkle: Math.random() * 6.28
    }));
  }
  function draw(now) {
    ctx.clearRect(0, 0, width, height);
    const elapsed = (now - start) / 1000;
    const unit = Math.max(width, height);
    const breathe = 1 + Math.sin(elapsed * .035) * .008;
    const drift = elapsed * .18;
    const clouds = [
      [width * (.28 + Math.sin(elapsed * .018) * .018), height * (.42 + Math.cos(elapsed * .014) * .02), unit * .62, "rgba(104,55,220,.34)"],
      [width * (.68 + Math.cos(elapsed * .016) * .02), height * (.48 + Math.sin(elapsed * .013) * .018), unit * .58, "rgba(25,155,235,.29)"],
      [width * (.48 + Math.sin(elapsed * .012 + 1) * .025), height * (.70 + Math.cos(elapsed * .015) * .02), unit * .52, "rgba(230,55,160,.25)"],
      [width * (.20 + Math.cos(elapsed * .011) * .02), height * (.72 + Math.sin(elapsed * .017) * .02), unit * .43, "rgba(35,205,175,.20)"],
      [width * (.78 + Math.sin(elapsed * .014 + 2) * .02), height * (.27 + Math.cos(elapsed * .012) * .02), unit * .46, "rgba(245,165,65,.20)"],
      [width * (.52 + Math.cos(elapsed * .01) * .02), height * (.25 + Math.sin(elapsed * .016) * .02), unit * .42, "rgba(110,125,255,.22)"]
    ];
    for (const cloud of clouds) {
      const haze = ctx.createRadialGradient(cloud[0], cloud[1], 2, cloud[0], cloud[1], cloud[2] * breathe);
      haze.addColorStop(0, cloud[3]);
      haze.addColorStop(.42, cloud[3].replace(/\.\d+\)$/, ".10)"));
      haze.addColorStop(1, "rgba(5,8,23,0)");
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, width, height);
    }

    // Fine, painterly nebula filaments — diffuse color, never hard orbit rings.
    ctx.save();
    ctx.globalAlpha = .16;
    for (let band = 0; band < 9; band++) {
      const y = height * (.16 + band * .085) + Math.sin(elapsed * .025 + band) * 9;
      const hue = [275,195,325,165,42,235,300,180,55][band];
      const gradient = ctx.createLinearGradient(0, y - 24, width, y + 24);
      gradient.addColorStop(0, "hsla(" + hue + ",90%,65%,0)");
      gradient.addColorStop(.5, "hsla(" + hue + ",90%,65%,.32)");
      gradient.addColorStop(1, "hsla(" + (hue + 35) + ",90%,65%,0)");
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 18 + (band % 3) * 9;
      ctx.beginPath();
      ctx.moveTo(-20, y);
      ctx.bezierCurveTo(width * .28, y - 42, width * .62, y + 48, width + 20, y - 18);
      ctx.stroke();
    }
    ctx.restore();

    for (const star of stars) {
      const x = (((star.x + star.vx * elapsed + Math.sin(elapsed * star.fx + star.phase) * star.ax) % width) + width) % width;
      const y = (((star.y + star.vy * elapsed + Math.cos(elapsed * star.fy + star.turn) * star.ay) % height) + height) % height;
      const alpha = .25 + .55 * Math.abs(Math.sin(now * .00035 + star.twinkle));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = ["#fff","#c9f4ff","#e8d4ff","#ffe3b4","#9fffea","#ffc0e8","#c4c7ff"][Math.floor(star.twinkle * 3) % 7];
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 3 + star.size * 2;
      ctx.beginPath();
      ctx.arc(x, y, star.size * .72, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;

    // A few quiet comets glide slowly across independent paths.
    for (let i = 0; i < 4; i++) {
      const speed = 9 + i * 2.4;
      const span = width + height * .35;
      const travel = ((elapsed * speed + i * span * .29) % span) - height * .18;
      const x = travel;
      const y = height * (.18 + i * .19) + Math.sin(elapsed * .045 + i * 2) * height * .12;
      const tail = 42 + i * 9;
      const gradient = ctx.createLinearGradient(x - tail, y - tail * .28, x, y);
      gradient.addColorStop(0, "rgba(140,210,255,0)");
      gradient.addColorStop(.65, ["rgba(190,145,255,.20)","rgba(105,235,255,.22)","rgba(255,155,210,.20)","rgba(255,215,145,.20)"][i]);
      gradient.addColorStop(1, "rgba(255,255,255,.95)");
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x - tail, y - tail * .28);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.shadowColor = ["#c9a7ff","#8beaff","#ffb7e4","#ffe0a6"][i];
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(x, y, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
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
