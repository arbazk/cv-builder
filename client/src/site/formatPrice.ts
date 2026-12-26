// amount is in the smallest unit of the currency, such as cents. Whole prices show no decimals.
export default function formatPrice({ amount, currency }: { amount: number; currency: string }) {
  const options = { style: "currency", currency } as const;
  const digits = new Intl.NumberFormat("en", options).resolvedOptions().maximumFractionDigits ?? 2;
  const value = amount / 10 ** digits;
  return new Intl.NumberFormat("en", {
    ...options,
    minimumFractionDigits: Number.isInteger(value) ? 0 : digits,
  }).format(value);
}
