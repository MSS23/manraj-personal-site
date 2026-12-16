#!/usr/bin/env node
// Drives the real site on a local production build. Usage is in SKILL.md next to this file.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, openSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { freePort, startServer, waitUntilUp } from "../../../scripts/local-server.mjs";

process.chdir(fileURLToPath(new URL("../../..", import.meta.url)));
process.env.GATE_SMOKE = "1"; // fallback figures: no request to Clerk
process.env.NEXT_TELEMETRY_DISABLED = "1";

const OUT = "gate-artifacts/verify";
const STATE = `${OUT}/state.json`;
const VIEWPORTS = [
  { width: 1280, height: 800 },
  { width: 390, height: 844 },
];

const check = (ok, message) => {
  if (!ok) throw new Error(message);
};
const readState = () => (existsSync(STATE) ? JSON.parse(readFileSync(STATE, "utf8")) : null);
const diskBuild = () => (existsSync(".next/BUILD_ID") ? readFileSync(".next/BUILD_ID", "utf8").trim() : null);
const head = () => spawnSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).stdout.trim();

/** True only for the server this skill started: a reused pid belongs to some other command line. */
function isOurs({ pid, port }) {
  const [cmd, args] =
    process.platform === "win32"
      ? ["powershell", ["-NoProfile", "-Command", `(Get-CimInstance Win32_Process -Filter 'ProcessId=${Number(pid)}').CommandLine`]]
      : ["ps", ["-o", "command=", "-p", String(pid)]];
  const r = spawnSync(cmd, args, { encoding: "utf8" });
  if (r.error) throw r.error;
  // next renames its process on Linux and macOS, so only Windows still shows the port.
  return process.platform === "win32" ? r.stdout.includes(`start -H 127.0.0.1 -p ${port}`) : /next/.test(r.stdout);
}

async function launch(run = new Date().toISOString().replace(/[:.]/g, "-")) {
  check(/^[\w-]+$/.test(run), "run id: letters, digits, - and _ only");
  const old = readState();
  check(!old || !isOurs(old), `run "${old?.run}" is still up: use it, or run cleanup first`);
  const dir = `${OUT}/${run}`;
  check(!existsSync(dir), `${dir} already holds evidence: pick another run id`);

  const build = spawnSync(process.execPath, ["scripts/with-heavy-lock.mjs", "npm", "run", "build"], { stdio: "inherit" });
  check(build.status === 0, "build failed");

  mkdirSync(dir, { recursive: true });
  const port = await freePort();
  const base = `http://127.0.0.1:${port}`;
  const log = openSync(`${dir}/server.log`, "a");
  const server = startServer(port, { detached: true, windowsHide: true, stdio: ["ignore", log, log] });
  writeFileSync(STATE, JSON.stringify({ run, dir, pid: server.pid, port, base, build: diskBuild(), head: head() }, null, 2));
  try {
    await waitUntilUp(base, server);
  } catch (e) {
    await cleanup();
    throw e;
  }
  server.unref();
  console.log(`ready: ${base} (run ${run}, pid ${server.pid})`);
}

async function doctor() {
  const s = readState();
  check(s, "nothing launched: run launch");
  check(isOurs(s), `pid ${s.pid} is not our server any more: run cleanup, then launch`);
  check(diskBuild() === s.build, "something rebuilt .next since launch: run cleanup, then launch");
  check(head() === s.head, "the checkout moved to another commit since launch: run cleanup, then launch");
  const res = await fetch(`${s.base}/notes`);
  check(res.status === 200, `/notes answered ${res.status}`);
  check((await res.text()).includes(s.build), "the served page is from another build");
  const index = await (await fetch(`${s.base}/search.json`)).json();
  for (const g of ["Page", "Project", "Guide", "Note"]) check(index.some((i) => i.g === g), `/search.json has no ${g}`);
  console.log(`doctor ok: ${s.base} run ${s.run} build ${s.build} (${index.length} search items)`);
  return { ...s, index };
}

const gone = (base) => fetch(base).then(() => false, () => true);

