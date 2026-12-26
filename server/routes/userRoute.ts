import bcrypt from "bcryptjs";
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import jwt from "jsonwebtoken";
import handle from "../middleware/handle";
import type { Store } from "../stores/types";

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

      await store.createUser({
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
        expiresIn: "12h",
      });
      res.json({ token, userName: user.userName });
    })
  );

  return router;
}
