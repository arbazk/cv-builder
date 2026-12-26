import { randomBytes } from "node:crypto";
import { Router, type Response } from "express";
import { cvSchema, type SavedCv } from "shared";
import handle from "../middleware/handle";
import verifyToken, { userIdOf } from "../middleware/verifyToken";
import type { Store, StoredCv } from "../stores/types";

const toSavedCv = (cv: StoredCv): SavedCv => ({
  ...cvSchema.parse(cv),
  id: String(cv._id),
  updatedAt: cv.updatedAt.toISOString(),
  shareId: cv.shareId,
});

// Every route works on the CVs of the signed-in user, taken from the token.
// Someone else's CV looks the same as one that does not exist.
export default function cvRoute(store: Store) {
  const router = Router();
  router.use(verifyToken);

  const send = (res: Response, cv: StoredCv | null) =>
    cv ? res.json(toSavedCv(cv)) : res.status(404).json({ message: "CV not found" });

  // Checks what the browser sent. Fields the schema does not know, such as ownerId, are dropped.
  function read(res: Response, body: unknown) {
    const result = cvSchema.safeParse(body);
    if (result.success) return result.data;
    const [{ path, message }] = result.error.issues;
    res.status(400).json({ message: `${path.join(" ")}: ${message}` });
  }

  router.get(
    "/",
    handle(async (_req, res) => {
      const cvs = await store.listCvs(userIdOf(res));
      res.json(cvs.map(toSavedCv));
    })
  );

  router.post(
    "/",
    handle(async (req, res) => {
      const cv = read(res, req.body);
      if (cv) res.status(201).json(toSavedCv(await store.createCv(userIdOf(res), cv)));
    })
  );

  router.get(
    "/:id",
    handle(async (req, res) => send(res, await store.findCv(userIdOf(res), req.params.id)))
  );

  router.put(
    "/:id",
    handle(async (req, res) => {
      const cv = read(res, req.body);
      if (cv) send(res, await store.updateCv(userIdOf(res), req.params.id, cv));
    })
  );

  router.delete(
    "/:id",
    handle(async (req, res) => {
      const deleted = await store.deleteCv(userIdOf(res), req.params.id);
      if (!deleted) return send(res, null);
      res.status(204).end();
    })
  );

  router.post(
    "/:id/share",
    handle(async (req, res) => {
      const cv = await store.findCv(userIdOf(res), req.params.id);
      if (!cv || cv.shareId) return send(res, cv);
      const shareId = randomBytes(12).toString("base64url");
      send(res, await store.setShareId(userIdOf(res), req.params.id, shareId));
    })
  );

  router.delete(
    "/:id/share",
    handle(async (req, res) =>
      send(res, await store.setShareId(userIdOf(res), req.params.id, null))
    )
  );

  return router;
}
