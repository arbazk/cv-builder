// Uses the built app the way people do, in a real browser, against the demo server.
// Run "npm run build -w client" first, then "npm run e2e". Needs Edge on Windows or Chrome elsewhere.
// Add a word to run only the journeys with that word in their name.
// Set SHOTS to a folder to keep pictures and files of what the browser saw.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { chromium, type Browser, type BrowserContextOptions, type Locator, type Page } from "playwright-core";
import { sampleCv, templateIds, type Cv } from "shared";

const PORT = 3999;
const base = `http://localhost:${PORT}`;
const root = path.join(import.meta.dirname, "../..");
const shots = process.env.SHOTS;

let browser: Browser;
const problems = new Set<string>();

async function newPage(options: BrowserContextOptions = {}) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
  context.setDefaultTimeout(12_000);
  const page = await context.newPage();
  page.on("pageerror", (error) => problems.add(`page error: ${error.message}`));
  page.on("console", (entry) => {
    // The browser logs failed requests itself. Journeys that expect one check it on the page.
    if (entry.type() === "error" && !/Failed to load resource/.test(entry.text())) {
      problems.add(`console: ${entry.text().slice(0, 300)}`);
    }
  });
  return page;
}

const shot = (page: Page, name: string, fullPage = false) =>
  shots && page.screenshot({ path: path.join(shots, `${name}.png`), fullPage });
const keep = (name: string, data: Buffer) => shots && fs.writeFileSync(path.join(shots, name), data);
const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name, exact: true });
const design = (page: Page, name: string) =>
  page.getByRole("button", { name: new RegExp(`^${name}( Pro)?$`, "i") });
const tab = (page: Page, name: string) => page.getByRole("tab", { name, exact: true }).click();
const cvOn = (page: Page) => page.locator(".paper .cv");
const nameOn = (page: Page) => page.locator(".paper .cv-name");
const saved = (page: Page) => page.locator(".save-status", { hasText: /^Saved$/ }).waitFor();
const hasClass = async (cv: Locator, name: string) =>
  assert.match((await cv.getAttribute("class")) || "", new RegExp(`cv-${name}`));

const fits = async (page: Page) =>
  assert.ok(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
    `${page.url()} is wider than the window`
  );

