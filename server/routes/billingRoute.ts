import { Router } from "express";
import type { Order } from "shared";
import type { Billing } from "../billing/billing";
import handle from "../middleware/handle";
import verifyToken, { userIdOf } from "../middleware/verifyToken";

export default function billingRoute(billing: Billing) {
  const router = Router();

  // app.ts keeps this body as it arrived, because the signature covers the exact bytes.
  router.post(
    "/webhook",
    handle(async (req, res) => {
      await billing.readWebhook(req.body, req.headers);
      res.json({ received: true });
    })
  );

  router.use(verifyToken);
  router.post(
    "/checkout",
    handle(async (req, res) => res.json(await billing.startCheckout(userIdOf(res), req.body.pass)))
  );
  router.get(
    "/orders/:id",
    handle(async (req, res) => {
      const { _id, days, amount, currency, status } = await billing.ownOrder(userIdOf(res), req.params.id);
      const order: Order = { id: String(_id), days, amount, currency, status };
      res.json(order);
    })
  );
  router.post(
    "/orders/:id/test-pay",
    handle(async (req, res) => {
      await billing.payTestOrder(userIdOf(res), req.params.id);
      res.status(204).end();
    })
  );

  return router;
}
