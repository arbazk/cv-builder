import mongoose from "mongoose";
import { cvSchema } from "shared";

// The shared schema has already checked the content, so its fields are stored as they are.
// Reading the names from it means a new field needs no change here.
const content = Object.fromEntries(
  Object.keys(cvSchema.shape).map((field) => [field, mongoose.Schema.Types.Mixed])
);

const cvModelSchema = new mongoose.Schema(
  {
    ...content,
    ownerId: { type: String, required: true, index: true },
    // Set only while the CV is shared. "sparse" lets every other CV leave it out.
    shareId: { type: String, unique: true, sparse: true },
  },
  { timestamps: true }
);

export default mongoose.model("cvs", cvModelSchema);
