import mongoose from "mongoose";

// Kept after an account is deleted, because sales records are usually needed for tax.
// It holds no name, email or card details.
const orderSchema = new mongoose.Schema(
  {
    ownerId: { type: String, required: true },
    pass: { type: String, required: true },
    days: { type: Number, required: true },
    amount: { type: Number, required: true },
    currency: { type: String, required: true },
    provider: { type: String, required: true },
    status: { type: String, enum: ["pending", "paid"], default: "pending" },
    proEndsAt: Date,
  },
  { timestamps: true }
);
orderSchema.index({ ownerId: 1, status: 1, proEndsAt: -1 });

export default mongoose.model("orders", orderSchema);
