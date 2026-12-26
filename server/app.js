const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const userRoute = require("./routes/userRoute");
const publicRoute = require("./routes/publicRoute");

const CLIENT_BUILD = path.join(__dirname, "../client/build");

module.exports = function createApp({ store, demo = false }) {
  const app = express();

  app.use(cors());
  // Profile pictures are sent as base64 inside the JSON body, so the default 100 KB limit is too small.
  app.use(express.json({ limit: "5mb" }));

  app.get("/api/config", (req, res) => res.json({ demo }));
  app.use("/api/user", userRoute(store));
  app.use("/api/public", publicRoute(store));
  app.use("/api", (req, res) => res.status(404).json({ message: "Not found" }));

  // After "npm run build" in client/, this one server also serves the app.
  if (fs.existsSync(CLIENT_BUILD)) {
    app.use(express.static(CLIENT_BUILD));
    app.get("*", (req, res) =>
      res.sendFile(path.join(CLIENT_BUILD, "index.html"))
    );
  }

  // Express recognises an error handler by its four arguments.
  app.use((err, req, res, next) => {
    const status = err.status || 500;
    if (status >= 500) console.error(err);
    res
      .status(status)
      .json({ message: status >= 500 ? "Internal server error" : err.message });
  });

  return app;
};
