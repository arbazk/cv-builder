const mongoose = require("mongoose");

const text = { type: String, default: "" };
const list = { type: Array, default: [] };

const userSchema = new mongoose.Schema(
  {
    userName: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    email: text,
    firstName: text,
    lastName: text,
    mobileNo: text,
    portfolio: text,
    careerObjective: text,
    address: text,
    image: text,
    education: list,
    skills: list,
    experience: list,
    projects: list,
    // Set only while the CV is shared. "sparse" lets everyone else leave it out.
    shareId: { type: String, unique: true, sparse: true },
    shareTemplate: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("users", userSchema);
