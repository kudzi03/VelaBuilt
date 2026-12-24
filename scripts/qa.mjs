/**
 * QA in a real browser, against a production build.
 *
 *   npm run build && npx next start -p 3100
 *   node scripts/qa.mjs phone          every page at one size, with axe
 *   node scripts/qa.mjs phone:2/3      the second third of those pages
 *   node scripts/qa.mjs behaviour      what the site does, and does without
 *   node scripts/qa.mjs form keyboard  only those parts of it
 *   node scripts/qa.mjs                everything, one after another
 *
 * Sizes: small, phone, android, tablet, laptop, wide. Each argument is
 * independent, so they can run side by side.
 *
 * BASE         where the site is (default http://localhost:3100)
 * CHROME_PATH  a specific Chromium
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { chromium } from "playwright";

const BASE = process.env.BASE ?? "http://localhost:3100";
const AXE = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const ROUTES = [
  "/", "/what-we-do", "/website-conversion-systems", "/website-engine-optimization", "/ai-systems", "/lead-follow-up-systems",
  "/business-systems", "/work", "/work/kingson-engineering", "/work/cardio-life", "/demo/ember-and-grain", "/approach", "/about",
  "/start", "/privacy", "/cookies", "/hardest-working-seo-expert-in-harare", "/this-page-does-not-exist",
];
const SIZES = {
  small: { width: 320, height: 640, touch: true },
  phone: { width: 390, height: 844, touch: true, axe: true },
  android: { width: 412, height: 915, touch: true },
  tablet: { width: 820, height: 1180, touch: true },
  laptop: { width: 1280, height: 800, axe: true },
  wide: { width: 1920, height: 1080 },
};

const asked = process.argv.slice(2);
const jobs = asked.length ? asked : [...Object.keys(SIZES), "behaviour"];
const failures = new Set();
const fail = (where, what) => {
  const line = `${where}: ${what}`;
  if (!failures.has(line)) console.log(` x ${line}`);
  failures.add(line);
};
// Without the flag headless Chrome draws WebGL on the processor, which is many times slower.
const launch = (args = ["--ignore-gpu-blocklist"]) => chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args });
const settle = (page, ms = 500) => page.waitForTimeout(ms);

/* ── every page at one size ─────────────────────────────────────────── */
async function pages(name, part = "1/1") {
  const [nth, of] = part.split("/").map(Number);
  const routes = ROUTES.filter((_, i) => i % of === nth - 1);
  const { width, height, touch, axe } = SIZES[name];
  const browser = await launch();
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: !!touch, hasTouch: !!touch, bypassCSP: !!axe });
  for (const route of routes) {
    const page = await ctx.newPage();
    const where = `${name} ${route}`;
    const expected = route.includes("does-not-exist") ? 404 : 200;
    page.on("console", (m) => m.type() === "error" && !(expected === 404 && m.text().includes("404")) && fail(where, `console: ${m.text().slice(0, 160)}`));
    page.on("pageerror", (e) => fail(where, `threw: ${e.message.slice(0, 160)}`));
    page.on("response", (r) => r.status() >= 400 && !r.url().endsWith(route) && fail(where, `HTTP ${r.status()} ${r.url()}`));
    page.on("request", (r) => !r.url().startsWith(BASE) && !/^(data|blob):/.test(r.url()) && fail(where, `outside request ${r.url().slice(0, 90)}`));
    const res = await page.goto(BASE + route, { waitUntil: "load", timeout: 45000 });
    if (res?.status() !== expected) fail(where, `status ${res?.status()}, wanted ${expected}`);
    await settle(page);
    const r = await page.evaluate(() => {
      const shown = (el) => el.checkVisibility({ visibilityProperty: true }) && !el.closest(".sr, [aria-hidden=true]");
      const own = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      const tiny = [...document.querySelectorAll("body *")].filter((el) => own(el) && shown(el) && parseFloat(getComputedStyle(el).fontSize) < 14);
      const small = [...document.querySelectorAll("a, button, input, select, textarea, summary")].filter((el) => {
        const b = el.getBoundingClientRect();
        return shown(el) && b.width && (b.height < 24 || b.width < 24) && !el.closest("p, .chip, label, li");
      });
      const order = [...document.querySelectorAll("h1, h2, h3, h4")].filter((h) => h.checkVisibility()).map((h) => +h.tagName[1]);
      const ld = [...document.querySelectorAll('script[type="application/ld+json"]')];
      let bad = 0;
      for (const s of ld) try { JSON.parse(s.textContent); } catch { bad++; }
      return {
        over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        h1: document.querySelectorAll("h1").length,
        jump: order.findIndex((n, i) => i > 0 && n > order[i - 1] + 1),
        tiny: [...new Set(tiny.map((e) => e.textContent.trim().slice(0, 30)))].slice(0, 3),
        small: [...new Set(small.map((e) => (e.getAttribute("aria-label") || e.textContent || e.name).trim().slice(0, 30)))].slice(0, 3),
        ld: ld.length, bad,
        title: document.title, desc: document.querySelector('meta[name="description"]')?.content ?? "",
        canonical: document.querySelector('link[rel="canonical"]')?.href ?? "",
      };
    });
    if (r.over > 0) fail(where, `${r.over}px wider than the screen`);
    if (r.h1 !== 1) fail(where, `${r.h1} main headings`);
    if (r.jump > 0) fail(where, `heading levels jump at heading ${r.jump + 1}`);
    if (r.tiny.length) fail(where, `text under 14px: ${r.tiny.join(" | ")}`);
    if (touch && r.small.length) fail(where, `hard to tap: ${r.small.join(" | ")}`);
    if (!r.ld || r.bad) fail(where, `structured data: ${r.ld} blocks, ${r.bad} broken`);
    if (!r.title || r.title.length > 90 || r.desc.length < 50) fail(where, "title or description missing or the wrong length");
    if (expected === 200 && !r.canonical) fail(where, "no canonical address");
    if (axe) {
      await page.evaluate(AXE);
      const found = await page.evaluate(() => window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] }));
      for (const v of found.violations) fail(where, `axe ${v.impact}: ${v.id} (${v.nodes.length}) ${v.nodes[0].target.join(" ").slice(0, 90)}`);
    }
    await page.close();
  }
  await browser.close();
  console.log(`${name}: ${routes.length} pages looked at`);
}

