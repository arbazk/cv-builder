// Runs the whole app without MongoDB or a .env file. Data lives in memory and resets on restart.
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import createApp from "../app";
import createMemoryStore from "../stores/memoryStore";
import { jobCv, mainCv } from "./sampleCvs";

const PORT = process.env.PORT || 3000;
process.env.JWT_SECRET_KEY = randomBytes(32).toString("hex");

async function start() {
  const store = createMemoryStore();
  const user = await store.createUser({
    userName: "demo",
    email: mainCv.email,
    password: await bcrypt.hash("demo1234", 10),
  });
  await store.createCv(String(user._id), jobCv);
  await store.createCv(String(user._id), mainCv);
  createApp({ store, demo: true })
    .listen(PORT, () => {
      console.log(`\nCV Builder demo is ready: http://localhost:${PORT}`);
      console.log("Username: demo   Password: demo1234   Stop: Ctrl + C\n");
    })
    .on("error", (err: NodeJS.ErrnoException) => {
      console.error(
        err.code === "EADDRINUSE"
          ? `Port ${PORT} is already in use. Close the other app, or set PORT to another number.`
          : err.message
      );
      process.exit(1);
    });
}

start();
