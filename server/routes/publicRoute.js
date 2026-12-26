const express = require("express");
const handle = require("../middleware/handle");
const { toPublic } = require("../lib/cv");

module.exports = function publicRoute(store) {
  const router = express.Router();

  router.get(
    "/cv/:shareId",
    handle(async (req, res) => {
      const user = await store.findByShareId(req.params.shareId);
      if (!user) {
        return res.status(404).json({ message: "This CV is not shared" });
      }
      res.json(toPublic(user));
    })
  );

  return router;
};
