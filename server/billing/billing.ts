import { plans, type Pass, type Plan } from "shared";
import type { Store, StoredOrder } from "../stores/types";
import type { Payment, Payments } from "./payments";

const DAY = 24 * 60 * 60 * 1000;

const price = (name: string, fallback: number) => {
  const amount = Number(process.env[name] || fallback);
  if (!Number.isInteger(amount) || amount <= 0) throw new Error(`${name} must be a whole number above 0`);
  return amount;
};

// One-time payments: nothing renews.
export function readPasses(): Pass[] {
  const currency = (process.env.CURRENCY || "USD").toUpperCase();
  return [
    { id: "month", name: "30-day pass", days: 30, amount: price("PRICE_MONTH", 900), currency },
    { id: "year", name: "1-year pass", days: 365, amount: price("PRICE_YEAR", 2900), currency },
  ];
}

export class BillingError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
  }
}

// Selling Pro. The order is written before anyone pays, and paying it is one atomic change, so a
// payment message that arrives twice gives Pro once. Someone has Pro for as long as one of their
// paid orders lasts. There is no second place that could disagree.
export default function createBilling(store: Store, payments: Payments | null) {
  const passes = readPasses();

  async function proUntil(ownerId: string) {
    const end = await store.lastProDay(ownerId);
    return end && end > new Date() ? end : null;
  }

  async function settle({ orderId, amount, currency }: Payment) {
    const order = await store.findOrder(orderId);
    if (!order) throw new BillingError(404, "Order not found");
    if (order.amount !== amount || order.currency !== currency) {
      throw new BillingError(400, "The payment does not match the order");
    }
    // Buying again while Pro is running adds to the end, so no paid day is lost.
    const start = (await proUntil(order.ownerId)) || new Date();
    await store.payOrder(orderId, new Date(start.getTime() + order.days * DAY));
  }

  async function ownOrder(ownerId: string, orderId: string): Promise<StoredOrder> {
    const order = await store.findOrder(orderId);
    if (order?.ownerId !== ownerId) throw new BillingError(404, "Order not found");
    return order;
  }

  return {
    passes,
    provider: payments?.name || null,
    proUntil,
    ownOrder,
    planOf: async (ownerId: string): Promise<Plan> => plans[(await proUntil(ownerId)) ? "pro" : "free"],

    async startCheckout(ownerId: string, passId: unknown) {
      if (!payments) throw new BillingError(503, "Payments are not open yet");
      const pass = passes.find(({ id }) => id === passId);
      if (!pass) throw new BillingError(400, "Choose one of the passes");
      const user = await store.findUser(ownerId);
      if (!user) throw new BillingError(404, "Account not found");
      // The price comes from here, never from the browser.
      const { id, days, amount, currency } = pass;
      const order = await store.createOrder({ ownerId, pass: id, days, amount, currency, provider: payments.name });
      return payments.createCheckout({ order, pass, email: user.email });
    },

    // The provider calls this. Only a message with a valid signature is believed.
    async readWebhook(body: Buffer, headers: Record<string, unknown>) {
      if (!payments?.readWebhook) throw new BillingError(404, "Not found");
      const payment = await payments.readWebhook(body, headers);
      if (payment) await settle(payment);
    },

    // Only for the test checkout, which never runs in production (see payments.ts).
    async payTestOrder(ownerId: string, orderId: string) {
      if (!payments?.isTest) throw new BillingError(404, "Not found");
      const { amount, currency } = await ownOrder(ownerId, orderId);
      await settle({ orderId, amount, currency });
    },
  };
}

export type Billing = ReturnType<typeof createBilling>;
