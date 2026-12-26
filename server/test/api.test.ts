import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import fs from "node:fs";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import os from "node:os";
import path from "node:path";
import { after, before, describe, test } from "node:test";
import { setTimeout as wait } from "node:timers/promises";
import mongoose from "mongoose";
import { cvSchema, type SavedCv } from "shared";
import createApp from "../app";
import { BillingError } from "../billing/billing";
import choosePayments, { testPayments, type Payments } from "../billing/payments";
import CvModel from "../models/CvModel";
import OrderModel from "../models/OrderModel";
import UserModel from "../models/UserModel";
import createMemoryStore from "../stores/memoryStore";
import mongoStore from "../stores/mongoStore";
import type { Store } from "../stores/types";

process.env.JWT_SECRET_KEY = "test-secret";

const asha = { userName: "asha", email: "asha@example.com", password: "correct-horse" };
const ravi = { userName: "ravi", email: "ravi@example.com", password: "battery-staple" };

// The same tests run against both stores, so the demo behaves like the real thing.
const setups: { name: string; open(): Promise<Store>; close(): Promise<void> }[] = [
  { name: "memory store", open: async () => createMemoryStore(), close: async () => {} },
];
if (process.env.TEST_MONGODB_URL) {
  setups.push({
    name: "MongoDB store",
    open: async () => {
      // A database name of its own, so a test run can never touch real accounts.
      await mongoose.connect(process.env.TEST_MONGODB_URL!, { dbName: "cv-builder-test" });
      for (const model of [UserModel, CvModel, OrderModel] as mongoose.Model<any>[]) {
        await model.init();
        await model.deleteMany({});
      }
      return mongoStore;
    },
    close: () => mongoose.disconnect(),
  });
}

const start = async (options: Parameters<typeof createApp>[0]) => {
  const server = createApp(options).listen(0);
  await new Promise((resolve) => server.once("listening", () => resolve(null)));
  return { server, base: `http://127.0.0.1:${(server.address() as AddressInfo).port}` };
};

