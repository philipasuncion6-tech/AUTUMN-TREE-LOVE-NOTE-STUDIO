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
  const backgroundCanvas = document.createElement("canvas");
  const backgroundCtx = backgroundCanvas.getContext("2d");
  let width = 0, height = 0, stars = [], foreground = [], fallingStars = [], start = performance.now(), animationFrame = 0;
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function paintNebulaBackground() {
    const bg = backgroundCtx;
    const base = bg.createLinearGradient(0, 0, width, height);
    base.addColorStop(0, "#050817");
    base.addColorStop(.36, "#11102f");
    base.addColorStop(.7, "#091b30");
    base.addColorStop(1, "#080817");
    bg.fillStyle = base;
    bg.fillRect(0, 0, width, height);

    // Static, painterly nebula artwork. This layer is painted once and cached.
    const unit = Math.max(width, height);
    const clouds = [
      [width*.27,height*.40,unit*.66,"rgba(115,55,230,.15)"],
      [width*.70,height*.46,unit*.62,"rgba(20,150,235,.14)"],
      [width*.48,height*.69,unit*.58,"rgba(230,45,155,.135)"],
      [width*.18,height*.72,unit*.48,"rgba(30,205,175,.11)"],
      [width*.82,height*.25,unit*.50,"rgba(245,165,65,.11)"],
      [width*.52,height*.22,unit*.46,"rgba(105,120,255,.125)"],
      [width*.38,height*.54,unit*.35,"rgba(255,125,190,.065)"]
    ];
    for (const cloud of clouds) {
      const haze=bg.createRadialGradient(cloud[0],cloud[1],2,cloud[0],cloud[1],cloud[2]);
      haze.addColorStop(0,cloud[3]);
      haze.addColorStop(.43,cloud[3].slice(0,cloud[3].lastIndexOf(","))+",.055)");
      haze.addColorStop(1,"rgba(5,8,23,0)");
      bg.fillStyle=haze;
      bg.fillRect(0,0,width,height);
    }
    // Three luminous, curved nebula arms share one spiral axis.
    const cx=width*.5, cy=height*.5, maxR=Math.min(width,height)*.46;
    const armHues=[278,190,326];
    for(let arm=0;arm<3;arm++){
      const startAngle=arm*Math.PI*2/3;
      for(const layer of [{w:38,a:.02},{w:20,a:.045},{w:7,a:.19},{w:2.4,a:.48}]){
        bg.save(); bg.globalAlpha=layer.a;
        const grad=bg.createLinearGradient(cx-maxR,cy-maxR,cx+maxR,cy+maxR);
        grad.addColorStop(0,"hsla("+armHues[arm]+",95%,66%,0)");
        grad.addColorStop(.48,"hsla("+(armHues[arm]+22)+",100%,72%,.85)");
        grad.addColorStop(1,"hsla("+(armHues[arm]+65)+",95%,68%,0)");
        bg.strokeStyle=grad; bg.lineWidth=layer.w; bg.lineCap="round";
        bg.beginPath();
        for(let step=0;step<=180;step++){
          const t=.18+step/180*4.35*Math.PI;
          const r=7*Math.exp(.30*t);
          const ang=t+startAngle;
          const x=cx+Math.cos(ang)*r*1.35;
          const y=cy+Math.sin(ang)*r;
          if(step===0) bg.moveTo(x,y); else bg.lineTo(x,y);
        }
        bg.stroke(); bg.restore();
      }
    }
    const core=bg.createRadialGradient(cx,cy,1,cx,cy,Math.min(width,height)*.115);
    core.addColorStop(0,"rgba(255,255,255,.95)");
    core.addColorStop(.12,"rgba(220,235,255,.72)");
    core.addColorStop(.34,"rgba(155,135,255,.25)");
    core.addColorStop(1,"rgba(120,100,255,0)");
    bg.fillStyle=core; bg.beginPath(); bg.arc(cx,cy,Math.min(width,height)*.115,0,Math.PI*2); bg.fill();
    const dust=bg.createRadialGradient(width*.5,height*.48,unit*.08,width*.5,height*.48,unit*.72);
    dust.addColorStop(0,"rgba(255,255,255,.018)");
    dust.addColorStop(1,"rgba(0,0,0,.34)");
    bg.fillStyle=dust;
    bg.fillRect(0,0,width,height);
  }

  function resize() {
    // Cap phone preview pixel density to reduce GPU and memory pressure while keeping it crisp.
    const mobileViewport = window.matchMedia("(max-width: 600px), (pointer: coarse)").matches;
    const ratio = Math.min(window.devicePixelRatio || 1, mobileViewport ? 1.5 : 2);
    const rect = scene.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    backgroundCanvas.width = Math.round(width * ratio);
    backgroundCanvas.height = Math.round(height * ratio);
    backgroundCtx.setTransform(ratio,0,0,ratio,0,0);
    paintNebulaBackground();
    stars = Array.from({length: 390}, (_,i) => ({
      arm:i%3, t:.28+Math.random()*4.15*Math.PI,
      phase:Math.random()*Math.PI*2, speed:.075+Math.random()*.045,
      wobble:Math.random()*Math.PI*2, size:.6+Math.random()*1.55,
      twinkle:Math.random()*6.28
    }));
    // Near-camera diamond dust: larger, brighter particles with gentle parallax.
    foreground = Array.from({length: 170}, () => ({
      x:Math.random()*width, y:Math.random()*height,
      drift:8+Math.random()*24, phase:Math.random()*Math.PI*2,
      size:.9+Math.random()*1.55, color:Math.floor(Math.random()*8),
      shape:Math.random()<.58?"diamond":"orb",
      speed:.35+Math.random()*1.1
    }));
    fallingStars = Array.from({length: 34}, () => ({
      x:Math.random()*width, y:Math.random()*height,
      speed:1.1+Math.random()*2.8, drift:(Math.random()-.5)*.9,
      tail:12+Math.random()*28, width:.65+Math.random()*.9,
      hue:[190,215,270,315,45][Math.floor(Math.random()*5)]
    }));
  }

  function draw(now) {
    if (document.body.dataset.activeTheme !== "galaxy") { animationFrame = 0; return; }
    ctx.clearRect(0,0,width,height);
    const elapsed=(now-start)/1000;
    const cx=width*.5, cy=height*.5, maxR=Math.min(width,height)*.46;

    // The whole spiral gently breathes and turns, like an oscillating galaxy.
    ctx.save();
    ctx.translate(cx,cy);
    ctx.rotate(Math.sin(elapsed*.19)*.012);
    const breathe=1+Math.sin(elapsed*.43)*.018;
    ctx.scale(breathe,breathe);
    ctx.translate(-cx,-cy);
    ctx.drawImage(backgroundCanvas,0,0,width,height);

    // Dense starlight follows the same three moving spiral arms.
    for(const star of stars){
      const t=.28+((star.t-.28+elapsed*star.speed)%(4.15*Math.PI));
      const r=Math.min(maxR*.94,7*Math.exp(.30*t));
      const angle=t+star.arm*Math.PI*2/3+Math.sin(elapsed*.32+star.wobble)*.035;
      const radial=r+Math.sin(elapsed*.55+star.phase)*2.4;
      const x=cx+Math.cos(angle)*radial*1.35;
      const y=cy+Math.sin(angle)*radial;
      const alpha=.34+.55*Math.abs(Math.sin(now*.00035+star.twinkle));
      ctx.globalAlpha=alpha;
      ctx.fillStyle=["#fff","#c9f4ff","#e8d4ff","#ffe3b4","#9fffea","#ffc0e8","#c4c7ff"][Math.floor(star.twinkle*3)%7];
      ctx.shadowColor=ctx.fillStyle; ctx.shadowBlur=3+star.size*2;
      ctx.beginPath(); ctx.arc(x,y,star.size*.72,0,Math.PI*2); ctx.fill();
    }
    ctx.globalAlpha=1;
    ctx.shadowBlur=0;
    ctx.restore();

    // Foreground diamond particles sit in front of the galaxy for real depth.
    for(const dust of foreground){
      dust.x += Math.sin(elapsed*.34+dust.phase)*.16 + dust.drift*.002;
      dust.y -= dust.speed*.10;
      if(dust.x>width+3) dust.x=-3;
      if(dust.y<-3){dust.y=height+3;dust.x=Math.random()*width;}
      const pulse=Math.pow(Math.max(0,Math.sin(elapsed*(1.1+dust.speed*.35)+dust.phase)),7);
      const radius=dust.size + pulse*1.05;
      const colors=["#ffffff","#4f9dff","#ff62b7","#ffd447","#8eeaff","#8fbdff","#d9e7ff","#f4a6ff"];
      const color=colors[dust.color];
      ctx.globalAlpha=.42+pulse*.58;
      ctx.fillStyle=color;
      ctx.shadowColor=color;
      ctx.shadowBlur=2+pulse*6;
      if(dust.shape==="orb"){
        const metal=ctx.createRadialGradient(dust.x-radius*.25,dust.y-radius*.3,.1,dust.x,dust.y,radius*1.15);
        metal.addColorStop(0,"#ffffff");
        metal.addColorStop(.28,color);
        metal.addColorStop(1,"rgba(12,20,48,.18)");
        ctx.fillStyle=metal;
        ctx.beginPath();ctx.arc(dust.x,dust.y,radius*.72,0,Math.PI*2);ctx.fill();
      }else{
        ctx.save();ctx.translate(dust.x,dust.y);ctx.rotate(Math.PI/4);
        ctx.fillRect(-radius*.42,-radius*.42,radius*.84,radius*.84);
        ctx.restore();
      }
      if(pulse>.55){
        ctx.globalAlpha=pulse*.92;
        ctx.lineWidth=.85;
        ctx.strokeStyle=color;
        ctx.beginPath();
        ctx.moveTo(dust.x-3-pulse*3,dust.y);ctx.lineTo(dust.x+3+pulse*3,dust.y);
        ctx.moveTo(dust.x,dust.y-3-pulse*3);ctx.lineTo(dust.x,dust.y+3+pulse*3);
        ctx.stroke();
      }
    }
    ctx.globalAlpha=1;ctx.shadowBlur=0;

    // Falling shooting stars add a continuous downward cosmic-rain layer.
    for(const star of fallingStars){
      star.x += star.drift;
      star.y += star.speed;
      if(star.y > height + star.tail){ star.y = -star.tail; star.x = Math.random()*width; }
      const color = "hsla("+star.hue+",100%,82%,.92)";
      const trail = ctx.createLinearGradient(star.x-star.drift*star.tail,star.y-star.tail,star.x,star.y);
      trail.addColorStop(0,"hsla("+star.hue+",100%,75%,0)");
      trail.addColorStop(1,color);
      ctx.strokeStyle=trail;ctx.lineWidth=star.width;ctx.shadowColor=color;ctx.shadowBlur=5;
      ctx.beginPath();ctx.moveTo(star.x-star.drift*star.tail,star.y-star.tail);ctx.lineTo(star.x,star.y);ctx.stroke();
      ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(star.x,star.y,1.1,0,Math.PI*2);ctx.fill();
    }
    ctx.shadowBlur=0;

    // Eight comets cross at staggered heights and speeds.
    for(let i=0;i<8;i++){
      const speed=7+i*1.65;
      const span=width+height*.35;
      const x=((elapsed*speed+i*span*.29)%span)-height*.18;
      const y=height*(.10+i*.105)+Math.sin(elapsed*.045+i*2)*height*.10;
      const tail=34+i*5;
      const gradient=ctx.createLinearGradient(x-tail,y-tail*.28,x,y);
      gradient.addColorStop(0,"rgba(140,210,255,0)");
      gradient.addColorStop(.65,["rgba(190,145,255,.20)","rgba(105,235,255,.22)","rgba(255,155,210,.20)","rgba(255,215,145,.20)"][i%4]);
      gradient.addColorStop(1,"rgba(255,255,255,.95)");
      ctx.strokeStyle=gradient;
      ctx.lineWidth=i<4?2.2:1.45;
      ctx.beginPath();
      ctx.moveTo(x-tail,y-tail*.28);
      ctx.lineTo(x,y);
      ctx.stroke();
      ctx.fillStyle="#fff";
      ctx.shadowColor=["#c9a7ff","#8beaff","#ffb7e4","#ffe0a6"][i];
      ctx.shadowBlur=8;
      ctx.beginPath();
      ctx.arc(x,y,1.5,0,Math.PI*2);
      ctx.fill();
      ctx.shadowBlur=0;
    }
    if(!reduced) animationFrame = requestAnimationFrame(draw);
  }

  function selectGalaxy() {
    if (window.applyAutumnTreeTheme) window.applyAutumnTreeTheme("galaxy");
  }

  window.addEventListener("autumn-tree-theme-change", event => {
    const theme = event.detail && event.detail.theme;
    const videoHeading = document.querySelector(".video-studio h2");
    const videoButton = document.getElementById("videoBtn");
    const names = {
      autumn:"Autumn Love", winter:"Winter & Snow Bear",
      flowers:"Flowers Studio", garden:"Romantic Garden", galaxy:"Galaxy Big Bang"
    };
    const name = names[theme] || "Autumn Tree";
    if (videoHeading) videoHeading.textContent = theme === "galaxy" ? "Create a Galaxy Memory" : "Make an " + name + " Memory";
    if (videoButton) videoButton.textContent = theme === "galaxy" ? "Create Galaxy Big Bang MP4" : "Create " + name + " MP4";
    if (theme === "galaxy") {
      start = performance.now();
      if (reduced) draw(start);
      else if (!animationFrame) animationFrame = requestAnimationFrame(draw);
    } else if (animationFrame) {
      cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      ctx.clearRect(0,0,width,height);
    }
  });
  card.addEventListener("click", selectGalaxy);
  window.addEventListener("resize", resize);
  resize();
  if (document.body.dataset.activeTheme === "galaxy") {
    if (reduced) draw(start);
    else animationFrame = requestAnimationFrame(draw);
  }
})();