async function cleanup() {
  const s = readState();
  if (!s) return console.log("nothing to clean up");
  if (isOurs(s)) {
    process.kill(s.pid);
    const deadline = Date.now() + 10_000;
    while (!(await gone(s.base))) {
      check(Date.now() < deadline, `pid ${s.pid} still answers on ${s.base}`);
      await new Promise((r) => setTimeout(r, 250));
    }
  }
  rmSync(STATE);
  console.log(`stopped pid ${s.pid}; evidence kept in ${s.dir} (${readdirSync(s.dir, { recursive: true }).length} entries)`);
}

const pathOf = (page) => {
  const u = new URL(page.url());
  return u.pathname + u.search + u.hash;
};
/** The number of elements, once it settles on `n`. */
const expectCount = async (locator, n, what) => {
  const deadline = Date.now() + 5_000;
  let got;
  while ((got = await locator.count()) !== n && Date.now() < deadline) await new Promise((r) => setTimeout(r, 100));
  check(got === n, `${what}: expected ${n}, got ${got}`);
};
const inView = async (page, locator) => {
  await locator.waitFor({ state: "visible" });
  const handle = await locator.elementHandle();
  await page.waitForFunction((el) => {
    const r = el.getBoundingClientRect();
    return r.top >= 0 && r.bottom <= innerHeight;
  }, handle);
};
/** Published notes as the repo stores them: the second view the link checks compare against. */
const storedNote = (slug) => JSON.parse(readFileSync(`content/notes/${slug}.json`, "utf8"));