for (const setup of setups) {
  describe(setup.name, () => {
    let server: Server;
    let base: string;
    let store: Store;
    let ashaToken: string;
    let raviToken: string;

    async function call(
      method: string,
      path: string,
      { body, token }: { body?: object; token?: string } = {}
    ) {
      const res = await fetch(`${base}/api${path}`, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: body && JSON.stringify(body),
      });
      return { status: res.status, body: (res.status === 204 ? null : await res.json()) as any };
    }
    const newCv = async (token: string, body: object = {}): Promise<SavedCv> =>
      (await call("POST", "/cvs", { token, body })).body;

    const givePro = async (userName: string, days = 30) => {
      const ownerId = String((await store.findByUserName(userName))!._id);
      const order = await store.createOrder({
        ownerId, pass: "month", days, amount: 900, currency: "USD", provider: "test",
      });
      await store.payOrder(String(order._id), new Date(Date.now() + days * 86_400_000));
    };
    const join = async (userName: string) => {
      const user = { userName, email: `${userName}@example.com`, password: "a-good-password" };
      await call("POST", "/user/register", { body: user });
      return (await call("POST", "/user/login", { body: user })).body.token as string;
    };

    before(async () => {
      store = await setup.open();
      ({ server, base } = await start({ store, payments: testPayments }));
    });
    after(async () => {
      server.close();
      await setup.close();
    });

    test("registers an account and stores a hash, not the password", async () => {
      for (const user of [asha, ravi]) {
        assert.equal((await call("POST", "/user/register", { body: user })).status, 201);
      }
      const saved = await store.findByUserName("asha");
      assert.notEqual(saved!.password, asha.password);
    });

    test("rejects taken names, short passwords and missing fields", async () => {
      const register = async (body: object) => {
        const res = await call("POST", "/user/register", { body });
        return [res.status, res.body.message];
      };
      assert.deepEqual(await register({ ...asha, userName: "new" }), [409, "Email already exists"]);
      assert.deepEqual(await register({ ...asha, email: "new@example.com" }), [409, "Username already exists"]);
      assert.equal((await register({ userName: "x", email: "x@example.com", password: "short" }))[0], 400);
      assert.equal((await register({ userName: "x" }))[0], 400);
    });

    test("logs in, and refuses a wrong password or a query object", async () => {
      const login = (body: object) => call("POST", "/user/login", { body });
      ashaToken = (await login(asha)).body.token;
      raviToken = (await login(ravi)).body.token;
      assert.ok(ashaToken && raviToken);
      await givePro("asha");
      await givePro("ravi");
      assert.equal((await login({ ...asha, password: "wrong-one" })).status, 401);
      assert.equal((await login({ userName: { $ne: null }, password: asha.password })).status, 401);
    });

    test("needs a valid token", async () => {
      assert.equal((await call("GET", "/cvs")).status, 401);
      assert.equal((await call("POST", "/cvs", { token: "nope", body: {} })).status, 401);
      for (const [method, path] of [
        ["GET", "/user/me"],
        ["PUT", "/user/password"],
        ["DELETE", "/user/me"],
        ["POST", "/billing/checkout"],
        ["GET", "/billing/orders/1"],
        ["POST", "/billing/orders/1/test-pay"],
      ]) {
        assert.equal((await call(method, path)).status, 401, `${method} ${path}`);
      }
    });

    test("creates, reads, saves and deletes a CV", async () => {
      const projects = [{ id: "one", title: "CV Builder", description: "Makes PDF CVs", years: "2023" }];
      const created = await call("POST", "/cvs", { token: ashaToken, body: { name: "Main" } });
      assert.equal(created.status, 201);
      assert.equal(created.body.template, "classic");
      const path = `/cvs/${created.body.id}`;

      const saved = await call("PUT", path, {
        token: ashaToken,
        body: { ...created.body, firstName: "Asha", projects },
      });
      const read = await call("GET", path, { token: ashaToken });
      for (const { status, body } of [saved, read]) {
        assert.equal(status, 200);
        assert.equal(body.firstName, "Asha");
        assert.deepEqual(body.projects, projects);
      }

      assert.equal((await call("DELETE", path, { token: ashaToken })).status, 204);
      assert.equal((await call("GET", path, { token: ashaToken })).status, 404);
      assert.equal((await call("DELETE", path, { token: ashaToken })).status, 404);
    });

    test("lists a user's own CVs, last changed first", async () => {
      const first = await newCv(ashaToken, { name: "First" });
      await wait(5);
      await newCv(ashaToken, { name: "Second" });
      await newCv(raviToken, { name: "Ravi's" });
      const names = async () =>
        (await call("GET", "/cvs", { token: ashaToken })).body.map((cv: SavedCv) => cv.name);
      assert.deepEqual(await names(), ["Second", "First"]);

      await wait(5);
      await call("PUT", `/cvs/${first.id}`, { token: ashaToken, body: { ...first, name: "First again" } });
      assert.deepEqual(await names(), ["First again", "Second"]);
    });

    test("accepts a picture larger than 100 KB and rejects the wrong types", async () => {
      const cv = await newCv(ashaToken);
      const put = async (body: object) =>
        (await call("PUT", `/cvs/${cv.id}`, { token: ashaToken, body })).status;
      assert.equal(await put({ image: `data:image/png;base64,${"A".repeat(400_000)}` }), 200);
      assert.equal(await put({ firstName: { $gt: "" } }), 400);
      assert.equal(await put({ skills: "React" }), 400);
      assert.equal(await put({ template: "unknown" }), 400);
      assert.equal(await put({ image: "https://example.com/track.png" }), 400);
    });

    test("cannot see, change, share or delete someone else's CV", async () => {
      const cv = await newCv(raviToken, { firstName: "Ravi" });
      const path = `/cvs/${cv.id}`;
      const token = ashaToken;
      assert.equal((await call("GET", path, { token })).status, 404);
      assert.equal((await call("PUT", path, { token, body: { firstName: "Changed" } })).status, 404);
      assert.equal((await call("POST", `${path}/share`, { token })).status, 404);
      assert.equal((await call("DELETE", path, { token })).status, 404);
      assert.equal((await call("GET", "/cvs/not-an-id", { token })).status, 404);

      const after = await call("GET", path, { token: raviToken });
      assert.equal(after.body.firstName, "Ravi");
      assert.equal(after.body.shareId, undefined);
    });

    test("ignores an owner or a share id sent by the browser", async () => {
      const ravis = await newCv(raviToken);
      const cv = await newCv(ashaToken, { ownerId: "ravi", id: ravis.id, shareId: "guessable" });
      assert.notEqual(cv.id, ravis.id);
      assert.equal(cv.shareId, undefined);
      assert.equal((await call("GET", "/public/cv/guessable")).status, 404);
    });

    test("shares one CV without private details, and stops sharing", async () => {
      const cv = await newCv(ashaToken, {
        name: "For Acme",
        jobAd: "Acme is hiring",
        template: "sidebar",
        email: asha.email,
        phone: "123",
        address: "Home",
      });
      const share = async () =>
        (await call("POST", `/cvs/${cv.id}/share`, { token: ashaToken })).body.shareId;
      const shareId = await share();
      assert.match(shareId, /^[\w-]{16}$/);
      assert.equal(await share(), shareId);

      const seen = await call("GET", `/public/cv/${shareId}`);
      assert.equal(seen.body.template, "sidebar");
      assert.equal(seen.body.email, asha.email);
      for (const field of ["phone", "address", "name", "jobAd"]) {
        assert.equal(seen.body[field], "", field);
      }
      for (const field of ["id", "_id", "ownerId", "password"]) {
        assert.equal(field in seen.body, false, field);
      }

      await call("DELETE", `/cvs/${cv.id}/share`, { token: ashaToken });
      assert.equal((await call("GET", `/public/cv/${shareId}`)).status, 404);
      assert.equal((await call("GET", "/public/cv/undefined")).status, 404);
    });

    test("the server enforces the free plan, and Pro lifts it", async () => {
      const token = await join("lena");
      const plan = async () => (await call("GET", "/user/me", { token })).body.plan;
      assert.equal(await plan(), "free");
      assert.equal((await call("POST", "/cvs", { token, body: { template: "modern" } })).status, 402);
      const cv = await newCv(token);
      assert.equal((await call("POST", "/cvs", { token, body: {} })).status, 402);

      const put = async (body: object) =>
        (await call("PUT", `/cvs/${cv.id}`, { token, body: { ...cv, ...body } })).status;
      const proOnly = [{ template: "executive" }, { accent: "#7a2237" }, { letter: { body: "Hello" } }];
      for (const body of proOnly) assert.equal(await put(body), 402, JSON.stringify(body));
      assert.equal(await put({ firstName: "Lena", template: "sidebar", font: "Roboto" }), 200);
      assert.equal((await call("POST", `/cvs/${cv.id}/share`, { token })).status, 402);

      await givePro("lena");
      assert.equal(await plan(), "pro");
      for (const body of proOnly) assert.equal(await put(body), 200, JSON.stringify(body));
      assert.equal((await call("POST", `/cvs/${cv.id}/share`, { token })).status, 200);
    });

    test("when Pro ends, nothing made with it is lost", async () => {
      const token = await join("omar");
      await givePro("omar", -1);
      const ownerId = String((await store.findByUserName("omar"))!._id);
      const made = await store.createCv(ownerId, cvSchema.parse({ template: "modern", accent: "#7a2237" }));
      await store.setShareId(ownerId, String(made._id), "omar-link");
      const path = `/cvs/${made._id}`;
      const cv = (await call("GET", path, { token })).body;
      assert.equal((await call("PUT", path, { token, body: { ...cv, firstName: "Omar" } })).status, 200);
      assert.equal((await call("PUT", path, { token, body: { ...cv, template: "split" } })).status, 402);
      assert.equal((await call("GET", "/public/cv/omar-link")).body.firstName, "Omar");
    });

    test("Pro keeps up to 30 CVs", async () => {
      const token = await join("many");
      await givePro("many");
      for (let count = 0; count < 30; count += 1) await newCv(token);
      assert.equal((await call("POST", "/cvs", { token, body: {} })).status, 409);
    });

    test("buying a pass gives Pro once, and a second pass adds to the first", async () => {
      const token = await join("nina");
      const buy = (pass: string) => call("POST", "/billing/checkout", { token, body: { pass, amount: 1 } });
      const daysLeft = async () => {
        const { proUntil } = (await call("GET", "/user/me", { token })).body;
        return proUntil ? Math.round((Date.parse(proUntil) - Date.now()) / 86_400_000) : 0;
      };
      assert.equal((await buy("forever")).status, 400);
      const id = (await buy("month")).body.url.split("/").pop();
      const order = (await call("GET", `/billing/orders/${id}`, { token })).body;
      assert.deepEqual(order, { id, days: 30, amount: 900, currency: "USD", status: "pending" });
      assert.equal(await daysLeft(), 0);

      const pay = (as: string, order = id) => call("POST", `/billing/orders/${order}/test-pay`, { token: as });
      assert.equal((await pay(raviToken)).status, 404);
      assert.equal((await call("GET", `/billing/orders/${id}`, { token: raviToken })).status, 404);
      assert.equal((await pay(token, "not-an-id")).status, 404);
      assert.equal((await pay(token)).status, 204);
      assert.equal(await daysLeft(), 30);
      await pay(token);
      assert.equal(await daysLeft(), 30);
      await pay(token, (await buy("year")).body.url.split("/").pop());
      assert.equal(await daysLeft(), 395);
    });

    test("a payment message needs a valid signature and the right amount", async () => {
      // A provider with the shape of a real one, signing with a shared secret.
      const sign = (text: string | Buffer) => createHmac("sha256", "secret").update(text).digest("hex");
      const signed: Payments = {
        name: "signed",
        createCheckout: async ({ order }) => ({ url: `https://pay.example/${order._id}` }),
        readWebhook: async (body, headers) => {
          if (headers["x-signature"] !== sign(body)) throw new BillingError(400, "Bad signature");
          return JSON.parse(String(body));
        },
      };
      const shop = await start({ store, payments: signed });
      try {
        const post = (path: string, body: string, headers: Record<string, string>) =>
          fetch(`${shop.base}/api/billing${path}`, { method: "POST", body, headers });
        const auth = { Authorization: `Bearer ${raviToken}`, "Content-Type": "application/json" };
        const { url } = (await (await post("/checkout", '{"pass":"year"}', auth)).json()) as { url: string };
        const orderId = url.split("/").pop()!;
        const status = async () => (await store.findOrder(orderId))!.status;
        const send = async (payment: object, signature?: string) => {
          const text = JSON.stringify(payment);
          return (await post("/webhook", text, { "x-signature": signature || sign(text) })).status;
        };
        const right = { orderId, amount: 2900, currency: "USD" };
        assert.equal(await send(right, "forged"), 400);
        assert.equal(await send({ ...right, amount: 1 }), 400);
        assert.equal(await send({ ...right, currency: "INR" }), 400);
        assert.equal((await post(`/orders/${orderId}/test-pay`, "{}", auth)).status, 404);
        assert.equal(await status(), "pending");
        assert.equal(await send(right), 200);
        assert.equal(await send(right), 200);
        assert.equal(await status(), "paid");
      } finally {
        shop.server.close();
      }
    });

    test("changes a password only with the current one", async () => {
      const token = await join("petra");
      const change = async (password: string, newPassword: string) =>
        (await call("PUT", "/user/password", { token, body: { password, newPassword } })).status;
      assert.equal(await change("wrong-one", "another-password"), 403);
      assert.equal(await change("a-good-password", "short"), 400);
      assert.equal(await change("a-good-password", "another-password"), 204);
      const login = async (password: string) =>
        (await call("POST", "/user/login", { body: { userName: "petra", password } })).status;
      assert.equal(await login("a-good-password"), 401);
      assert.equal(await login("another-password"), 200);
    });

    test("deletes an account together with its CVs and links", async () => {
      const token = await join("leo");
      await givePro("leo");
      const cv = await newCv(token);
      const { shareId } = (await call("POST", `/cvs/${cv.id}/share`, { token })).body;
      const leave = async (password: string) =>
        (await call("DELETE", "/user/me", { token, body: { password } })).status;
      assert.equal(await leave("wrong-one"), 403);
      assert.equal(await leave("a-good-password"), 204);
      assert.equal((await call("GET", `/public/cv/${shareId}`)).status, 404);
      assert.equal((await call("GET", "/user/me", { token })).status, 401);
      assert.equal((await call("POST", "/cvs", { token, body: {} })).status, 401);
      assert.ok((await call("GET", "/cvs", { token: raviToken })).body.length > 0);
    });

    // Last, because this address cannot log in afterwards.
    test("stops password guessing after ten wrong tries", async () => {
      const login = (password: string) =>
        call("POST", "/user/login", { body: { userName: "asha", password } });
      let tries = 0;
      while ((await login("wrong-one")).status === 401) tries += 1;
      assert.ok(tries <= 10, `${tries} tries`);
      assert.equal((await login(asha.password)).status, 429);
    });
  });
}

