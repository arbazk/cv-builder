import type { RequestHandler, Response } from "express";
import jwt from "jsonwebtoken";

// Reads "Authorization: Bearer <token>" and remembers the signed-in user's id for this request.
const verifyToken: RequestHandler = (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) {
    res.status(401).json({ message: "No token provided" });
    return;
  }

  try {
    res.locals.userId = (jwt.verify(token, process.env.JWT_SECRET_KEY!) as { id: string }).id;
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
    return;
  }
  next();
};

export const userIdOf = (res: Response) => res.locals.userId as string;

export default verifyToken;
