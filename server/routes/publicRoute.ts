import { Router } from "express";
import { cvSchema, toPublicCv } from "shared";
import handle from "../middleware/handle";
import type { Store } from "../stores/types";

export default function publicRoute(store: Store) {
  const router = Router();

  router.get(
    "/cv/:shareId",
    handle(async (req, res) => {
      const user = await store.findByShareId(req.params.shareId);
      if (!user) {
        return res.status(404).json({ message: "This CV is not shared" });
      }
      res.json({ template: user.shareTemplate, cv: toPublicCv(cvSchema.parse(user)) });
    })
  );

  return router;
}
