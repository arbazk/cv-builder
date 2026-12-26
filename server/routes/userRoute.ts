import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { Router, type Response } from "express";
import { rateLimit } from "express-rate-limit";
import jwt from "jsonwebtoken";
import { cvSchema, emptyCv } from "shared";
import handle from "../middleware/handle";
import verifyToken, { userIdOf } from "../middleware/verifyToken";
import type { Store, User } from "../stores/types";

// What the owner gets back: everything except the password hash.
function toOwner({ password: _password, ...user }: User) {
  return user;
}

const isText = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";

export default function userRoute(store: Store) {
  const router = Router();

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
        ...emptyCv,
        userName,
        email,
        password: await bcrypt.hash(password, 10),
      });
      res.status(201).json({ message: "Account created, please log in" });
    })
  );

  // Ten wrong passwords in 15 minutes from one address, then wait. A correct login does not count.
  const slowDownGuessing = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many tries, please wait 15 minutes" },
  });

  router.post(
    "/login",
    slowDownGuessing,
    handle(async (req, res) => {
      const { userName, password } = req.body;
      const user =
        isText(userName) && isText(password)
          ? await store.findByUserName(userName)
          : null;

      if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ message: "Invalid username or password" });
      }

      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET_KEY!, {
        expiresIn: "1h",
      });
      res.json({ token });
    })
  );

  // Everything below works on the signed-in user from the token, never on an id sent by the browser.
  router.use(verifyToken);

  const sendUser = (res: Response, user: User | null) =>
    user
      ? res.json(toOwner(user))
      : res.status(404).json({ message: "User not found" });

  router.get(
    "/me",
    handle(async (_req, res) => sendUser(res, await store.findById(userIdOf(res))))
  );

  router.put(
    "/me",
    handle(async (req, res) => {
      // The schema drops every field it does not know, such as a password or another user's id.
      const result = cvSchema.safeParse(req.body);
      if (!result.success) {
        const [{ path, message }] = result.error.issues;
        return res.status(400).json({ message: `${path.join(" ")}: ${message}` });
      }
      sendUser(res, await store.update(userIdOf(res), result.data));
    })
  );

  router.post(
    "/share",
    handle(async (req, res) => {
      const user = await store.findById(userIdOf(res));
      if (!user) return sendUser(res, null);
      sendUser(
        res,
        await store.update(userIdOf(res), {
          // Sharing again keeps the same link and only changes the design.
          shareId: user.shareId || randomBytes(12).toString("base64url"),
          shareTemplate: String(req.body.template || "classic"),
        })
      );
    })
  );

  router.delete(
    "/share",
    handle(async (_req, res) =>
      sendUser(res, await store.stopSharing(userIdOf(res)))
    )
  );

  return router;
}
