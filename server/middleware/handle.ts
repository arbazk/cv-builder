import type { Request, RequestHandler, Response } from "express";

// Express 4 does not catch rejected promises, so pass them on to the error handler.
const handle =
  (fn: (req: Request, res: Response) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    fn(req, res).catch(next);
  };

export default handle;