// One journey per file in features/. Step names match the bullets there.
const FEATURES = {
  async "site-search"({ page, base, step }) {
    const dialog = page.getByRole("dialog", { name: "Search the site" });
    const box = dialog.getByRole("combobox", { name: "Search projects, notes and guides" });
    const options = dialog.getByRole("option");
    await step("Open with the button", async () => {
      await page.goto(base);
      const loaded = page.waitForResponse(`${base}/search.json`);
      await page.getByRole("button", { name: "Search the site" }).click();
      await box.waitFor();
      check(await box.evaluate((el) => el === document.activeElement), "the search box has no focus");
      check((await loaded).ok(), "/search.json failed");
      await expectCount(options, 8, "results for an empty query");
    });
    await step("Close and reopen with the keyboard", async () => {
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state: "hidden" });
      await page.keyboard.press("/");
      await box.waitFor();
      check((await box.inputValue()) === "", "the / was typed into the box");
      await page.keyboard.press("Control+k");
      await dialog.waitFor({ state: "hidden" });
      await page.keyboard.press("Control+k");
      await box.waitFor();
    });
    await step("No match", async () => {
      await box.fill("zzqqxx");
      await dialog.getByText("Nothing matches").waitFor();
      await expectCount(options, 0, "results");
    });
    await step("Find a project", async () => {
      await box.fill("vgc mcp");
      await dialog.getByRole("option", { name: /^VGC MCP/, selected: true }).waitFor();
    });
    await step("Open it with Enter", async () => {
      await page.keyboard.press("Enter");
      await page.waitForURL(`${base}/portfolio#entry-mcp`);
      await dialog.waitFor({ state: "hidden" });
      await inView(page, page.locator("#entry-mcp h3").first());
    });
  },

  async "guides-search"({ page, base, step, index }) {
    const guides = index.filter((i) => i.g === "Guide");
    const guide = guides.find((g) => g.k);
    check(guide, "no guide has a keyword");
    const keyword = guide.k.split(" ")[0];
    const cards = page.getByRole("article");
    const box = page.getByRole("searchbox", { name: "Search by keyword" });
    await step("Open from the menu", async () => {
      await page.goto(base);
      await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Guides" }).click();
      await page.waitForURL(`${base}/guides`);
      await expectCount(cards, guides.length, "guide cards");
    });
    const card = cards.filter({ has: page.getByRole("heading", { name: guide.t, exact: true }) });
    await step("Search the keyword from a video", async () => {
      await box.fill(keyword);
      await page.waitForURL(`${base}/guides?k=${encodeURIComponent(keyword)}`);
      await page.getByText(new RegExp(`^\\d+ of ${guides.length} guides$`)).waitFor();
      await card.waitFor();
      const href = await card.getByRole("link", { name: `Open guide: ${guide.t} (Notion)` }).getAttribute("href");
      check(href === guide.h, `the card links to ${href}, not ${guide.h}`);
    });
    await step("Reload the shared link", async () => {
      await page.reload();
      await card.waitFor();
      check((await box.inputValue()) === keyword, "the query was lost");
    });
    await step("No match, then see all", async () => {
      await box.fill("zzqqxxzzqqxx");
      await page.getByText("No guides match").waitFor();
      await expectCount(cards, 0, "guide cards");
      await page.getByRole("button", { name: "see all guides" }).click();
      await page.waitForURL(`${base}/guides`);
      await expectCount(cards, guides.length, "guide cards");
    });
  },

  async "notes-browse"({ page, base, step, index }) {
    const total = index.filter((i) => i.g === "Note").length;
    const grid = page.getByRole("region", { name: "All notes" });
    const cards = grid.locator(".note-card");
    const chip = grid.getByRole("button", { name: /^Reels/ });
    await step("Open all notes", async () => {
      await page.goto(`${base}/notes`);
      await expectCount(cards, total, "note cards");
    });
    await step("Filter by kind", async () => {
      const reels = Number((await chip.innerText()).match(/\d+/)[0]);
      await chip.click();
      check((await chip.getAttribute("aria-pressed")) === "true", "the chip is not pressed");
      await expectCount(cards, reels, "reel cards");
      await grid.getByText(`${reels} of ${total} notes`, { exact: true }).waitFor();
    });
    await step("Open a note", async () => {
      const title = await cards.first().getByRole("heading").innerText();
      await cards.first().getByRole("heading").click();
      await page.waitForURL(`${base}/notes/*`);
      await page.getByRole("heading", { level: 1, name: title, exact: true }).waitFor();
      const stored = storedNote(new URL(page.url()).pathname.split("/").pop());
      check(stored.kind === "reel", `${stored.slug} is a ${stored.kind}`);
      await page.getByRole("button", { name: `Play ${title}`, exact: true }).waitFor();
    });
    await step("Back, then search with no match and clear", async () => {
      await page.getByRole("link", { name: "All notes" }).click();
      await page.waitForURL(`${base}/notes`);
      await grid.getByRole("searchbox", { name: "Search notes" }).fill("zzqqxx");
      await grid.getByText("Nothing matches that yet.").waitFor();
      await grid.getByRole("button", { name: "Clear filters" }).click();
      await expectCount(cards, total, "note cards");
    });
  },

  async "project-index"({ page, base, step, index }) {
    const total = index.filter((i) => i.g === "Project").length;
    const rows = page.locator("#work .index-row");
    const shelves = page.getByRole("group", { name: "Filter projects by shelf" });
    await step("Open Work from the menu", async () => {
      await page.goto(base);
      await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Work" }).click();
      await page.waitForURL(`${base}/#work`);
      await expectCount(rows, total, "project rows");
    });
    await step("Filter by shelf", async () => {
      const chip = shelves.getByRole("button", { name: /^Shipped products/ });
      const n = Number((await chip.innerText()).match(/\d+/)[0]);
      await chip.click();
      await page.getByText(`Showing ${n} of ${total} projects`, { exact: true }).waitFor({ state: "attached" });
      await expectCount(rows, n, "project rows");
    });
    await step("Open a case study", async () => {
      await rows.filter({ hasText: "RunLocke" }).click();
      await page.waitForURL(`${base}/portfolio#entry-runlocke`);
      const entry = page.locator("#entry-runlocke");
      await inView(page, entry.locator("h3").first());
      await entry.locator('[aria-expanded="true"]').waitFor();
    });
  },

  async "keyword-links"({ page, base, step, index }) {
    const published = index.filter((i) => i.g === "Note").map((i) => storedNote(i.h.split("/").pop()));
    const note = published.find((n) => n.keyword && /^[A-Z]+$/.test(n.keyword) && n.links.instagram);
    check(note, "no published note has both a one-word keyword and an Instagram link");
    const post = note.links.instagram.match(/\/(?:reel|reels|p)\/([\w-]+)/)[1];
    await step("Open the link the DM sends", async () => {
      await page.goto(`${base}/r/${note.keyword}/${post}`);
      check(pathOf(page) === `/notes/${note.slug}#guide`, `landed on ${pathOf(page)}`);
      await page.getByRole("heading", { level: 1, name: note.title }).waitFor();
    });
    await step("Keyword only, in lower case", async () => {
      await page.goto(`${base}/r/${note.keyword.toLowerCase()}`);
      const slug = pathOf(page).match(/^\/notes\/([\w-]+)#guide$/)?.[1];
      check(slug, `landed on ${pathOf(page)}`);
      check(storedNote(slug).keyword?.toUpperCase() === note.keyword, `${slug} has another keyword`);
    });
    await step("Unknown keyword", async () => {
      await page.goto(`${base}/r/zzqqxx`);
      check(pathOf(page) === "/guides", `landed on ${pathOf(page)}`);
      await page.getByRole("heading", { level: 1, name: "Guides" }).waitFor();
    });
  },
};

