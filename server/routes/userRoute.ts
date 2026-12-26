import bcrypt from "bcryptjs";
import { Router, type Request, type Response } from "express";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";
import jwt from "jsonwebtoken";
import type { Account } from "shared";
import type { Billing } from "../billing/billing";
import handle from "../middleware/handle";
import verifyToken, { userIdOf } from "../middleware/verifyToken";
import type { Store } from "../stores/types";

const isText = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";

export default function userRoute(store: Store, billing: Billing) {
  const router = Router();

  // Ten wrong passwords in 15 minutes, then wait. A correct one does not count. The counts live
  // in memory, so each copy of the server has its own.
  const slowDownGuessing = (keyOf: (req: Request, res: Response) => string) =>
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 10,
      skipSuccessfulRequests: true,
      standardHeaders: true,
      legacyHeaders: false,
      keyGenerator: keyOf,
      message: { message: "Too many tries, please wait 15 minutes" },
    });
  const byAddress = slowDownGuessing((req) => ipKeyGenerator(req.ip || ""));
  const byAccount = slowDownGuessing((_req, res) => userIdOf(res));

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

  router.post(
    "/login",
    byAddress,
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

  router.get(
    "/me",
    verifyToken,
    handle(async (_req, res) => {
      const user = await store.findUser(userIdOf(res));
      if (!user) return res.status(401).json({ message: "This account no longer exists" });
      const proUntil = await billing.proUntil(userIdOf(res));
      const account: Account = {
        userName: user.userName,
        email: user.email,
        plan: proUntil ? "pro" : "free",
        proUntil: proUntil && proUntil.toISOString(),
      };
      res.json(account);
    })
  );

  // Changing the password and leaving both ask for the password again. A wrong one is a 403 and
  // not a 401: the token is fine, so the browser must not log the user out.
  const checkPassword = async (res: Response, password: unknown) => {
    const user = await store.findUser(userIdOf(res));
    if (user && isText(password) && (await bcrypt.compare(password, user.password))) return true;
    res.status(403).json({ message: "Your current password is not right" });
    return false;
  };

  router.put(
    "/password",
    verifyToken,
    byAccount,
    handle(async (req, res) => {
      const { password, newPassword } = req.body;
      if (!isText(newPassword) || newPassword.length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters" });
      }
      if (!(await checkPassword(res, password))) return;
      await store.setPassword(userIdOf(res), await bcrypt.hash(newPassword, 10));
      res.status(204).end();
    })
  );

  router.delete(
    "/me",
    verifyToken,
    byAccount,
    handle(async (req, res) => {
      if (!(await checkPassword(res, req.body.password))) return;
      await store.deleteUser(userIdOf(res));
      res.status(204).end();
    })
  );

  return router;
}
