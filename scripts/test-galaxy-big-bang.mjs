import { chromium } from "playwright";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const output = path.join(root, "test-output");
fs.mkdirSync(output, { recursive: true });

const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".wasm": "application/wasm",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".json": "application/json"
};

const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, "http://127.0.0.1").pathname);
  const file = pathname === "/" ? path.join(root, "index.html") : path.resolve(root, "." + pathname);
  if (!file.startsWith(root + path.sep)) {
    res.writeHead(403); res.end("Forbidden"); return;
  }
  fs.readFile(file, (error, data) => {
    if (error) { res.writeHead(404); res.end("Not found"); return; }
    res.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" });
    res.end(data);
  });
});

function readMp4VideoInfo(buffer) {
  const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  const readType = offset => buffer.toString("ascii", offset + 4, offset + 8);
  function children(start, end) {
    const atoms = [];
    let offset = start;
    while (offset + 8 <= end) {
      let size = view.getUint32(offset);
      const type = readType(offset);
      let header = 8;
      if (size === 1) {
        if (offset + 16 > end) throw new Error("Truncated extended MP4 atom: " + type);
        const large = view.getBigUint64(offset + 8);
        if (large > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error("MP4 atom is too large.");
        size = Number(large);
        header = 16;
      } else if (size === 0) {
        size = end - offset;
      }
      if (size < header || offset + size > end) throw new Error("Invalid MP4 atom size: " + type);
      atoms.push({ type, start: offset, data: offset + header, end: offset + size });
      offset += size;
    }
    return atoms;
  }
  const top = children(0, buffer.length);
  const moov = top.find(atom => atom.type === "moov");
  if (!moov) throw new Error("MP4 movie metadata (moov) is missing.");
  for (const trak of children(moov.data, moov.end).filter(atom => atom.type === "trak")) {
    const trakAtoms = children(trak.data, trak.end);
    const tkhd = trakAtoms.find(atom => atom.type === "tkhd");
    const mdia = trakAtoms.find(atom => atom.type === "mdia");
    if (!tkhd || !mdia) continue;
    const mdiaAtoms = children(mdia.data, mdia.end);
    const hdlr = mdiaAtoms.find(atom => atom.type === "hdlr");
    if (!hdlr || readType(hdlr.data + 4) !== "vide") continue;
    const version = view.getUint8(tkhd.data);
    const dimensionsOffset = version === 1 ? 88 : 76;
    const width = view.getUint32(tkhd.data + dimensionsOffset) / 65536;
    const height = view.getUint32(tkhd.data + dimensionsOffset + 4) / 65536;
    const mdhd = mdiaAtoms.find(atom => atom.type === "mdhd");
    const minf = mdiaAtoms.find(atom => atom.type === "minf");
    if (!mdhd || !minf) throw new Error("MP4 video timing metadata is incomplete.");
    const mdhdVersion = view.getUint8(mdhd.data);
    const timescale = view.getUint32(mdhd.data + (mdhdVersion === 1 ? 20 : 12));
    const duration = mdhdVersion === 1
      ? Number(view.getBigUint64(mdhd.data + 24))
      : view.getUint32(mdhd.data + 16);
    const stbl = children(minf.data, minf.end).find(atom => atom.type === "stbl");
    const stts = stbl && children(stbl.data, stbl.end).find(atom => atom.type === "stts");
    if (!stts || !timescale || !duration) throw new Error("MP4 video frame timing table is missing.");
    const entries = view.getUint32(stts.data + 4);
    let sampleCount = 0;
    let sampleDuration = 0;
    let cursor = stts.data + 8;
    for (let i = 0; i < entries; i++, cursor += 8) {
      const count = view.getUint32(cursor);
      const delta = view.getUint32(cursor + 4);
      sampleCount += count;
      sampleDuration += count * delta;
    }
    const fps = sampleDuration ? sampleCount * timescale / sampleDuration : 0;
    return { width, height, fps, durationSeconds: duration / timescale, sampleCount };
  }
  throw new Error("MP4 contains no readable video track.");
}

let browser;
try {
  await new Promise(resolve => server.listen(4173, "127.0.0.1", resolve));
  browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
  const page = await browser.newPage({ acceptDownloads: true, viewport: { width: 1280, height: 900 } });
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") pageErrors.push(message.text());
  });

  await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForSelector('.theme-card[data-theme="galaxy"]', { timeout: 15000 });
  const themes = await page.locator(".theme-card").count();
  if (themes !== 5) throw new Error("Expected 5 theme cards; found " + themes);

  await page.locator('.theme-card[data-theme="galaxy"]').click();
  if (!(await page.locator("body").evaluate(el => el.classList.contains("theme-galaxy")))) {
    throw new Error("Galaxy theme class was not activated.");
  }
  if (await page.locator("#videoBtn").textContent() !== "Create Galaxy Big Bang MP4") {
    throw new Error("Galaxy MP4 export button label did not update.");
  }
  if (!(await page.locator("#galaxyBigBangCanvas").count())) {
    throw new Error("Galaxy animation canvas is missing.");
  }

  // A selected original theme must hide the Galaxy canvas completely.
  await page.locator('.theme-card[data-theme="autumn"]').click();
  const galaxyHidden = await page.locator("#galaxyBigBangCanvas").evaluate(el => getComputedStyle(el).display === "none");
  if (!galaxyHidden || await page.locator("body").evaluate(el => el.classList.contains("theme-galaxy"))) {
    throw new Error("Galaxy preview remained visible after selecting Autumn Love.");
  }
  // Switching back must restore Galaxy as the only active preview.
  await page.locator('.theme-card[data-theme="galaxy"]').click();
  if (!(await page.locator("body").evaluate(el => el.classList.contains("theme-galaxy")))) {
    throw new Error("Galaxy theme did not reactivate after switching from Autumn Love.");
  }

  await page.locator("#recipient").fill("Browser Test");
  await page.locator("#message").fill("Galaxy Big Bang MP4 browser verification.");
  const downloadPromise = page.waitForEvent("download", { timeout: 300000 });
  await page.locator("#videoBtn").click();

  // Wait for the export pipeline to report success or a useful error before
  // waiting for the browser download event; this prevents silent 5-minute hangs.
  await page.waitForFunction(() => {
    const status = document.querySelector("#videoStatus")?.textContent || "";
    return status.includes("MP4 is ready") || status.includes("MP4 ERROR");
  }, undefined, { timeout: 300000 });
  const exportStatus = await page.locator("#videoStatus").textContent();
  if (!exportStatus.includes("MP4 is ready")) {
    throw new Error("MP4 export failed before download: " + exportStatus);
  }
  const download = await downloadPromise;
  const file = path.join(output, download.suggestedFilename());
  await download.saveAs(file);
  const bytes = fs.readFileSync(file);
  if (bytes.length < 10000) throw new Error("MP4 output is unexpectedly small: " + bytes.length);
  if (bytes.toString("ascii", 4, 8) !== "ftyp") throw new Error("Downloaded file does not contain an MP4 ftyp signature.");
  const videoInfo = readMp4VideoInfo(bytes);
  if (videoInfo.width !== 1080 || videoInfo.height !== 1920) {
    throw new Error("Unexpected MP4 resolution: " + videoInfo.width + "x" + videoInfo.height + " (expected 1080x1920 test output).");
  }
  if (Math.abs(videoInfo.fps - 30) > 0.5) {
    throw new Error("Unexpected MP4 frame rate: " + videoInfo.fps.toFixed(3) + " FPS (expected 30 FPS).");
  }
  if (videoInfo.durationSeconds < 14.5 || videoInfo.durationSeconds > 16.5) {
    throw new Error("Unexpected MP4 duration: " + videoInfo.durationSeconds.toFixed(2) + " seconds.");
  }
  if (!download.suggestedFilename().endsWith("Galaxy-Big-Bang-Love-Note.mp4")) {
    throw new Error("Unexpected MP4 filename: " + download.suggestedFilename());
  }
  await page.screenshot({ path: path.join(output, "galaxy-big-bang-selected.png"), fullPage: true });

  const status = await page.locator("#videoStatus").textContent();
  if (!status.includes("MP4 is ready")) throw new Error("Final export status is not successful: " + status);
  const unexpected = pageErrors.filter(message => !message.includes("favicon.ico"));
  if (unexpected.length) throw new Error("Browser console/page errors: " + unexpected.join(" | "));

  // Add a separate mobile-sized browser check. This emulates a phone viewport
  // and touch input; it does not claim to measure a physical Android device.
  const mobilePage = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true
  });
  const mobileErrors = [];
  mobilePage.on("pageerror", error => mobileErrors.push(error.message));
  mobilePage.on("console", message => {
    if (message.type() === "error") mobileErrors.push(message.text());
  });
  await mobilePage.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle", timeout: 60000 });
  await mobilePage.locator('.theme-card[data-theme="galaxy"]').click();
  const mobileInfo = await mobilePage.evaluate(() => {
    const canvas = document.querySelector("#galaxyBigBangCanvas");
    const scene = document.querySelector("#scene");
    const rect = scene.getBoundingClientRect();
    return {
      viewportWidth: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      devicePixelRatio: window.devicePixelRatio,
      canvasWidth: canvas?.width || 0,
      canvasHeight: canvas?.height || 0,
      sceneWidth: rect.width,
      galaxyActive: document.body.classList.contains("theme-galaxy"),
      exportButtonVisible: !!document.querySelector("#videoBtn") &&
        document.querySelector("#videoBtn").getBoundingClientRect().width > 0
    };
  });
  if (!mobileInfo.galaxyActive) throw new Error("Galaxy theme did not activate in mobile viewport.");
  if (mobileInfo.documentWidth > mobileInfo.viewportWidth + 1) {
    throw new Error("Mobile layout has horizontal overflow: " + JSON.stringify(mobileInfo));
  }
  if (!mobileInfo.canvasWidth || !mobileInfo.canvasHeight || mobileInfo.sceneWidth > mobileInfo.viewportWidth + 1) {
    throw new Error("Galaxy canvas/scene sizing failed on mobile viewport: " + JSON.stringify(mobileInfo));
  }
  if (!mobileInfo.exportButtonVisible) throw new Error("MP4 export button is not visible in mobile viewport.");
  await mobilePage.screenshot({ path: path.join(output, "galaxy-big-bang-mobile-390x844.png"), fullPage: true });

  // Verify the phone-sized export selects the lighter 720p profile.
  await mobilePage.locator("#recipient").fill("Mobile Browser Test");
  await mobilePage.locator("#message").fill("Optimized Galaxy Big Bang mobile export verification.");
  const mobileDownloadPromise = mobilePage.waitForEvent("download", { timeout: 300000 });
  await mobilePage.locator("#videoBtn").click();
  await mobilePage.waitForFunction(() => {
    const status = document.querySelector("#videoStatus")?.textContent || "";
    return status.includes("MP4 is ready") || status.includes("MP4 ERROR");
  }, undefined, { timeout: 300000 });
  const mobileExportStatus = await mobilePage.locator("#videoStatus").textContent();
  if (!mobileExportStatus.includes("MP4 is ready")) {
    throw new Error("Mobile-profile MP4 export failed: " + mobileExportStatus);
  }
  const mobileDownload = await mobileDownloadPromise;
  const mobileFile = path.join(output, "mobile-" + mobileDownload.suggestedFilename());
  await mobileDownload.saveAs(mobileFile);
  const mobileBytes = fs.readFileSync(mobileFile);
  const mobileVideoInfo = readMp4VideoInfo(mobileBytes);
  if (mobileVideoInfo.width !== 720 || mobileVideoInfo.height !== 1280) {
    throw new Error("Unexpected mobile MP4 resolution: " + mobileVideoInfo.width + "x" + mobileVideoInfo.height + " (expected 720x1280).");
  }
  if (Math.abs(mobileVideoInfo.fps - 30) > 0.5 || mobileVideoInfo.durationSeconds < 14.5 || mobileVideoInfo.durationSeconds > 16.5) {
    throw new Error("Mobile MP4 timing mismatch: " + JSON.stringify(mobileVideoInfo));
  }
  const mobileUnexpected = mobileErrors.filter(message => !message.includes("favicon.ico"));
  if (mobileUnexpected.length) throw new Error("Mobile browser errors: " + mobileUnexpected.join(" | "));
  await mobilePage.close();

  console.log("PASS: desktop 1080p MP4 export and mobile 720p MP4 export verified; mobile 390x844 viewport, canvas sizing, theme selection, and export button visibility verified.");
  console.log("MP4: " + download.suggestedFilename() + " (" + bytes.length + " bytes)");
  console.log("DESKTOP VIDEO: " + videoInfo.width + "x" + videoInfo.height + " @ " + videoInfo.fps.toFixed(3) + " FPS; " + videoInfo.durationSeconds.toFixed(2) + " seconds; " + videoInfo.sampleCount + " frames.");
  console.log("MOBILE VIDEO: " + mobileVideoInfo.width + "x" + mobileVideoInfo.height + " @ " + mobileVideoInfo.fps.toFixed(3) + " FPS; " + mobileVideoInfo.durationSeconds.toFixed(2) + " seconds; " + mobileVideoInfo.sampleCount + " frames; " + mobileBytes.length + " bytes.");
} catch (error) {
  console.error("FAIL: " + (error.stack || error));
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  await new Promise(resolve => server.close(resolve));
}
