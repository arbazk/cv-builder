import type { Pass } from "shared";
import type { StoredOrder } from "../stores/types";

export type Payment = { orderId: string; amount: number; currency: string };

// What a payment provider has to do. To add one:
// 1. Write it in this folder and list it in "providers" below.
// 2. Set PAYMENT_PROVIDER to its name, and its keys in the environment.
// 3. Point its webhook at https://<your address>/api/billing/webhook.
// Pro is given by the webhook only, never because someone came back to the site.
export type Payments = {
  name: string;
  isTest?: boolean;

  // Makes a checkout page at the provider and returns its address. Send order._id along as the
  // reference, and use the order's amount and currency as they are. After paying, send people
  // back to `${process.env.APP_URL}/settings?paid=1`.
  createCheckout(input: { order: StoredOrder; pass: Pass; email: string }): Promise<{ url: string }>;

  // Checks the signature over the exact bytes, with a constant-time comparison, and throws a
  // BillingError(400) when it is wrong. Returns null for messages that are not a finished payment.
  // The same message may arrive twice.
  readWebhook?(body: Buffer, headers: Record<string, unknown>): Promise<Payment | null>;
};

// Stands in for a provider. It leads to a page of this app that says that no money moves.
export const testPayments: Payments = {
  name: "test",
  isTest: true,
  createCheckout: async ({ order }) => ({ url: `/checkout/test/${order._id}` }),
};

const providers: Record<string, Payments> = { test: testPayments };

// Without PAYMENT_PROVIDER the site runs, and nothing is for sale.
export default function choosePayments({ PAYMENT_PROVIDER, NODE_ENV }: NodeJS.ProcessEnv): Payments | null {
  if (!PAYMENT_PROVIDER) return null;
  const payments = providers[PAYMENT_PROVIDER];
  if (!payments) throw new Error(`There is no payment provider called "${PAYMENT_PROVIDER}"`);
  if (payments.isTest && NODE_ENV === "production") {
    throw new Error("The test checkout gives Pro away, so it cannot run in production");
  }
  return payments;
}
