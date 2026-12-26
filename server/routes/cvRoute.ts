import { randomBytes } from "node:crypto";
import { Router, type Response } from "express";
import { cvSchema, neededPro, needsPro, type SavedCv } from "shared";
import type { Billing } from "../billing/billing";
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
export default function cvRoute(store: Store, billing: Billing) {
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
      if (!cv) return;
      const ownerId = userIdOf(res);
      if (!(await store.findUser(ownerId))) {
        return res.status(401).json({ message: "This account no longer exists" });
      }
      const plan = await billing.planOf(ownerId);
      if ((await store.countCvs(ownerId)) >= plan.maxCvs) {
        return plan.id === "pro"
          ? res.status(409).json({ message: `You can keep up to ${plan.maxCvs} CVs` })
          : res.status(402).json({ message: needsPro("More than one CV") });
      }
      const feature = neededPro(plan, cv);
      if (feature) return res.status(402).json({ message: needsPro(feature) });
      res.status(201).json(toSavedCv(await store.createCv(ownerId, cv)));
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
      if (!cv) return;
      const ownerId = userIdOf(res);
      const before = await store.findCv(ownerId, req.params.id);
      if (!before) return send(res, null);
      const feature = neededPro(await billing.planOf(ownerId), cv, cvSchema.parse(before));
      if (feature) return res.status(402).json({ message: needsPro(feature) });
      send(res, await store.updateCv(ownerId, req.params.id, cv));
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
      // Sharing again keeps the same link, so links already sent out go on working.
      if (!cv || cv.shareId) return send(res, cv);
      if (!(await billing.planOf(userIdOf(res))).share) {
        return res.status(402).json({ message: needsPro("A share link") });
      }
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
