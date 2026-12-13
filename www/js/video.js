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

  // Use a lighter 720p profile on phones and retain 1080p on larger screens.
  // Both profiles render the same 540x960 composition with clean integer scaling.
  const mobileExport = window.matchMedia("(max-width: 600px), (pointer: coarse)").matches;
  const outputWidth = mobileExport ? 720 : 1080;
  const outputHeight = mobileExport ? 1280 : 1920;
  const renderScale = outputWidth / 540;
  const canvas = document.createElement("canvas");
  canvas.width = outputWidth;
  canvas.height = outputHeight;
  const ctx = canvas.getContext("2d");
  ctx.scale(renderScale, renderScale);
  const galaxyBackground = document.createElement("canvas");
  galaxyBackground.width = outputWidth;
  galaxyBackground.height = outputHeight;
  const galaxyBgCtx = galaxyBackground.getContext("2d");
  galaxyBgCtx.scale(renderScale, renderScale);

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
    status.textContent = "Preparing your " + themeConfig.label + " " + (mobileExport ? "mobile 720p" : "1080p") + " video scene...";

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
    const galaxyFallingStars = Array.from({length: theme === "galaxy" ? 34 : 0}, () => ({
      x:Math.random()*540, y:Math.random()*960,
      speed:34+Math.random()*84, drift:(Math.random()-.5)*24,
      tail:10+Math.random()*28, width:.7+Math.random()*.9,
      hue:[190,215,270,315,45][Math.floor(Math.random()*5)]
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

    function paintGalaxyBackground() {
      const bg=galaxyBgCtx;
      const base=bg.createLinearGradient(0,0,540,960);
      base.addColorStop(0,"#050817"); base.addColorStop(.36,"#11102f");
      base.addColorStop(.7,"#091b30"); base.addColorStop(1,"#080817");
      bg.fillStyle=base; bg.fillRect(0,0,540,960);
      // Fixed painterly nebula artwork, rendered once and reused for every frame.
      const unit=960;
      const clouds=[
        [540*.27,960*.40,unit*.66,"rgba(115,55,230,.15)"],
        [540*.70,960*.46,unit*.62,"rgba(20,150,235,.14)"],
        [540*.48,960*.69,unit*.58,"rgba(230,45,155,.135)"],
        [540*.18,960*.72,unit*.48,"rgba(30,205,175,.11)"],
        [540*.82,960*.25,unit*.50,"rgba(245,165,65,.11)"],
        [540*.52,960*.22,unit*.46,"rgba(105,120,255,.125)"],
        [540*.38,960*.54,unit*.35,"rgba(255,125,190,.065)"]
      ];
      for(const c of clouds){
        const haze=bg.createRadialGradient(c[0],c[1],2,c[0],c[1],c[2]);
        haze.addColorStop(0,c[3]); haze.addColorStop(.43,c[3].slice(0,c[3].lastIndexOf(","))+",.055)");
        haze.addColorStop(1,"rgba(5,8,23,0)");
        bg.fillStyle=haze; bg.fillRect(0,0,540,960);
      }
      // Three luminous nebula arms, painted along the shared spiral axis.
      const cx=270,cy=480,maxR=Math.min(540,960)*.46,armHues=[278,190,326];
      for(let arm=0;arm<3;arm++){
        for(const layer of [{w:38,a:.02},{w:20,a:.045},{w:7,a:.19},{w:2.4,a:.48}]){
          bg.save();bg.globalAlpha=layer.a;
          const grad=bg.createLinearGradient(cx-maxR,cy-maxR,cx+maxR,cy+maxR);
          grad.addColorStop(0,"hsla("+armHues[arm]+",95%,66%,0)");
          grad.addColorStop(.48,"hsla("+(armHues[arm]+22)+",100%,72%,.85)");
          grad.addColorStop(1,"hsla("+(armHues[arm]+65)+",95%,68%,0)");
          bg.strokeStyle=grad;bg.lineWidth=layer.w;bg.lineCap="round";bg.beginPath();
          for(let step=0;step<=180;step++){
            const t=.18+step/180*4.35*Math.PI,r=7*Math.exp(.30*t),ang=t+arm*Math.PI*2/3;
            const x=cx+Math.cos(ang)*r*1.35,y=cy+Math.sin(ang)*r;
            if(step===0)bg.moveTo(x,y);else bg.lineTo(x,y);
          }
          bg.stroke();bg.restore();
        }
      }
      const coreRadius=Math.min(540,960)*.115;
      const core=bg.createRadialGradient(cx,cy,1,cx,cy,coreRadius);
      core.addColorStop(0,"rgba(255,255,255,.95)");
      core.addColorStop(.12,"rgba(220,235,255,.72)");
      core.addColorStop(.34,"rgba(155,135,255,.25)");
      core.addColorStop(1,"rgba(120,100,255,0)");
      bg.fillStyle=core;bg.beginPath();bg.arc(cx,cy,coreRadius,0,Math.PI*2);bg.fill();
      const dust=bg.createRadialGradient(270,460,80,270,460,690);
      dust.addColorStop(0,"rgba(255,255,255,.018)"); dust.addColorStop(1,"rgba(0,0,0,.34)");
      bg.fillStyle=dust; bg.fillRect(0,0,540,960);
    }
    if(theme==="galaxy") paintGalaxyBackground();

    function draw(elapsed) {
      const seconds = elapsed / 1000;

      // Clear every frame before the breathing/rotation transform so old edge
      // pixels cannot remain visible outside the transformed Galaxy background.
      ctx.clearRect(0, 0, 540, 960);
      if (theme === "galaxy") {
        ctx.fillStyle = "#050817";
        ctx.fillRect(0, 0, 540, 960);
      }

      if (theme === "galaxy") {
        // Match the live preview: gently oscillating spiral and a layered star field.
        const cx=270,cy=480;
        ctx.save();
        ctx.translate(cx,cy);
        ctx.rotate(Math.sin(seconds*.19)*.012);
        const breathe=1+Math.sin(seconds*.43)*.018;
        ctx.scale(breathe,breathe);
        ctx.translate(-cx,-cy);
        ctx.drawImage(galaxyBackground,0,0,540,960);
        const particleColors=["#ffffff","#c9f4ff","#e8d4ff","#ffe3b4","#9fffea","#ffc0e8","#c4c7ff"];
        for(let i=0;i<390;i++){
          const seed=i*127.1;
          const rand=n=>{const q=Math.sin(seed+n*78.233)*43758.5453;return q-Math.floor(q);};
          const arm=i%3,t0=.28+rand(1)*4.15*Math.PI,phase=rand(2)*Math.PI*2;
          const t=.28+((t0-.28+seconds*(.075+rand(3)*.045))%(4.15*Math.PI));
          const r=Math.min(Math.min(540,960)*.46*.94,7*Math.exp(.30*t))+Math.sin(seconds*.55+phase)*2.4;
          const angle=t+arm*Math.PI*2/3+Math.sin(seconds*.32+phase)*.035;
          const x=270+Math.cos(angle)*r*1.35,y=480+Math.sin(angle)*r;
          const shimmer=.28+.58*Math.abs(Math.sin(seconds*(.22+rand(4)*.35)+phase));
          const color=particleColors[i%particleColors.length],radius=.45+rand(5)*1.05;
          ctx.globalAlpha=shimmer;ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=2+radius*2;
          ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();
        }
        ctx.globalAlpha=1;ctx.shadowBlur=0;
        ctx.restore();

        // Near-camera diamond dust: 170 crisp, colorful particles with independent twinkles.
        for(let i=0;i<170;i++){
          const seed=i*91.73;
          const rand=n=>{const q=Math.sin(seed+n*41.17)*43758.5453;return q-Math.floor(q);};
          const drift=seconds*(3+rand(1)*5);
          const x=(rand(2)*540+Math.sin(seconds*.10+seed)*5+540+drift)%540;
          const y=(rand(3)*960+960+Math.cos(seconds*.08+seed)*4-seconds*(2+rand(6)*3))%960;
          const pulse=Math.pow(Math.max(0,Math.sin(seconds*(.75+rand(4)*1.35)+seed)),6);
          const radius=.9+rand(5)*1.45+pulse*.9;
          const color=["#ffffff","#4f9dff","#ff62b7","#ffd447","#8eeaff","#8fbdff","#d9e7ff","#f4a6ff"][i%8];
          ctx.globalAlpha=.42+pulse*.58;
          ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=2+pulse*6;
          if(i%5===0 || i%5===3){
            const metal=ctx.createRadialGradient(x-radius*.25,y-radius*.3,.1,x,y,radius*1.15);
            metal.addColorStop(0,"#ffffff");metal.addColorStop(.28,color);metal.addColorStop(1,"rgba(12,20,48,.18)");
            ctx.fillStyle=metal;ctx.beginPath();ctx.arc(x,y,radius*.72,0,Math.PI*2);ctx.fill();
          }else{
            ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);
            ctx.fillRect(-radius*.42,-radius*.42,radius*.84,radius*.84);ctx.restore();
          }
          if(pulse>.58){
            ctx.globalAlpha=pulse*.92;ctx.lineWidth=.85;ctx.strokeStyle=color;
            ctx.beginPath();ctx.moveTo(x-3-pulse*3,y);ctx.lineTo(x+3+pulse*3,y);
            ctx.moveTo(x,y-3-pulse*3);ctx.lineTo(x,y+3+pulse*3);ctx.stroke();
          }
        }
        ctx.globalAlpha=1;ctx.shadowBlur=0;

        // Falling shooting stars are rendered into every recorded Galaxy MP4 frame.
        for(const star of galaxyFallingStars){
          star.x += star.drift/30;
          star.y += star.speed/30;
          if(star.y > 990){star.y=-star.tail;star.x=Math.random()*540;}
          const color="hsla("+star.hue+",100%,82%,.92)";
          const trail=ctx.createLinearGradient(star.x-star.drift*.012*star.tail,star.y-star.tail,star.x,star.y);
          trail.addColorStop(0,"hsla("+star.hue+",100%,75%,0)");
          trail.addColorStop(1,color);
          ctx.strokeStyle=trail;ctx.lineWidth=star.width;ctx.shadowColor=color;ctx.shadowBlur=5;
          ctx.beginPath();ctx.moveTo(star.x-star.drift*.012*star.tail,star.y-star.tail);ctx.lineTo(star.x,star.y);ctx.stroke();
          ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(star.x,star.y,1.1,0,Math.PI*2);ctx.fill();
        }
        ctx.shadowBlur=0;

        // Eight comets cross the foreground at staggered heights and speeds.
        for(let i=0;i<8;i++){
          const speed=7+i*1.65,span=540+960*.35;
          const x=((seconds*speed+i*span*.29)%span)-960*.18;
          const y=96+i*100.8+Math.sin(seconds*.045+i*2)*96,tail=34+i*5;
          const gradient=ctx.createLinearGradient(x-tail,y-tail*.28,x,y);
          gradient.addColorStop(0,"rgba(140,210,255,0)");
          gradient.addColorStop(.65,["rgba(190,145,255,.20)","rgba(105,235,255,.22)","rgba(255,155,210,.20)","rgba(255,215,145,.20)"][i%4]);
          gradient.addColorStop(1,"rgba(255,255,255,.95)");
          ctx.strokeStyle=gradient;ctx.lineWidth=i<4?2.2:1.45;
          ctx.beginPath();ctx.moveTo(x-tail,y-tail*.28);ctx.lineTo(x,y);ctx.stroke();
          ctx.fillStyle="#fff";ctx.shadowColor=["#c9a7ff","#8beaff","#ffb7e4","#ffe0a6"][i];ctx.shadowBlur=7;
          ctx.beginPath();ctx.arc(x,y,1.5,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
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
        if (!mp4Blob.size) throw new Error("MP4 conversion produced an empty file.");

        const fileName = themeConfig.filename + ".mp4";
        if (window.AndroidDownloader &&
            typeof window.AndroidDownloader.startSave === "function" &&
            typeof window.AndroidDownloader.appendBase64Chunk === "function" &&
            typeof window.AndroidDownloader.finishSave === "function") {
          status.textContent = "⏳ Saving MP4 to Android Downloads...";
          const startResult = window.AndroidDownloader.startSave(fileName);
          if (startResult !== "OK") throw new Error("Android save could not start: " + startResult);

          let saved = false;
          try {
            const bytes = new Uint8Array(await mp4Blob.arrayBuffer());
            const chunkSize = 192 * 1024;
            for (let offset = 0; offset < bytes.length; offset += chunkSize) {
              const part = bytes.subarray(offset, Math.min(offset + chunkSize, bytes.length));
              let binary = "";
              for (let i = 0; i < part.length; i++) binary += String.fromCharCode(part[i]);
              const result = window.AndroidDownloader.appendBase64Chunk(btoa(binary));
              if (result !== "OK") throw new Error("Android MP4 write failed: " + result);
              const percent = Math.min(99, Math.round(((offset + part.length) / bytes.length) * 100));
              status.textContent = "⏳ Saving MP4 to Downloads: " + percent + "%";
            }
            const finishResult = window.AndroidDownloader.finishSave();
            if (finishResult !== "OK:" + mp4Blob.size) {
              throw new Error("Android MP4 save verification failed: " + finishResult);
            }
            saved = true;
            status.textContent = "❤️ MP4 saved and verified in Android Downloads (" +
              (mp4Blob.size / 1024 / 1024).toFixed(2) + " MB).";
          } finally {
            if (!saved && typeof window.AndroidDownloader.abortSave === "function") {
              window.AndroidDownloader.abortSave();
            }
          }
        } else {
          const url = URL.createObjectURL(mp4Blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = fileName;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 60000);
          status.textContent = "MP4 download was requested by your browser. Check its download list.";
        }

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
      "Recording your 15-second " + themeConfig.label + " " + (mobileExport ? "720p mobile" : "1080p") + " video...";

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
