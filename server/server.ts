import "dotenv/config";
import mongoose from "mongoose";
import createApp from "./app";
import choosePayments from "./billing/payments";
import mongoStore from "./stores/mongoStore";

const { MONGODB_URL, JWT_SECRET_KEY, NODE_ENV, APP_URL, TRUST_PROXY = 0, PORT = 5000 } = process.env;

async function start() {
  if (!MONGODB_URL || !JWT_SECRET_KEY) {
    throw new Error(
      "MONGODB_URL and JWT_SECRET_KEY must be set. Copy .env.example to .env and fill them in."
    );
  }
  if (NODE_ENV === "production") {
    if (JWT_SECRET_KEY.length < 32) {
      throw new Error("JWT_SECRET_KEY must have at least 32 characters in production");
    }
    if (!/^https:\/\/[^/]+$/.test(APP_URL || "")) {
      throw new Error("APP_URL must be the address of the site, such as https://example.com");
    }
  }
  const payments = choosePayments(process.env);
  await mongoose.connect(MONGODB_URL, { serverSelectionTimeoutMS: 10000 });

  const server = createApp({
    store: mongoStore,
    payments,
    siteUrl: APP_URL,
    trustProxy: Number(TRUST_PROXY),
    isHealthy: () => mongoose.connection.readyState === mongoose.ConnectionStates.connected,
  }).listen(PORT, () => console.log(`Server is running on port ${PORT}`));

  // Hosts send SIGTERM before they replace a copy of the app. Finish the open requests first.
  process.once("SIGTERM", () => {
    server.close(() => mongoose.disconnect().finally(() => process.exit(0)));
    setTimeout(() => process.exit(1), 10_000).unref();
  });
}

start().catch((err: Error) => {
  console.error(err.message);
  process.exit(1);
});
