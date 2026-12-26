import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, describe, test } from "node:test";
import mongoose from "mongoose";
import createApp from "../app";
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
      await UserModel.init();
      await UserModel.deleteMany({});
      return mongoStore;
    },
    close: () => mongoose.disconnect(),
  });
}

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
      return { status: res.status, body: (await res.json()) as any };
    }

    before(async () => {
      store = await setup.open();
      server = createApp({ store }).listen(0);
      await new Promise((resolve) => server.once("listening", () => resolve(null)));
      base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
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
      assert.equal((await login({ ...asha, password: "wrong-one" })).status, 401);
      assert.equal((await login({ userName: { $ne: null }, password: asha.password })).status, 401);
    });

    test("needs a valid token", async () => {
      assert.equal((await call("GET", "/user/me")).status, 401);
      assert.equal((await call("PUT", "/user/me", { token: "nope", body: {} })).status, 401);
    });

    test("saves a CV and never returns the password", async () => {
      const projects = [{ title: "CV Builder", description: "Makes PDF CVs", years: "2023" }];
      const saved = await call("PUT", "/user/me", { token: ashaToken, body: { firstName: "Asha", projects } });
      const read = await call("GET", "/user/me", { token: ashaToken });
      for (const { status, body } of [saved, read]) {
        assert.equal(status, 200);
        assert.equal(body.firstName, "Asha");
        assert.deepEqual(body.projects, projects);
        assert.equal("password" in body, false);
      }
    });

    test("accepts a picture larger than 100 KB and rejects the wrong types", async () => {
      const put = (body: object) => call("PUT", "/user/me", { token: ashaToken, body });
      assert.equal((await put({ image: `data:image/png;base64,${"A".repeat(400_000)}` })).status, 200);
      assert.equal((await put({ firstName: { $gt: "" } })).status, 400);
      assert.equal((await put({ skills: "React" })).status, 400);
      assert.equal((await put({ image: "https://example.com/track.png" })).status, 400);
    });

    test("cannot change another account, a username or a password", async () => {
      const raviBefore = await store.findByUserName("ravi");
      await call("PUT", "/user/me", {
        token: ashaToken,
        body: { _id: raviBefore!._id, firstName: "Changed", userName: "admin", password: "x" },
      });
      const raviAfter = await store.findByUserName("ravi");
      assert.equal(raviAfter!.firstName, "");
      assert.equal(raviAfter!.password, raviBefore!.password);
      assert.equal(await store.findByUserName("admin"), null);
    });

    test("shares a CV without phone or address, and stops sharing", async () => {
      await call("PUT", "/user/me", { token: ashaToken, body: { email: asha.email, phone: "123", address: "Home" } });
      const shared = await call("POST", "/user/share", { token: ashaToken, body: { template: "sidebar" } });
      const { shareId } = shared.body;
      assert.match(shareId, /^[\w-]{16}$/);

      const again = await call("POST", "/user/share", { token: ashaToken, body: { template: "classic" } });
      assert.equal(again.body.shareId, shareId);

      const seen = await call("GET", `/public/cv/${shareId}`);
      assert.equal(seen.body.template, "classic");
      assert.equal(seen.body.cv.email, asha.email);
      for (const secret of ["phone", "address", "password", "userName", "_id"]) {
        assert.equal(secret in seen.body.cv, false, secret);
      }

      await call("DELETE", "/user/share", { token: ashaToken });
      assert.equal((await call("GET", `/public/cv/${shareId}`)).status, 404);
      assert.equal((await call("GET", "/public/cv/undefined")).status, 404);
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