/* ── what the site does, and does without ───────────────────────────── */
const BEHAVIOUR = {
  // Without scripts: every word, a painted name, and a form that posts.
  "no-scripts": async (browser) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    await page.goto(BASE + "/");
    if (!(await page.locator("#top svg").first().isVisible())) fail("no scripts", "the painted name is missing");
    if ((await page.locator("main").innerText()).length < 2500) fail("no scripts", "words are missing from the home page");
    await page.goto(BASE + "/start?focus=website");
    if (!(await page.locator('form[action="/api/enquiry"][method="post"]').count())) fail("no scripts", "no form to post");
    if (!(await page.locator('input[name="focus"][value="website"]').isChecked())) fail("no scripts", "the service was not picked");
    await ctx.close();
  },

  // Without WebGL, or asking for less motion: the scenes still answer.
  fallbacks: async (browser) => {
    const plain = await launch(["--disable-3d-apis"]);
    for (const [name, b, opts] of [["no 3D", plain, {}], ["less motion", browser, { reducedMotion: "reduce" }]]) {
      const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, ...opts });
      const page = await ctx.newPage();
      page.on("pageerror", (e) => fail(name, `threw: ${e.message.slice(0, 140)}`));
      await page.goto(BASE + "/", { waitUntil: "load" });
      await page.locator("#top input").first().fill("Mbare Bakery");
      await page.locator("#answer").scrollIntoViewIfNeeded();
      await page.getByRole("button", { name: /paint it for me/i }).click();
      if (!(await page.getByRole("button", { name: /keep painting/i }).waitFor({ timeout: 15000 }).then(() => true, () => false))) fail(name, "the phone never rang");
      if (name === "less motion") {
        const busy = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && a.effect?.getComputedTiming().iterations === Infinity).length);
        if (busy) fail(name, `${busy} endless animations still running`);
      }
      await ctx.close();
    }
    await plain.close();
  },

  // A name typed once turns up everywhere, and nowhere else.
  name: async (browser) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    const posts = [];
    page.on("request", (r) => r.method() === "POST" && !r.url().endsWith("/api/track") && posts.push(r.url()));
    await page.goto(BASE + "/", { waitUntil: "load" });
    await page.locator("#top input").first().fill("Mbare Bakery");
    await settle(page, 800);
    const form = page.locator('#start input[name="company"]');
    if ((await form.inputValue()) !== "Mbare Bakery") fail("name", `the form has "${await form.inputValue()}"`);
    if (posts.length) fail("name", `sent something: ${posts}`);
    if ((await ctx.cookies()).length) fail("storage", "a cookie was set");
    if (await page.evaluate(() => localStorage.length + sessionStorage.length)) fail("storage", "something was stored in the browser");
    await ctx.close();
  },

  // On a slow connection people type before the scripts arrive. That counts.
  early: async (browser) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    let open;
    const gate = new Promise((r) => (open = r));
    await page.route("**/_next/static/**/*.js*", async (r) => { await gate; await r.continue().catch(() => {}); });
    await page.goto(BASE + "/", { waitUntil: "commit" });
    await page.locator('#top input[name="organization"]').fill("مخبز النور");
    await page.locator('#start textarea[name="message"]').fill("Two lines.\nTyped early.");
    await page.locator('#start input[name="focus"][value="ai"]').check({ force: true });
    open();
    await page.getByText("مخبز النور is up.").first().waitFor({ timeout: 20000 }).catch(() => fail("early", "the name typed early was lost"));
    if ((await page.locator('#top svg[data-size="tall"] text').allTextContents()).join(" ") !== "مخبز النور") fail("early", "a joined script was pulled apart");
    if ((await page.locator('#start textarea[name="message"]').inputValue()) !== "Two lines.\nTyped early.") fail("early", "the message typed early was lost");
    if (!(await page.locator('#start input[name="focus"][value="ai"]').isChecked())) fail("early", "the choice made early was lost");
    await page.close();
  },

  // Scenes: what changed is said as well as shown, and the keyboard is never dropped.
  scenes: async (browser) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await page.goto(BASE + "/", { waitUntil: "load" });
    const press = async (scene, name) => {
      const b = page.locator(scene).getByRole("button", { name });
      await b.scrollIntoViewIfNeeded();
      await b.focus();
      await page.keyboard.press("Enter");
      await settle(page, 300);
    };
    const said = (scene) => page.locator(`${scene} [role=status]`).allTextContents().then((t) => t.join(" "));
    await press("#found", /easy to find/i);
    if (!/drop back/.test(await said("#found"))) fail("scenes", "the street changed without saying so");
    await press("#follow-up", "Next day");
    if (!/Left alone: .+Followed up: /.test(await said("#follow-up"))) fail("scenes", "the next day was not read out");
    await press("#work", "Put it up");
    if ((await page.evaluate(() => document.activeElement?.textContent)) !== "Start a project") fail("scenes", "the keyboard was dropped after Put it up");
    const ask = /open Saturday/i;
    await press("#after-hours", ask);
    await page.locator("#after-hours").getByRole("switch", { name: "Saturdays" }).press("Space");
    await press("#after-hours", ask);
    if (!(await page.locator('#start input[name="focus"][value="ai"]').isChecked())) fail("scenes", "the form didn’t pick the thing they had just tried");
    const log = await page.locator("#after-hours [role=log]").innerText();
    if (!/Open Saturdays/.test(log) || !/Closed on Saturdays/.test(log)) fail("scenes", "asking again did not give the new answer beside the old one");
    const stop = page.getByRole("button", { name: "Stop the people walking" });
    // Nobody is walking, so there is nothing to stop, until the opening is drawn.
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await stop.click();
    const crowd = () => page.evaluate(() => document.querySelectorAll("#top canvas")[1].toDataURL().length + document.querySelectorAll("#top canvas")[1].toDataURL().slice(-4000));
    await page.mouse.move(5, 5);
    await settle(page, 1500);
    const before = await crowd();
    await settle(page, 1200);
    if ((await crowd()) !== before) fail("scenes", "people kept walking after Stop");
    // Pressed things say longer things. They still have to fit the smallest phone.
    await page.setViewportSize({ width: 320, height: 640 });
    for (const b of await page.locator("main button[data-main]").all()) {
      for (let i = 0; i < 9; i++) {
        await b.evaluate((e) => e.isConnected && e.click(), null, { timeout: 2000 }).catch(() => {});
        await settle(page, 60);
        const w = await page.evaluate(() => document.documentElement.scrollWidth);
        if (w > 320) { fail("scenes", `${w - 320}px wider than a small phone after "${await b.textContent().catch(() => "a press")}"`); break; }
      }
    }
    await page.close();
  },

  // Keyboard: a way past the menu, and always a visible place.
  keyboard: async (browser) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await page.goto(BASE + "/", { waitUntil: "load" });
    await page.keyboard.press("Tab");
    if ((await page.evaluate(() => document.activeElement?.textContent?.trim())) !== "Skip to content") fail("keyboard", "the first stop is not the skip link");
    for (let i = 0; i < 60; i++) {
      await page.keyboard.press("Tab");
      const s = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        const seen = [el, el.nextElementSibling, el.closest("label")].filter(Boolean).some((e) => getComputedStyle(e).outlineStyle !== "none" && parseFloat(getComputedStyle(e).outlineWidth) >= 2)
          // The work panels draw their ring inside themselves.
          || parseFloat(getComputedStyle(el, "::after").borderTopWidth) >= 2;
        const r = el.getBoundingClientRect();
        const name = el.getAttribute("aria-label") || el.labels?.[0]?.textContent?.trim() || el.textContent?.trim() || el.getAttribute("aria-labelledby");
        // The slider's ring is on its thumb, which scripts cannot measure.
        return { tag: el.tagName, name: name?.slice(0, 40), seen: seen || el.type === "range", off: r.bottom < 0 || r.top > innerHeight };
      });
      if (!s) break;
      if (!s.name) fail("keyboard", `a ${s.tag} has no name`);
      if (!s.seen) fail("keyboard", `no visible outline on "${s.name}"`);
      if (s.off) fail("keyboard", `"${s.name}" is off the screen when focused`);
    }
    await page.close();
  },

  // The phone menu holds focus and lets go of it.
  menu: async (browser) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.goto(BASE + "/about", { waitUntil: "load" });
    const opener = page.getByRole("link", { name: "Menu", exact: true });
    await opener.click();
    if (!(await page.locator("dialog[open]").count())) fail("phone menu", "did not open");
    await page.keyboard.press("Escape");
    if (await page.locator("dialog[open]").count()) fail("phone menu", "Escape did not close it");
    await opener.click();
    await page.locator("dialog[open]").getByRole("link", { name: "Our work" }).click();
    await page.waitForURL("**/work", { timeout: 15000 }).catch(() => fail("phone menu", "Our work went nowhere"));
    if (await page.locator("dialog[open]").count()) fail("phone menu", "stayed open after moving on");
    await page.close();
  },

  // The form: helps with mistakes, keeps everything if sending fails, says thanks once.
  form: async (browser) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await page.goto(BASE + "/start", { waitUntil: "load" });
    const send = page.getByRole("button", { name: "Send it" });
    await send.click();
    if ((await page.locator("[id^=fault-]").count()) !== 4) fail("form", "an empty form should point out four things");
    if ((await page.evaluate(() => document.activeElement?.getAttribute("name"))) !== "focus") fail("form", "focus did not go to the first problem");
    await page.getByLabel("Website", { exact: false }).first().check({ force: true });
    await page.locator('[name="name"]').fill("Test Person");
    await page.locator('[name="email"]').fill("test@example.com");
    await page.locator('[name="message"]').fill("Local test. Please ignore.");
    await page.locator('[name="consent"]').check({ force: true });
    await page.route("**/api/enquiry", (r) => r.fulfill({ status: 503, contentType: "application/json", body: '{"message":"Not today."}' }));
    await send.click();
    await page.getByText("That didn’t send.").waitFor({ timeout: 8000 }).catch(() => fail("form", "a failure was not shown"));
    if ((await page.locator('[name="message"]').inputValue()) !== "Local test. Please ignore.") fail("form", "the message was lost");
    await page.unroute("**/api/enquiry");
    await page.route("**/api/enquiry", (r) => r.fulfill({ status: 422, contentType: "application/json", body: '{"message":"Look again.","fieldErrors":{"email":"Please give us a valid email"}}' }));
    await send.click();
    await page.locator("#fault-email").waitFor({ timeout: 8000 }).catch(() => fail("form", "the server refused the email and the form didn’t say which box"));
    if ((await page.evaluate(() => document.activeElement?.getAttribute("name"))) !== "email") fail("form", "focus did not go to the refused email");
    await page.unroute("**/api/enquiry");
    let sent;
    await page.route("**/api/enquiry", (r) => { sent = r.request().postDataJSON(); return r.fulfill({ status: 201, contentType: "application/json", body: '{"received":true,"reference":"VB-2026-ABC123"}' }); });
    await send.click();
    await page.getByText("Got it.").waitFor({ timeout: 8000 }).catch(() => fail("form", "no thanks after sending"));
    if (sent?.email !== "test@example.com" || sent?.consent !== true || !sent?.focus || !(sent?.elapsedMs > 0)) fail("form", `sent the wrong thing: ${JSON.stringify(sent)}`);
    await page.close();
  },

  // The restaurant: nothing heavy until asked, nothing real ever.
  restaurant: async (browser) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const film = [], posts = [];
    page.on("request", (r) => { if (r.url().endsWith("walkthrough.mp4")) film.push(1); if (r.method() === "POST" && !r.url().endsWith("/api/track")) posts.push(r.url()); });
    await page.goto(BASE + "/demo/ember-and-grain", { waitUntil: "load" });
    if (film.length) fail("restaurant", "the film loaded before anyone walked in");
    await page.getByRole("button", { name: "Walk in" }).click();
    await page.waitForFunction(() => document.querySelector("video")?.currentTime > 0.3, null, { timeout: 15000 }).catch(() => fail("restaurant", "the film did not play"));
    await page.getByLabel("How many people").selectOption("four");
    await page.getByRole("button", { name: "Ask for the table" }).click();
    for (const b of ["Say yes, as the restaurant", "Skip to the day before", "Skip to the morning after", "Try another night"]) {
      await page.getByRole("button", { name: b }).click({ timeout: 5000 }).catch(() => fail("restaurant", `no "${b}"`));
    }
    if (!(await page.evaluate(() => document.activeElement?.getAttribute("name")))) fail("restaurant", "focus was lost at the end");
    if (posts.length) fail("restaurant", `sent something real: ${posts}`);
    await page.close();
  },

  // Old addresses still arrive somewhere.
  addresses: async (browser) => {
    const page = await browser.newPage();
    await page.goto(BASE + "/system-lab");
    if (!page.url().endsWith("/what-we-do")) fail("redirect", `/system-lab went to ${page.url()}`);
    for (const p of ["/sitemap.xml", "/robots.txt", "/llms.txt", "/manifest.webmanifest", "/opengraph-image"]) {
      const r = await page.request.get(BASE + p);
      if (r.status() !== 200) fail("files", `${p} answered ${r.status()}`);
    }
    await page.close();
  },
};

for (const job of jobs.flatMap((j) => (j === "behaviour" ? Object.keys(BEHAVIOUR) : [j]))) {
  const [name, part] = job.split(":");
  if (SIZES[name]) await pages(name, part);
  else if (BEHAVIOUR[name]) {
    const browser = await launch();
    const began = Date.now();
    await BEHAVIOUR[name](browser).catch((e) => fail(name, `stopped early: ${e.message.slice(0, 200)}`));
    await browser.close();
    console.log(`${name}: done, ${Math.round((Date.now() - began) / 1000)} s`);
  } else throw new Error(`Unknown job "${job}"`);
}
console.log(failures.size ? `\n${failures.size} to fix.` : "\nAll clean.");
process.exitCode = failures.size ? 1 : 0;
