/**
 * QA in a real browser, against a production build.
 *
 *   npm run build && npx next start -p 3100
 *   node scripts/qa.mjs phone          every page at one size, with axe
 *   node scripts/qa.mjs behaviour      what the site does, and does without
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
const fail = (where, what) => failures.add(`${where}: ${what}`);
const launch = (args = []) => chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args });
const settle = (page, ms = 500) => page.waitForTimeout(ms);

/* ── every page at one size ─────────────────────────────────────────── */
async function pages(name) {
  const { width, height, touch, axe } = SIZES[name];
  const browser = await launch();
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: !!touch, hasTouch: !!touch, bypassCSP: !!axe });
  for (const route of ROUTES) {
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
  console.log(`${name}: ${ROUTES.length} pages looked at`);
}

/* ── what the site does, and does without ───────────────────────────── */
async function behaviour() {
  const browser = await launch();

  { // Without scripts: every word, a painted name, and a form that posts.
    const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    await page.goto(BASE + "/");
    if (!(await page.locator("#top svg").first().isVisible())) fail("no scripts", "the painted name is missing");
    if ((await page.locator("main").innerText()).length < 2500) fail("no scripts", "words are missing from the home page");
    await page.goto(BASE + "/start?focus=website");
    if (!(await page.locator('form[action="/api/enquiry"][method="post"]').count())) fail("no scripts", "no form to post");
    if (!(await page.locator('input[name="focus"][value="website"]').isChecked())) fail("no scripts", "the service was not picked");
    await ctx.close();
  }

  { // Without WebGL, or asking for less motion: the scenes still answer.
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
  }

  { // A name typed once turns up everywhere, and nowhere else.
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
  }

  { // Keyboard: a way past the menu, and always a visible place.
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await page.goto(BASE + "/", { waitUntil: "load" });
    await page.keyboard.press("Tab");
    if ((await page.evaluate(() => document.activeElement?.textContent?.trim())) !== "Skip to content") fail("keyboard", "the first stop is not the skip link");
    for (let i = 0; i < 60; i++) {
      await page.keyboard.press("Tab");
      const s = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        const seen = [el, el.nextElementSibling, el.closest("label")].filter(Boolean).some((e) => getComputedStyle(e).outlineStyle !== "none" && parseFloat(getComputedStyle(e).outlineWidth) >= 2);
        const r = el.getBoundingClientRect();
        const name = el.getAttribute("aria-label") || el.labels?.[0]?.textContent?.trim() || el.textContent?.trim() || el.getAttribute("aria-labelledby");
        return { tag: el.tagName, name: name?.slice(0, 40), seen, off: r.bottom < 0 || r.top > innerHeight };
      });
      if (!s) break;
      if (!s.name) fail("keyboard", `a ${s.tag} has no name`);
      if (!s.seen) fail("keyboard", `no visible outline on "${s.name}"`);
      if (s.off) fail("keyboard", `"${s.name}" is off the screen when focused`);
    }
    await page.close();
  }

  { // The phone menu holds focus and lets go of it.
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.goto(BASE + "/about", { waitUntil: "load" });
    const opener = page.getByRole("button", { name: /menu/i }).first();
    await opener.click();
    if (!(await page.locator("dialog[open]").count())) fail("phone menu", "did not open");
    await page.keyboard.press("Escape");
    if (await page.locator("dialog[open]").count()) fail("phone menu", "Escape did not close it");
    await opener.click();
    await page.locator("dialog[open]").getByRole("link", { name: "Our work" }).click();
    await page.waitForURL("**/work", { timeout: 15000 }).catch(() => fail("phone menu", "Our work went nowhere"));
    if (await page.locator("dialog[open]").count()) fail("phone menu", "stayed open after moving on");
    await page.close();
  }

  { // The form: helps with mistakes, keeps everything if sending fails, says thanks once.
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
    let sent;
    await page.route("**/api/enquiry", (r) => { sent = r.request().postDataJSON(); return r.fulfill({ status: 201, contentType: "application/json", body: '{"received":true,"reference":"VB-2026-ABC123"}' }); });
    await send.click();
    await page.getByText("Got it.").waitFor({ timeout: 8000 }).catch(() => fail("form", "no thanks after sending"));
    if (sent?.email !== "test@example.com" || sent?.consent !== true || !sent?.focus) fail("form", `sent the wrong thing: ${JSON.stringify(sent)}`);
    await page.close();
  }

  { // The restaurant: nothing heavy until asked, nothing real ever.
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
  }

  { // Old addresses still arrive somewhere.
    const page = await browser.newPage();
    await page.goto(BASE + "/system-lab");
    if (!page.url().endsWith("/what-we-do")) fail("redirect", `/system-lab went to ${page.url()}`);
    for (const p of ["/sitemap.xml", "/robots.txt", "/llms.txt", "/manifest.webmanifest", "/opengraph-image"]) {
      const r = await page.request.get(BASE + p);
      if (r.status() !== 200) fail("files", `${p} answered ${r.status()}`);
    }
    await page.close();
  }
  await browser.close();
  console.log("behaviour: done");
}

for (const job of jobs) {
  if (job === "behaviour") await behaviour();
  else if (SIZES[job]) await pages(job);
  else throw new Error(`Unknown job "${job}"`);
}
if (failures.size) {
  console.log(`\n${failures.size} to fix\n` + [...failures].map((f) => ` x ${f}`).join("\n"));
  process.exit(1);
}
console.log("\nAll clean.");
