const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { randomBytes } = require("crypto");
const verifyToken = require("../middleware/verifyToken");
const handle = require("../middleware/handle");
const { readChanges, toOwner } = require("../lib/cv");

const isText = (value) => typeof value === "string" && value.trim() !== "";

module.exports = function userRoute(store) {
  const router = express.Router();

  router.post(
    "/register",
    handle(async (req, res) => {
      const { userName, email, password } = req.body;
      if (![userName, email, password].every(isText)) {
        return res
          .status(400)
          .json({ message: "Username, email and password are required" });
      }
      if (password.length < 8) {
        return res
          .status(400)
          .json({ message: "Password must be at least 8 characters" });
      }

      const existingUser = await store.findByLogin({ email, userName });
      if (existingUser) {
        const taken = existingUser.email === email ? "Email" : "Username";
        return res.status(409).json({ message: `${taken} already exists` });
      }

      await store.create({
        userName,
        email,
        password: await bcrypt.hash(password, 10),
      });
      res.status(201).json({ message: "Account created, please log in" });
    })
  );

  router.post(
    "/login",
    handle(async (req, res) => {
      const { userName, password } = req.body;
      const user =
        isText(userName) && isText(password)
          ? await store.findByUserName(userName)
          : null;

      if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ message: "Invalid username or password" });
      }

      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET_KEY, {
        expiresIn: "1h",
      });
      res.json({ token });
    })
  );

  // Everything below works on the signed-in user from the token, never on an id sent by the browser.
  router.use(verifyToken);

  const sendUser = (res, user) =>
    user
      ? res.json(toOwner(user))
      : res.status(404).json({ message: "User not found" });

  router.get(
    "/me",
    handle(async (req, res) => sendUser(res, await store.findById(req.userId)))
  );

  router.put(
    "/me",
    handle(async (req, res) => {
      const { changes, error } = readChanges(req.body);
      if (error) return res.status(400).json({ message: error });
      sendUser(res, await store.update(req.userId, changes));
    })
  );

  router.post(
    "/share",
    handle(async (req, res) => {
      const user = await store.findById(req.userId);
      if (!user) return sendUser(res, null);
      sendUser(
        res,
        await store.update(req.userId, {
          // Sharing again keeps the same link and only changes the design.
          shareId: user.shareId || randomBytes(12).toString("base64url"),
          shareTemplate: String(req.body.template || "classic"),
        })
      );
    })
  );

  router.delete(
    "/share",
    handle(async (req, res) =>
      sendUser(res, await store.stopSharing(req.userId))
    )
  );

  return router;
};
