const { createProxyMiddleware } = require("http-proxy-middleware");

// In development the React server runs on 3000 and passes API calls to Express on 5000.
module.exports = function (app) {
  app.use("/api", createProxyMiddleware({ target: "http://localhost:5000" }));
};
