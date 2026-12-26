import { Router } from "express";
import { cvSchema, toPublicCv } from "shared";
import handle from "../middleware/handle";
import type { Store } from "../stores/types";

export default function publicRoute(store: Store) {
  const router = Router();

  router.get(
    "/cv/:shareId",
    handle(async (req, res) => {
      const cv = await store.findSharedCv(req.params.shareId);
      if (!cv) return res.status(404).json({ message: "This CV is not shared" });
      res.json(toPublicCv(cvSchema.parse(cv)));
    })
  );

  return router;
}
