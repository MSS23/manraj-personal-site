// Local gate smoke: serves the production build, checks the main screens, saves screenshots.
// Needs a finished `next build`. Browser requests to any other host are blocked,
// and GATE_SMOKE stops the server fetching live figures.
import { spawnSync } from "node:child_process";
import { once } from "node:events";
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
import { freePort, isRunning, startServer, waitUntilUp } from "./local-server.mjs";

const OUT = "gate-artifacts/screenshots";
const SCREENS = [
  { name: "home", path: "/" },
  { name: "portfolio", path: "/portfolio" },
  { name: "notes", path: "/notes" },
  { name: "guides", path: "/guides" },
  { name: "note", path: null }, // first note linked from /notes, so a sync cannot break a fixed slug
];
const VIEWPORTS = [
  { width: 1280, height: 800 },
  { width: 390, height: 844 },
];

const port = await freePort();
const base = `http://127.0.0.1:${port}`;
const server = startServer(port, { stdio: ["ignore", "ignore", "inherit"] });
const serverRunning = () => isRunning(server);

/** Wait up to 5s for the server to exit, then force it, so the gate never leaves it behind. */
async function stopServer() {
  if (!serverRunning()) return;
  const exited = once(server, "exit");
  const within = (ms) => Promise.race([exited, new Promise((r) => setTimeout(r, ms))]);
  server.kill();
  await within(5_000);
  if (!serverRunning()) return;
  if (process.platform === "win32") spawnSync("taskkill", ["/PID", String(server.pid), "/T", "/F"]);
  else server.kill("SIGKILL");
  await within(5_000);
  if (serverRunning()) {
    console.error(`server ${server.pid} is still running`);
    process.exit(1);
  }
}

let browser;
try {
  await waitUntilUp(base, server);

  const notePath = (await (await fetch(`${base}/notes`)).text()).match(/href="(\/notes\/[^"#?]+)"/)?.[1];
  if (!notePath) throw new Error("/notes links to no note");

  mkdirSync(OUT, { recursive: true });
  browser = await chromium.launch();
  const failures = [];
  for (const viewport of VIEWPORTS) {
    // Reduced motion turns off the scroll reveals, so full-page screenshots show every section.
    const context = await browser.newContext({ viewport, reducedMotion: "reduce" });
    await context.route((url) => url.origin !== base, (route) => route.abort());
    for (const { name, path } of SCREENS) {
      const target = path ?? notePath;
      const page = await context.newPage();
      const problems = [];
      page.on("pageerror", (e) => problems.push(`page error: ${e.message}`));
      try {
        const res = await page.goto(base + target, { waitUntil: "load" });
        if (res?.status() !== 200) problems.push(`status ${res?.status()}`);
        const h1 = page.locator("main h1").first();
        await h1.waitFor({ state: "visible", timeout: 10_000 });
        if (!(await h1.innerText()).trim()) problems.push("empty h1");
        // Scroll through once so lazy images load before the screenshot.
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += innerHeight) {
            scrollTo(0, y);
            await new Promise((r) => setTimeout(r, 50));
          }
          scrollTo(0, 0);
        });
        await page.waitForLoadState("networkidle");
        await page.screenshot({ path: `${OUT}/${name}-${viewport.width}.png`, fullPage: true });
      } catch (e) {
        problems.push(e.message);
      }
      await page.close();
      console.log(`${problems.length ? "FAIL" : "ok  "} ${target} @${viewport.width}`);
      failures.push(...problems.map((p) => `${target} @${viewport.width}: ${p}`));
    }
    await context.close();
  }
  if (failures.length) throw new Error(`smoke failed\n${failures.join("\n")}`);
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await browser?.close().catch(() => {});
  await stopServer();
}