test("payments are off by default, and the test checkout is refused in production", () => {
  assert.equal(choosePayments({}), null);
  assert.equal(choosePayments({ PAYMENT_PROVIDER: "test" }), testPayments);
  assert.throws(() => choosePayments({ PAYMENT_PROVIDER: "test", NODE_ENV: "production" }));
  assert.throws(() => choosePayments({ PAYMENT_PROVIDER: "typo" }));
});

test("serves public pages, app pages, the sitemap and a real 404", async () => {
  const clientBuild = fs.mkdtempSync(path.join(os.tmpdir(), "cv-site-"));
  const write = (name: string, text: string) => fs.writeFileSync(path.join(clientBuild, name), text);
  write("app.html", "APP");
  write("home.html", 'HOME <link href="__SITE_URL__/">');
  write("pricing.html", "PRICING");
  write("pages.json", '[{"path":"/","file":"home.html"},{"path":"/pricing","file":"pricing.html"}]');
  const { server, base } = await start({
    store: createMemoryStore(),
    clientBuild,
    siteUrl: "https://cv.example",
    isHealthy: () => false,
  });
  const get = async (url: string) => {
    const res = await fetch(base + url, { redirect: "manual" });
    return { status: res.status, headers: res.headers, text: await res.text() };
  };
  try {
    const home = await get("/");
    assert.equal(home.text, 'HOME <link href="https://cv.example/">');
    assert.equal(home.headers.get("x-robots-tag"), null);
    assert.ok(home.headers.get("content-security-policy"));
    const slash = await get("/pricing/");
    assert.deepEqual([slash.status, slash.headers.get("location")], [301, "/pricing"]);

    for (const url of ["/login", "/dashboard", "/edit/abc", "/cv/abc"]) {
      const page = await get(url);
      assert.deepEqual([page.status, page.text], [200, "APP"], url);
      assert.equal(page.headers.get("x-robots-tag"), "noindex", url);
    }
    assert.equal((await get("/no-such-page")).status, 404);
    assert.equal((await get("/api/no-such-thing")).status, 404);
    assert.match((await get("/sitemap.xml")).text, /<loc>https:\/\/cv\.example\/pricing<\/loc>/);
    assert.match((await get("/robots.txt")).text, /Sitemap: https:\/\/cv\.example\/sitemap\.xml/);
    // The host stops sending visitors to a copy that has lost its database.
    assert.equal((await get("/api/health")).status, 503);
  } finally {
    server.close();
    fs.rmSync(clientBuild, { recursive: true });
  }
});
