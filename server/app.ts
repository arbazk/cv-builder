import path from "node:path";
import compression from "compression";
import express, { type ErrorRequestHandler } from "express";
import helmet from "helmet";
import createBilling from "./billing/billing";
import type { Payments } from "./billing/payments";
import billingRoute from "./routes/billingRoute";
import cvRoute from "./routes/cvRoute";
import publicRoute from "./routes/publicRoute";
import userRoute from "./routes/userRoute";
import serveSite from "./serveSite";
import type { Store } from "./stores/types";

const CLIENT_BUILD = path.join(import.meta.dirname, "../client/build");

type Options = {
  store: Store;
  // null: the site runs, and nothing is for sale.
  payments?: Payments | null;
  demo?: boolean;
  siteUrl?: string;
  clientBuild?: string;
  // How many proxies stand in front of the server. Without it, every visitor behind the host's
  // proxy seems to have the same address, and one person's wrong passwords block everyone.
  trustProxy?: number;
  isHealthy?: () => boolean;
};

export default function createApp({
  store,
  payments = null,
  demo = false,
  siteUrl = "http://localhost:3000",
  clientBuild = CLIENT_BUILD,
  trustProxy = 0,
  isHealthy = () => true,
}: Options) {
  const app = express();
  const billing = createBilling(store, payments);

  app.set("trust proxy", trustProxy);
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          // Ant Design and the designs set styles from JavaScript.
          "style-src": ["'self'", "'unsafe-inline'"],
          "font-src": ["'self'"],
          "img-src": ["'self'", "data:", "blob:"],
          // The host adds HTTPS. Forcing it here would break http://localhost.
          "upgrade-insecure-requests": null,
        },
      },
    })
  );
  app.use(compression());

  // For the host, to see whether this copy of the server can take visitors.
  app.get("/api/health", (_req, res) => {
    res.status(isHealthy() ? 200 : 503).json({ ok: isHealthy() });
  });

  app.use("/api/billing/webhook", express.raw({ type: () => true, limit: "1mb" }));
  // Profile pictures are sent as base64 inside the JSON body, so the default 100 KB limit is too small.
  app.use(express.json({ limit: "5mb" }));

  app.get("/api/config", (_req, res) => {
    res.json({ demo, provider: billing.provider, passes: billing.passes });
  });
  app.use("/api/user", userRoute(store, billing));
  app.use("/api/cvs", cvRoute(store, billing));
  app.use("/api/billing", billingRoute(billing));
  app.use("/api/public", publicRoute(store));
  app.use("/api", (_req, res) => {
    res.status(404).json({ message: "Not found" });
  });

  // After "npm run build" in client/, this one server also serves the app.
  serveSite(app, clientBuild, siteUrl);

  // Express recognises an error handler by its four arguments.
  const onError: ErrorRequestHandler = (err, _req, res, _next) => {
    const status: number = err.status || 500;
    if (status === 500) console.error(err);
    res.status(status).json({ message: status === 500 ? "Internal server error" : err.message });
  };
  app.use(onError);

  return app;
}
