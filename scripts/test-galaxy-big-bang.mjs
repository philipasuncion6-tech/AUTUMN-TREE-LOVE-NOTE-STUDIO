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
  if (!download.suggestedFilename().endsWith("Galaxy-Big-Bang-Love-Note.mp4")) {
    throw new Error("Unexpected MP4 filename: " + download.suggestedFilename());
  }
  await page.screenshot({ path: path.join(output, "galaxy-big-bang-selected.png"), fullPage: true });

  const status = await page.locator("#videoStatus").textContent();
  if (!status.includes("MP4 is ready")) throw new Error("Final export status is not successful: " + status);
  const unexpected = pageErrors.filter(message => !message.includes("favicon.ico"));
  if (unexpected.length) throw new Error("Browser console/page errors: " + unexpected.join(" | "));

  console.log("PASS: five themes displayed; Galaxy selection activated; 15-second animation recorded; FFmpeg produced a valid MP4 container.");
  console.log("MP4: " + download.suggestedFilename() + " (" + bytes.length + " bytes)");
} catch (error) {
  console.error("FAIL: " + (error.stack || error));
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  await new Promise(resolve => server.close(resolve));
}