async function drive(feature) {
  check(Object.hasOwn(FEATURES, feature ?? ""), `usage: drive <${Object.keys(FEATURES).join("|")}>`);
  const s = await doctor();
  const browser = await chromium.launch();
  let failed = false;
  try {
    for (const viewport of VIEWPORTS) {
      const dir = `${s.dir}/${feature}-${viewport.width}`;
      rmSync(dir, { recursive: true, force: true }); // a re-run replaces its own evidence only
      mkdirSync(dir, { recursive: true });
      const context = await browser.newContext({ viewport, reducedMotion: "reduce" });
      const result = { feature, viewport, base: s.base, build: s.build, head: s.head, steps: [], blocked: [], problems: [] };
      await context.route("**/*", (route) => {
        const req = route.request();
        if (new URL(req.url()).origin === s.base && req.method() === "GET") return route.continue();
        result.blocked.push(`${req.method()} ${req.url()}`);
        return route.abort();
      });
      const page = await context.newPage();
      page.setDefaultTimeout(10_000);
      page.on("pageerror", (e) => result.problems.push(`page error: ${e.message}`));
      const step = async (name, fn) => {
        const file = `${dir}/${result.steps.length + 1}-${name.toLowerCase().replace(/[^a-z]+/g, "-")}`;
        const entry = { name, ok: false };
        result.steps.push(entry);
        try {
          await fn();
          entry.ok = true;
        } finally {
          entry.url = pathOf(page);
          await page.screenshot({ path: `${file}.png` });
          writeFileSync(`${file}.aria.txt`, await page.locator("body").ariaSnapshot());
          console.log(`${entry.ok ? "ok  " : "FAIL"} ${feature} @${viewport.width}: ${name}`);
        }
      };
      try {
        await FEATURES[feature]({ page, base: s.base, index: s.index, step });
      } catch (e) {
        result.problems.push(e.message);
      }
      await context.close();
      const writes = result.blocked.filter((b) => !b.startsWith("GET "));
      if (writes.length) result.problems.push(`tried to write: ${writes.join(", ")}`);
      writeFileSync(`${dir}/result.json`, JSON.stringify(result, null, 2));
      for (const p of result.problems) console.error(p);
      failed ||= result.problems.length > 0;
    }
  } finally {
    await browser.close();
  }
  check(!failed, `${feature} failed: see ${path.resolve(s.dir)}`);
  console.log(`evidence: ${path.resolve(s.dir)}`);
}

const [command, arg] = process.argv.slice(2);
const commands = { launch, doctor, drive, cleanup };
try {
  check(Object.hasOwn(commands, command ?? ""), "usage: verify.mjs launch [run-id] | doctor | drive <feature> | cleanup");
  await commands[command](arg);
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
