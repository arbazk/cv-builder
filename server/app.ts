import fs from "node:fs";
import path from "node:path";
import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import cvRoute from "./routes/cvRoute";
import publicRoute from "./routes/publicRoute";
import userRoute from "./routes/userRoute";
import type { Store } from "./stores/types";

const CLIENT_BUILD = path.join(import.meta.dirname, "../client/build");

export default function createApp({ store, demo = false }: { store: Store; demo?: boolean }) {
  const app = express();

  app.use(cors());
  // Profile pictures are sent as base64 inside the JSON body, so the default 100 KB limit is too small.
  app.use(express.json({ limit: "5mb" }));

  app.get("/api/config", (_req, res) => {
    res.json({ demo });
  });
  app.use("/api/user", userRoute(store));
  app.use("/api/cvs", cvRoute(store));
  app.use("/api/public", publicRoute(store));
  app.use("/api", (_req, res) => {
    res.status(404).json({ message: "Not found" });
  });

  // After "npm run build" in client/, this one server also serves the app.
  if (fs.existsSync(CLIENT_BUILD)) {
    app.use(express.static(CLIENT_BUILD));
    app.get("*", (_req, res) => res.sendFile(path.join(CLIENT_BUILD, "index.html")));
  }

  // Express recognises an error handler by its four arguments.
  const onError: ErrorRequestHandler = (err, _req, res, _next) => {
    const status: number = err.status || 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ message: status >= 500 ? "Internal server error" : err.message });
  };
  app.use(onError);

  return app;
}
