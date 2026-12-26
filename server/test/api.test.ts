import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, describe, test } from "node:test";
import { setTimeout as wait } from "node:timers/promises";
import mongoose from "mongoose";
import type { SavedCv } from "shared";
import createApp from "../app";
import CvModel from "../models/CvModel";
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
      for (const model of [UserModel, CvModel] as mongoose.Model<any>[]) {
        await model.init();
        await model.deleteMany({});
      }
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
      return { status: res.status, body: (res.status === 204 ? null : await res.json()) as any };
    }
    const newCv = async (token: string, body: object = {}): Promise<SavedCv> =>
      (await call("POST", "/cvs", { token, body })).body;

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
      assert.equal((await call("GET", "/cvs")).status, 401);
      assert.equal((await call("POST", "/cvs", { token: "nope", body: {} })).status, 401);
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
