let videoBusy = false;

async function createAutumnTreeVideo() {
  if (videoBusy) return;

  const button = document.getElementById("videoBtn");
  const status = document.getElementById("videoStatus");

  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
    status.textContent = "Your browser does not support video recording.";
    return;
  }

  videoBusy = true;
  button.disabled = true;

  const canvas = document.createElement("canvas");
  canvas.width = 540;
  canvas.height = 960;
  const ctx = canvas.getContext("2d");

  const recipient =
    document.getElementById("recipient").value.trim() || "Someone Special";
  const message =
    document.getElementById("message").value.trim() ||
    "May your days be filled with warmth, love, and beautiful memories. ❤️";
  const theme = (() => { try { return document.body.dataset.activeTheme || localStorage.getItem("autumnTreeTheme") || "autumn"; } catch (e) { return "autumn"; } })();
  const themes = {
    autumn: {label:"Autumn Love", title:"AUTUMN TREE", subtitle:"A FAMILY MOMENT", colors:["#512b24","#a44e29","#251d20"], glow:"255,190,85", particles:["🍁","🍂","🍃"], filename:"Autumn-Love-Note",image:"assets/mother-daughter-autumn.jpg"},
    winter: {label:"Winter & Snow Bear", title:"WINTER WISHES", subtitle:"A COZY SNOWY MOMENT", colors:["#102b49","#4f83b5","#14243b"], glow:"185,225,255", particles:["❄️","❅","❆"], filename:"Winter-Snow-Bear-Love-Note",image:"assets/winter-snow-bear.svg"},
    flowers: {label:"Flowers Studio", title:"FLOWERS STUDIO", subtitle:"LET YOUR LOVE BLOSSOM", colors:["#54294c","#c66d91","#38233f"], glow:"255,190,220", particles:["🌷","🌸","🌼","🌺"], filename:"Flowers-Studio-Love-Note",image:"assets/flowers-studio.svg"},
    garden: {label:"Romantic Garden", title:"ROMANTIC GARDEN", subtitle:"A ROSE GARDEN FOR TWO", colors:["#321d32","#8d3e61","#241b2c"], glow:"255,150,190", particles:["🌹","💗","🌿","🌸"], filename:"Romantic-Garden-Love-Note",image:"assets/romantic-garden.svg"},
    galaxy: {label:"Galaxy Big Bang", title:"GALAXY BIG BANG", subtitle:"A UNIVERSE OF POSSIBILITIES", colors:["#050817","#18245a","#03040d"], glow:"160,145,255", particles:[], filename:"Galaxy-Big-Bang-Love-Note",image:null}
  };
  const themeConfig = themes[theme] || themes.autumn;

  const familyImage = new Image();

  try {
    status.textContent = "Preparing your " + themeConfig.label + " video scene...";

    await new Promise((resolve, reject) => {
      let settled = false;
      const done = () => { if (!settled) { settled = true; resolve(); } };
      familyImage.onload = done;
      familyImage.onerror = () => { if (!settled) { settled = true; reject(new Error("Selected theme artwork could not be loaded.")); } };
      if (!themeConfig.image) { done(); return; }
      familyImage.src = themeConfig.image;
      if (familyImage.complete && familyImage.naturalWidth) done();
    });

    // Falling leaves — same visual style as MY-CYBER-LAB:
    // real autumn leaf symbols plus fresh green leaves.
    const leafSymbols = themeConfig.particles;

    const leaves = Array.from({length: theme === "galaxy" ? 0 : 38}, () => ({
      x: Math.random() * 540,
      y: Math.random() * 960,
      size: 10 + Math.random() * 15,
      speed: 30 + Math.random() * 60,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 1.8,
      drift: 18 + Math.random() * 24,
      symbol: leafSymbols[Math.floor(Math.random() * leafSymbols.length)]
    }));

    function roundedRect(x, y, w, h, r) {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
    }

    function drawFallingLeaf(x, y, size, symbol, angle) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.font =
        String(size * 1.7) + 'px "Noto Color Emoji","Apple Color Emoji",sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(symbol, 0, 0);
      ctx.restore();
    }

    function wrapText(text, maxWidth) {
      const words = text.split(/\s+/);
      const lines = [];
      let line = "";

      for (const word of words) {
        const test = line ? line + " " + word : word;
        if (ctx.measureText(test).width > maxWidth && line) {
          lines.push(line);
          line = word;
        } else {
          line = test;
        }
      }

      if (line) lines.push(line);
      return lines;
    }

    function draw(elapsed) {
      const seconds = elapsed / 1000;

      if (theme === "galaxy") {
        // Quiet, natural cosmic breathing: no camera zoom and no hard orbit geometry.
        const cycle = (seconds % 60) / 60;
        const breath = 1 + Math.sin(cycle * Math.PI * 2) * .008;
        const bg = ctx.createLinearGradient(0, 0, 540, 960);
        bg.addColorStop(0, "#050817"); bg.addColorStop(.34, "#10102c");
        bg.addColorStop(.68, "#091b30"); bg.addColorStop(1, "#080817");
        ctx.fillStyle = bg; ctx.fillRect(0, 0, 540, 960);

        // Rich, overlapping nebula clouds: the galaxy itself carries the color.
        const clouds = [
          [145 + Math.sin(seconds * .018) * 12, 350 + Math.cos(seconds * .014) * 14, 360, "rgba(115,55,230,.38)"],
          [390 + Math.cos(seconds * .016) * 14, 430 + Math.sin(seconds * .013) * 12, 345, "rgba(20,150,235,.34)"],
          [260 + Math.sin(seconds * .012 + 1) * 15, 620 + Math.cos(seconds * .015) * 12, 330, "rgba(230,45,155,.29)"],
          [105 + Math.cos(seconds * .011) * 12, 690 + Math.sin(seconds * .017) * 14, 280, "rgba(30,205,175,.24)"],
          [435 + Math.sin(seconds * .014 + 2) * 12, 245 + Math.cos(seconds * .012) * 14, 300, "rgba(245,165,65,.24)"],
          [275 + Math.cos(seconds * .01) * 12, 220 + Math.sin(seconds * .016) * 12, 275, "rgba(105,120,255,.27)"]
        ];
        for (const cloud of clouds) {
          const haze = ctx.createRadialGradient(cloud[0], cloud[1], 2, cloud[0], cloud[1], cloud[2] * breath);
          haze.addColorStop(0, cloud[3]); haze.addColorStop(.45, cloud[3].replace(/\.\d+\)$/, ".12)"));
          haze.addColorStop(1, "rgba(5,8,23,0)");
          ctx.fillStyle = haze; ctx.fillRect(0, 80, 540, 800);
        }

        // Soft, irregular nebula filaments — painterly color, not orbit lines.
        ctx.save(); ctx.globalAlpha = .18;
        for (let band = 0; band < 10; band++) {
          const y = 150 + band * 72 + Math.sin(seconds * .022 + band) * 8;
          const hue = [275,195,325,165,42,235,300,180,55,255][band];
          const gradient = ctx.createLinearGradient(0, y - 24, 540, y + 24);
          gradient.addColorStop(0, "hsla(" + hue + ",90%,65%,0)");
          gradient.addColorStop(.5, "hsla(" + hue + ",90%,65%,.35)");
          gradient.addColorStop(1, "hsla(" + (hue + 35) + ",90%,65%,0)");
          ctx.strokeStyle = gradient; ctx.lineWidth = 20 + (band % 3) * 8;
          ctx.beginPath(); ctx.moveTo(-20, y);
          ctx.bezierCurveTo(135, y - 42, 350, y + 48, 560, y - 18); ctx.stroke();
        }
        ctx.restore();

        // Fine stars and cosmic dust drift gently in many independent directions.
        const particleColors = ["#ffffff","#c9f4ff","#e8d4ff","#ffe3b4","#9fffea","#ffc0e8","#c4c7ff"];
        for (let i = 0; i < 300; i++) {
          const seed = i * 127.1;
          const rand = n => { const v = Math.sin(seed + n * 78.233) * 43758.5453; return v - Math.floor(v); };
          const baseX = rand(1) * 540, baseY = 90 + rand(2) * 790;
          const vx = (rand(3) - .5) * 2.4, vy = (rand(4) - .5) * 2.4;
          const phaseA = rand(5) * Math.PI * 2, phaseB = rand(6) * Math.PI * 2;
          const fx = .018 + rand(7) * .045, fy = .016 + rand(8) * .04;
          const ampX = 2 + rand(9) * 10, ampY = 2 + rand(10) * 10;
          const x = (((baseX + vx * seconds + Math.sin(seconds * fx + phaseA) * ampX) % 540) + 540) % 540;
          const y = (((baseY + vy * seconds + Math.cos(seconds * fy + phaseB) * ampY) % 960) + 960) % 960;
          const shimmer = .22 + .55 * Math.abs(Math.sin(seconds * (.22 + rand(11) * .35) + phaseA));
          const color = particleColors[i % particleColors.length], radius = .45 + rand(12) * 1.05;
          ctx.globalAlpha = shimmer; ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 2 + radius * 2;
          ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1; ctx.shadowBlur = 0;

        // Four faint comets glide slowly on separate, slightly curved tracks.
        for (let i = 0; i < 4; i++) {
          const speed = 9 + i * 2.4, span = 540 + 960 * .35;
          const x = ((seconds * speed + i * span * .29) % span) - 960 * .18;
          const y = 190 + i * 145 + Math.sin(seconds * .045 + i * 2) * 105;
          const tail = 44 + i * 9;
          const gradient = ctx.createLinearGradient(x - tail, y - tail * .28, x, y);
          gradient.addColorStop(0, "rgba(140,210,255,0)");
          gradient.addColorStop(.65, ["rgba(190,145,255,.20)","rgba(105,235,255,.22)","rgba(255,155,210,.20)","rgba(255,215,145,.20)"][i]);
          gradient.addColorStop(1, "rgba(255,255,255,.95)");
          ctx.strokeStyle = gradient; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(x - tail, y - tail * .28); ctx.lineTo(x, y); ctx.stroke();
          ctx.fillStyle = "#fff"; ctx.shadowColor = ["#c9a7ff","#8beaff","#ffb7e4","#ffe0a6"][i]; ctx.shadowBlur = 7;
          ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
        }
      } else {
        // Original four theme scenes are retained.
        const bg = ctx.createLinearGradient(0, 0, 0, 960);
        bg.addColorStop(0, themeConfig.colors[0]); bg.addColorStop(.48, themeConfig.colors[1]); bg.addColorStop(1, themeConfig.colors[2]);
        ctx.fillStyle = bg; ctx.fillRect(0, 0, 540, 960);
        const glow = ctx.createRadialGradient(270, 420, 30, 270, 420, 440);
        glow.addColorStop(0, "rgba(" + themeConfig.glow + ",.35)"); glow.addColorStop(1, "rgba(" + themeConfig.glow + ",0)");
        ctx.fillStyle = glow; ctx.fillRect(0, 100, 540, 650);
        const zoom = 1.015 + Math.sin(seconds * .45) * .012, w = 504 * zoom, h = 504 * zoom;
        const x = (540 - w) / 2 + Math.sin(seconds * .3) * 2, y = 142 + (504 - h) / 2;
        ctx.save(); roundedRect(13, 135, 514, 518, 20); ctx.clip(); ctx.drawImage(familyImage, x, y, w, h); ctx.restore();
        ctx.save(); ctx.strokeStyle = "#e9bd78"; ctx.lineWidth = 3; roundedRect(13, 135, 514, 518, 20); ctx.stroke(); ctx.restore();
        leaves.forEach(leaf => {
          leaf.y += leaf.speed / 30; leaf.x += Math.sin(seconds + leaf.angle) * leaf.drift / 30; leaf.angle += leaf.spin / 30;
          if (leaf.y > 980) { leaf.y = -30; leaf.x = Math.random() * 540; }
          drawFallingLeaf(leaf.x, leaf.y, leaf.size, leaf.symbol, leaf.angle);
        });
      }

      // Title
      ctx.textAlign = "center";
      ctx.shadowColor = "#1e0d08";
      ctx.shadowBlur = 14;
      ctx.fillStyle = theme === "galaxy" ? "#e5ddff" : "#ffe2ad";
      ctx.font = "bold 27px Georgia";
      ctx.fillText(themeConfig.title, 270, 53);

      ctx.font = "italic 17px Georgia";
      ctx.fillText(themeConfig.subtitle, 270, 83);
      ctx.shadowBlur = 0;

      // Love note appears gradually during the final scene
      const alpha = Math.min(1, Math.max(0, (seconds - 5) / 1.5));

      if (alpha > 0) {
        ctx.save();
        ctx.globalAlpha = alpha;

        ctx.shadowColor = "rgba(20,10,5,.4)";
        ctx.shadowBlur = 18;
        ctx.fillStyle = theme === "galaxy" ? "rgba(237,235,255,.96)" : "rgba(255,242,217,.96)";
        ctx.strokeStyle = theme === "galaxy" ? "#a995ff" : "#d7a65f";
        ctx.lineWidth = 2.5;
        roundedRect(28, 690, 484, 224, 20);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.fillStyle = theme === "galaxy" ? "#6952a8" : "#92572e";
        ctx.font = "bold 15px Georgia";
        ctx.fillText("A LITTLE NOTE FOR YOU", 270, 721);

        ctx.fillStyle = theme === "galaxy" ? "#342b58" : "#633b27";
        ctx.font = "bold 23px Georgia";
        ctx.fillText(recipient.slice(0, 30), 270, 755);

        ctx.font = "17px Georgia";
        const lines = wrapText(message, 420).slice(0, 4);
        lines.forEach((line, i) => {
          ctx.fillText(line, 270, 790 + i * 25);
        });

        ctx.fillStyle = theme === "galaxy" ? "#6550a0" : "#a45b31";
        ctx.font = "italic 16px Georgia";
        ctx.fillText("With love, always ♥", 270, 885);

        ctx.restore();
      }

      ctx.fillStyle = "#ffe3b6";
      ctx.font = "italic 14px Georgia";
      ctx.textAlign = "center";
      ctx.fillText("Created with love by Asuncion", 270, 946);
    }

    const stream = canvas.captureStream(30);
    let recorder;

    try {
      const types = [
        "video/webm;codecs=vp9",
        "video/webm;codecs=vp8",
        "video/webm"
      ];

      const supported = types.find(type =>
        MediaRecorder.isTypeSupported(type)
      );

      recorder = supported
        ? new MediaRecorder(stream, {mimeType: supported})
        : new MediaRecorder(stream);
    } catch (error) {
      stream.getTracks().forEach(track => track.stop());
      throw error;
    }

    const chunks = [];

    recorder.ondataavailable = event => {
      if (event.data && event.data.size) chunks.push(event.data);
    };

    recorder.onerror = () => {
      status.textContent = "Recording error. Please try again.";
    };

    recorder.onstop = async () => {
      try {
        if (!chunks.length) {
          throw new Error("No video data was recorded.");
        }

        const webmBlob = new Blob(chunks, {
          type: recorder.mimeType || "video/webm"
        });

        if (!window.FFmpegWASM || !window.FFmpegUtil) {
          throw new Error("FFmpeg library did not load. Check internet.");
        }

        status.textContent = "⏳ Loading MP4 conversion engine...";

        const {FFmpeg} = window.FFmpegWASM;
        const {fetchFile} = window.FFmpegUtil;
        const ffmpeg = new FFmpeg();

        ffmpeg.on("progress", ({progress}) => {
  if (!Number.isFinite(progress) || progress < 0) return;

  const percent = Math.min(99, Math.round(progress * 100));
  status.textContent = "🎬 MP4 conversion: " + percent + "%";
});


        const base = new URL("assets/", window.location.href);

        await ffmpeg.load({
          coreURL: new URL("ffmpeg-core-esm.js", base).href,
          wasmURL: new URL("ffmpeg-core-esm.wasm", base).href,
          classWorkerURL: new URL("814.ffmpeg.js", base).href
        });

        status.textContent = "✅ FFmpeg loaded. Starting conversion setup...";

ffmpeg.on("log", ({ message }) => {
  console.log("[FFmpeg]", message);

  if (message && message.trim()) {
    status.textContent = "FFmpeg: " + message;
  }
});

status.textContent = "⏳ Writing WebM file...";

await ffmpeg.writeFile(
  "input.webm",
  await fetchFile(webmBlob)
);

status.textContent = "⏳ FFmpeg conversion started...";

await ffmpeg.exec([
          "-i", "input.webm",
          "-c:v", "mpeg4",
          "-q:v", "5",
          "-threads", "1",
          "-r", "30",
          "-pix_fmt", "yuv420p",
          "-movflags", "+faststart",
          "-an",
          themeConfig.filename + ".mp4"
        ]);

        const data = await ffmpeg.readFile(
          themeConfig.filename + ".mp4"
        );

        const mp4Blob = new Blob([data], {type: "video/mp4"});
        const url = URL.createObjectURL(mp4Blob);
        const a = document.createElement("a");

        a.href = url;
        a.download = themeConfig.filename + ".mp4";
        document.body.appendChild(a);
        a.click();
        a.remove();

        setTimeout(() => URL.revokeObjectURL(url), 60000);

        status.textContent =
          "❤️ Your " + themeConfig.label + " MP4 is ready! Check Downloads.";

        try {
          await ffmpeg.deleteFile("input.webm");
          await ffmpeg.deleteFile(themeConfig.filename + ".mp4");
          ffmpeg.terminate();
        } catch (e) {}
      } catch (error) {
        console.error(error);
        status.textContent =
          "❌ MP4 ERROR: " + (error.message || String(error));
      } finally {
        stream.getTracks().forEach(track => track.stop());
        button.disabled = false;
        videoBusy = false;
      }
    };

    let startTime;

    function animate(now) {
      if (!startTime) startTime = now;

      const elapsed = now - startTime;
      draw(elapsed);

      if (elapsed < 15000 && recorder.state === "recording") {
        requestAnimationFrame(animate);
      } else if (recorder.state === "recording") {
        recorder.stop();
      }
    }

    status.textContent =
      "Recording your 15-second " + themeConfig.label + " video...";

    recorder.start(250);
    requestAnimationFrame(animate);

  } catch (error) {
    console.error(error);
    status.textContent =
      "❌ VIDEO ERROR: " + (error.message || String(error));
    button.disabled = false;
    videoBusy = false;
  }
}