const api = <Body>(page: Page, method: string, url: string, body?: object) =>
  page.evaluate(
    async ([method, url, body]) => {
      const res = await fetch(`/api${url}`, {
        method: method as string,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.token}` },
        body: body && JSON.stringify(body),
      });
      return { status: res.status, body: await res.json() };
    },
    [method, url, body]
  ) as Promise<{ status: number; body: Body }>;

async function openDemo(options?: BrowserContextOptions) {
  const page = await newPage(options);
  await page.goto(`${base}/login`);
  await button(page, "Open the demo account").click();
  await page.getByRole("heading", { name: "Your CVs" }).waitFor();
  return page;
}
async function register(name: string) {
  const page = await newPage();
  await page.goto(`${base}/register`);
  await page.getByLabel("Username").fill(name);
  await page.getByLabel("Email").fill(`${name}@example.com`);
  await page.getByLabel("Password", { exact: true }).fill("a-good-password");
  await page.getByLabel("Confirm password").fill("a-good-password");
  await button(page, "Create account").click();
  await page.getByRole("heading", { name: "Make your first CV" }).waitFor();
  return page;
}
async function openCv(page: Page, cv: Partial<Omit<Cv, "experience">> & { experience?: object[] }) {
  const { status, body } = await api<{ id: string }>(page, "POST", "/cvs", cv);
  assert.equal(status, 201);
  await page.goto(`${base}/edit/${body.id}`);
  await page.getByLabel("First name").waitFor();
  return body.id;
}
async function download(page: Page, start: () => Promise<void>) {
  const [file] = await Promise.all([page.waitForEvent("download", { timeout: 40_000 }), start()]);
  const data = fs.readFileSync(await file.path());
  return { name: file.suggestedFilename(), data };
}
const downloadAs = (page: Page, format: RegExp) =>
  download(page, async () => {
    await button(page, "Other formats").click();
    await page.getByRole("menuitem", { name: format }).click();
  });
const pagesIn = (pdf: Buffer) => (pdf.toString("latin1").match(/\/Type\s*\/Page(?!s)/g) || []).length;

const longExperience = Array.from({ length: 14 }, (_, index) => ({
  role: `Engineer ${index + 1}`,
  company: `Company ${index + 1}`,
  years: "2020 - 2021",
  description: "Built three services.\nReduced cost by a fifth.\nTrained four people.",
}));

const journeys: Record<string, () => Promise<void>> = {
  async "live preview with every key, autosave and undo"() {
    const page = await register("typing");
    await design(page, "Classic").click();
    const first = page.getByLabel("First name");
    await first.click();
    let typed = "";
    for (const letter of "Zoë Ann") {
      await page.keyboard.insertText(letter);
      typed += letter;
      assert.equal(await nameOn(page).textContent(), typed);
    }
    await page.getByLabel("Last name").fill("Müller");
    await page.getByLabel("Job title").fill("Welder");
    await tab(page, "Work");
    await page.getByRole("button", { name: /Add experience/ }).click();
    await page.getByLabel("Company").fill("Steelworks");
    await page.getByLabel("What you did").fill("Built 12 bridges\nTrained 4 people");
    const points = cvOn(page).locator(".cv-entry li");
    assert.equal(await points.count(), 2);
    await saved(page);
    await shot(page, "editor-new");

    await page.keyboard.press("Control+z");
    assert.equal(await points.count(), 0);
    await page.keyboard.press("Control+y");
    assert.equal(await points.count(), 2);
    await saved(page);
    await page.reload();
    await nameOn(page).waitFor();
    assert.equal(await nameOn(page).textContent(), "Zoë Ann Müller");
    assert.match(await cvOn(page).innerText(), /Welder[\s\S]*Built 12 bridges/);

    // Leaving right after typing must not lose the last words.
    await page.getByLabel("Mobile number").fill("555 0101");
    await page.getByRole("link", { name: "CV Builder" }).click();
    await page.getByRole("link", { name: /My CV/ }).click();
    await page.getByLabel("Mobile number").waitFor();
    assert.equal(await page.getByLabel("Mobile number").inputValue(), "555 0101");
  },

  async "saving survives a lost connection"() {
    const page = await openDemo();
    await openCv(page, { name: "Offline" });
    await page.context().setOffline(true);
    await page.getByLabel("First name").fill("Typed offline");
    await page.getByText("Not saved").waitFor();
    await page.context().setOffline(false);
    await button(page, "Try again").click();
    await saved(page);
    await page.reload();
    await page.getByLabel("First name").waitFor();
    assert.equal(await page.getByLabel("First name").inputValue(), "Typed offline");
  },

  async "design, colour, size and hidden sections"() {
    const page = await openDemo();
    await openCv(page, { ...sampleCv, name: "Looks", template: "classic" });
    assert.equal(await page.locator(".view-switch").isVisible(), false);
    await tab(page, "Design");
    for (const id of templateIds) {
      await design(page, id).click();
      await hasClass(cvOn(page), id);
      // On one line. A broken header squeezes the name into a tall, thin column.
      const height = await nameOn(page).evaluate((element) => element.getBoundingClientRect().height);
      assert.ok(height < 70, `${id}: the name is ${height}px high`);
      if (shots) await page.locator(".paper").screenshot({ path: path.join(shots, `design-${id}.png`) });
    }
    await page.getByRole("radio", { name: "Burgundy" }).check();
    const look = () => page.locator(".paper .cv-look").getAttribute("style");
    assert.match((await look())!, /--accent: ?#7a2237/);
    await page.getByText("Large", { exact: true }).click();
    assert.match((await look())!, /--text-size: ?15px/);
    await page.getByRole("switch", { name: "Show Projects" }).click();
    assert.doesNotMatch(await cvOn(page).innerText(), /Recipe planner/);
    await shot(page, "editor-design");
    await saved(page);
    await page.reload();
    await nameOn(page).waitFor();
    assert.doesNotMatch(await cvOn(page).innerText(), /Recipe planner/);
    assert.match((await look())!, /#7a2237/);
  },

  async "check, job match and cover letter"() {
    const page = await openDemo();
    await openCv(page, { name: "Tools", firstName: "Ana", skills: [{ id: "a", name: "React", level: "" }] });
    await tab(page, "Check");
    await page.getByText("Add your first and last name.").waitFor();
    assert.match(await page.locator(".check pre").innerText(), /^Ana[\s\S]*React/);
    await tab(page, "Match a job");
    await page.locator(".job-match textarea").fill("We use React, Docker and AWS.");
    await page.locator(".match-result").waitFor();
    await shot(page, "job-match");

    await tab(page, "Cover letter");
    await page.getByLabel("Company", { exact: true }).fill("Acme");
    await page.getByLabel("Letter", { exact: true }).fill("First.\n\nSecond.");
    const text = await cvOn(page).innerText();
    assert.match(text, /Dear Hiring Manager,\s+First\.\s+Second\.\s+Kind regards,\s+Ana/);
    assert.doesNotMatch(text, /React/);
    await saved(page);
    await shot(page, "letter");
    const letter = await download(page, () => button(page, /Download PDF/).click());
    assert.equal(letter.name, "Ana cover letter.pdf");
    keep("letter.pdf", letter.data);
    // The check reads the CV again, not the letter that was just on the page.
    await tab(page, "Check");
    await page.locator(".check pre", { hasText: "React" }).waitFor();
    assert.doesNotMatch(await page.locator(".check pre").innerText(), /Dear/);
  },

  async "a picture is cut and shown"() {
    const page = await openDemo();
    await openCv(page, { ...sampleCv, name: "Photo", template: "modern" });
    await page
      .locator(".photo-input input[type=file]")
      .setInputFiles(path.join(root, "client/public/icons8-resume-96.png"));
    await page.locator(".paper img.cv-photo").waitFor();
    await saved(page);
    await tab(page, "Design");
    for (const id of templateIds) {
      await design(page, id).click();
      await hasClass(cvOn(page), id);
      const [photo, name] = await Promise.all([
        page.locator(".paper img.cv-photo").boundingBox(),
        nameOn(page).evaluate((element) => {
          const range = document.createRange();
          range.selectNodeContents(element);
          const { x, y, width, height } = range.getBoundingClientRect();
          return { x, y, width, height };
        }),
      ]);
      const apart =
        photo!.x >= name.x + name.width || name.x >= photo!.x + photo!.width ||
        photo!.y >= name.y + name.height || name.y >= photo!.y + photo!.height;
      assert.ok(apart, `${id}: the picture covers the name`);
      if (shots) await page.locator(".paper").screenshot({ path: path.join(shots, `photo-${id}.png`) });
    }
  },

  async "Word, plain text and backup"() {
    const page = await openDemo();
    await openCv(page, { ...sampleCv, name: "Files" });
    const word = await downloadAs(page, /Word file/);
    keep(word.name, word.data);
    assert.equal(word.name, "Maya Fernandes CV.docx");
    assert.equal(word.data.subarray(0, 2).toString(), "PK");
    assert.match((await downloadAs(page, /Plain text/)).data.toString(), /EXPERIENCE\nFront-end developer \| Sample/);
    const backup = await downloadAs(page, /Backup/);
    await page.goto(`${base}/dashboard`);
    await page.getByRole("heading", { name: "Your CVs" }).waitFor();
    const input = page.getByLabel("Backup file");
    await input.setInputFiles({ name: "x.json", mimeType: "application/json", buffer: Buffer.from("{}") });
    await page.getByText("This is not a CV Builder backup file").waitFor();
    await input.setInputFiles({ name: "b.json", mimeType: "application/json", buffer: backup.data });
    await nameOn(page).waitFor();
    assert.equal(await nameOn(page).textContent(), "Maya Fernandes");
  },

  async "sharing leaves out private details"() {
    const owner = await openDemo();
    await openCv(owner, {
      name: "Shared one",
      firstName: "Lea",
      phone: "555-SECRET",
      address: "Hidden Street",
      template: "ledger",
      letter: { ...sampleCv.letter, body: "Private words" },
    });
    await button(owner, /Share$/).click();
    await button(owner, "Create link").click();
    const link = await owner.getByLabel("Share link").inputValue();
    const visitor = await newPage();
    await visitor.goto(link);
    await visitor.getByRole("heading", { name: "Lea" }).waitFor();
    const { body } = await api<Cv>(visitor, "GET", `/public/cv/${link.split("/").pop()}`);
    assert.doesNotMatch(JSON.stringify(body), /SECRET|Hidden Street|Private words|Shared one/);
    await button(owner, "Stop sharing").click();
    await button(owner, "Create link").waitFor();
    await visitor.reload();
    await visitor.getByText("Ask the owner for a new link.").waitFor();
  },

  async "copy and delete a CV"() {
    const page = await openDemo();
    await openCv(page, { name: "Copy me", firstName: "Uma" });
    await page.goto(`${base}/dashboard`);
    const card = page.locator(".cv-card", { hasText: "Copy me" });
    await card.getByRole("button", { name: /Copy for a job/ }).click();
    await page.getByLabel("Company or job").fill("New place");
    await button(page, "Make the copy").click();
    await nameOn(page).waitFor();
    assert.equal(await nameOn(page).textContent(), "Uma");
    await page.goto(`${base}/dashboard`);
    await button(page, "Delete New place").click();
    await button(page, "Delete").click();
    await button(page, "Delete New place").waitFor({ state: "detached" });
    assert.equal(await card.count(), 1);
    await shot(page, "dashboard");
  },

  async "the paywall, and buying Pro"() {
    const page = await register("buyer");
    await shot(page, "dashboard-free");
    await button(page, "Start from an example").click();
    await nameOn(page).waitFor();
    const notNow = async (title: string) => {
      await page.getByText(title).waitFor();
      await button(page, "Not now").click();
      await page.getByText(title).waitFor({ state: "hidden" });
    };
    await button(page, /Share/).click();
    await notNow("A share link is part of Pro");
    await button(page, "Other formats").click();
    await page.getByRole("menuitem", { name: /Word file/ }).click();
    await notNow("The Word file is part of Pro");
    await tab(page, "Cover letter");
    await button(page, "Unlock cover letters").click();
    await notNow("The cover letter is part of Pro");
    await tab(page, "Design");
    await design(page, "Banner").click();
    await hasClass(cvOn(page), "banner");
    await design(page, "Modern").click();
    await page.getByText("The Modern design is part of Pro").waitFor();
    await shot(page, "paywall");
    await hasClass(cvOn(page), "banner");
    // The free PDF works.
    await button(page, "Not now").click();
    await download(page, () => button(page, /Download PDF/).click());
    await saved(page);

    await page.getByRole("link", { name: "CV Builder" }).click();
    await button(page, "Start from an example").click();
    await page.getByText("More than one CV is part of Pro").waitFor();
    await button(page, "See the passes").click();
    await button(page, "Get the 30-day pass").waitFor();
    await shot(page, "pricing");
    await button(page, "Get the 30-day pass").click();
    await page.getByText("no money moves").waitFor();
    await shot(page, "test-checkout");
    await button(page, "Pay with test money").click();
    await page.getByText("Payment received. Pro is on.").waitFor();
    await shot(page, "settings");
    await page.getByRole("link", { name: "CV Builder" }).click();
    await page.getByRole("link", { name: /Example CV/ }).click();
    await tab(page, "Design");
    await design(page, "Modern").click();
    await hasClass(cvOn(page), "modern");
    await saved(page);
  },

  async "a visitor who wants to buy comes back to the prices"() {
    const page = await newPage();
    await page.goto(`${base}/pricing`);
    await button(page, "Get the 1-year pass").click();
    await page.getByLabel("Username").fill("visitor");
    await page.getByLabel("Email").fill("visitor@example.com");
    await page.getByLabel("Password", { exact: true }).fill("a-good-password");
    await page.getByLabel("Confirm password").fill("a-good-password");
    await button(page, "Create account").click();
    await button(page, "Get the 1-year pass").click();
    await page.getByText("$29").waitFor();
  },

  async "password, logging in again and deleting the account"() {
    const page = await register("leaver");
    await page.getByRole("link", { name: "Account" }).click();
    await page.getByLabel("Current password").fill("wrong-password");
    await page.getByLabel("New password").fill("another-password");
    await button(page, "Change password").click();
    await page.getByText("Your current password is not right").waitFor();
    await page.getByLabel("Current password").fill("a-good-password");
    await button(page, "Change password").click();
    await page.getByText("Password changed").waitFor();
    await button(page, "Log out").click();
    await button(page, "Log in").waitFor();
    const logIn = async () => {
      await page.getByLabel("Username").fill("leaver");
      await page.getByLabel("Password").fill("another-password");
      await button(page, "Log in").click();
    };
    await page.goto(`${base}/settings`);
    await logIn();
    await page.getByRole("heading", { name: "Account", exact: true }).waitFor();
    await button(page, "Delete account").click();
    await page.getByLabel("Your password").fill("another-password");
    await button(page, "Delete everything").click();
    await page.getByRole("heading", { name: /Write your CV/ }).waitFor();
    await page.goto(`${base}/login`);
    await logIn();
    await page.getByText("Invalid username or password").waitFor();
  },

  async "public pages work without JavaScript and are ready for search engines"() {
    const page = await newPage({ javaScriptEnabled: false });
    const sitemap = await (await page.request.get(`${base}/sitemap.xml`)).text();
    const addresses = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
    assert.ok(addresses.length >= 15);
    const checked = new Set<string>();
    for (const address of addresses) {
      const response = await page.goto(address);
      assert.equal(response?.status(), 200, address);
      assert.equal(await page.locator("h1").count(), 1, `${address} needs one h1`);
      assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), address);
      assert.equal(await page.locator('meta[name="description"]').count(), 1, address);
      assert.equal(await page.locator('meta[name="robots"]').count(), 0, address);
      for (const data of await page.locator('script[type="application/ld+json"]').allTextContents()) {
        assert.equal(JSON.parse(data)["@context"], "https://schema.org");
      }
      const links = await page.locator("a[href^='/']").evaluateAll((all) => all.map((a) => a.getAttribute("href")!));
      for (const link of links.filter((link) => !checked.has(link))) {
        checked.add(link);
        assert.equal((await page.request.get(base + link)).status(), 200, `${address} links to ${link}`);
      }
    }
    assert.equal((await page.request.get(`${base}/share-image.png`)).status(), 200);
  },

  async "public pages at desktop size"() {
    const page = await newPage();
    await page.goto(base);
    await button(page, "Executive").click();
    await hasClass(page.locator(".hero-cv .cv"), "executive");
    await button(page, "Modern").click();
    await shot(page, "home", true);
    for (const url of ["/templates", "/templates/split", "/pricing", "/guides/ats-friendly-cv"]) {
      await page.goto(base + url);
      await page.waitForLoadState("networkidle");
      await shot(page, `site${url.replaceAll("/", "-")}`, true);
    }
    assert.equal((await page.goto(`${base}/no-such-page`))?.status(), 404);
    await page.getByText("This page does not exist").waitFor();
  },

  async "phone size"() {
    const phone = { viewport: { width: 375, height: 760 }, hasTouch: true, isMobile: true };
    const visitor = await newPage(phone);
    for (const url of ["/", "/templates", "/templates/modern", "/pricing", "/guides/how-to-write-a-cv", "/login"]) {
      await visitor.goto(base + url);
      await visitor.locator("h1").first().waitFor();
      await fits(visitor);
      await shot(visitor, `phone${url.replaceAll("/", "-")}`);
    }
    const page = await openDemo(phone);
    await fits(page);
    await shot(page, "phone-dashboard");
    await openCv(page, { ...sampleCv, name: "Phone", experience: longExperience });
    await fits(page);
    await page.getByLabel("First name").fill("Mobile");
    await shot(page, "phone-edit");
    // The PDF is a copy of the page, so it must also work while the page is out of sight.
    const { data } = await download(page, () => button(page, /Download PDF/).click());
    keep("phone.pdf", data);
    assert.ok(pagesIn(data) >= 2);
    await page.locator(".view-switch").getByText("Preview").click();
    assert.match((await nameOn(page).innerText())!, /^Mobile/);
    const paper = (await page.locator(".paper").boundingBox())!;
    assert.ok(paper.width <= 375, `the page is ${paper.width}px wide`);
    await fits(page);
    await shot(page, "phone-preview");
  },
};

// The PDF, the printed CV and the preview have the same pages, for a short and a long CV.
for (const template of templateIds) {
  journeys[`PDF of ${template}`] = async () => {
    const page = await openDemo();
    for (const [kind, experience] of [["short", sampleCv.experience], ["long", longExperience]] as const) {
      await openCv(page, { ...sampleCv, name: kind, template, experience });
      const { name, data } = await download(page, () => button(page, /Download PDF/).click());
      keep(`${template}-${kind}.pdf`, data);
      assert.equal(name, "Maya Fernandes CV.pdf");
      assert.match(data.toString("latin1"), /\/ToUnicode/, "the PDF must hold real text");
      const shown = (await page.locator(".paper .page-line").count()) + 1;
      assert.equal(pagesIn(data), shown, `${kind}: the PDF and the preview differ`);
      const printed = await page.pdf({ preferCSSPageSize: true, printBackground: true });
      keep(`${template}-${kind}-printed.pdf`, printed);
      assert.equal(pagesIn(printed), shown, `${kind}: the printed CV and the preview differ`);
      if (kind === "short") assert.equal(shown, 1);
      else assert.ok(shown >= 2 && shown <= 3, `the long CV has ${shown} pages`);
    }
  };
}

async function startServer() {
  const server = spawn(process.execPath, ["--import", "tsx", "server/demo/index.ts"], {
    cwd: root,
    env: { ...process.env, PORT: String(PORT) },
    stdio: ["ignore", "pipe", "inherit"],
  });
  await new Promise<void>((resolve, reject) => {
    server.stdout.on("data", (text) => String(text).includes("ready") && resolve());
    server.once("exit", () => reject(new Error("The demo server did not start")));
  });
  return server;
}

if (shots) fs.mkdirSync(shots, { recursive: true });
const waiting = Object.entries(journeys).filter(([name]) => !process.argv[2] || name.includes(process.argv[2]));
const total = waiting.length;
let failed = 0;
const server = await startServer();
try {
  browser = await chromium.launch({ channel: process.platform === "win32" ? "msedge" : "chrome" });
  // Journeys do not depend on each other, so a few run side by side.
  const worker = async () => {
    for (let next = waiting.shift(); next; next = waiting.shift()) {
      const [name, run] = next;
      const from = Date.now();
      try {
        await run();
        console.log(`ok    ${name} (${((Date.now() - from) / 1000).toFixed(1)}s)`);
      } catch (error) {
        failed += 1;
        console.log(`FAIL  ${name}\n${(error as Error).stack?.split("\n").slice(0, 14).join("\n")}`);
      }
    }
  };
  const workers = Math.min(6, Math.max(2, os.availableParallelism() - 2));
  await Promise.all(Array.from({ length: workers }, worker));
  await browser.close();
} finally {
  server.kill();
}
for (const problem of problems) console.log(`PROBLEM  ${problem}`);
console.log(`${total - failed} of ${total} journeys passed, ${problems.size} browser problems`);
process.exitCode = failed || problems.size || !total ? 1 : 0;
