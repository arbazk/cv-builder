import { isValidObjectId } from "mongoose";
import CvModel from "../models/CvModel";
import OrderModel from "../models/OrderModel";
import UserModel from "../models/UserModel";
import type { Store, StoredCv, StoredOrder, User } from "./types";

// An id that is not an ObjectId cannot match anything, and Mongoose would throw on it.
const owned = (ownerId: string, id: string) =>
  isValidObjectId(id) ? { _id: id, ownerId } : null;

// Every function returns plain objects, so routes do not depend on Mongoose.
const mongoStore: Store = {
  findByLogin: ({ email, userName }) =>
    UserModel.findOne({ $or: [{ email }, { userName }] }).lean<User>(),
  findByUserName: (userName) => UserModel.findOne({ userName }).lean<User>(),
  createUser: async (user) => (await UserModel.create(user)).toObject() as User,
  findUser: (id) => UserModel.findById(id).lean<User>(),
  setPassword: async (id, password) => {
    await UserModel.updateOne({ _id: id }, { $set: { password } });
  },
  // The CVs go first. If something fails in between, the owner can still log in and try again.
  deleteUser: async (id) => {
    await CvModel.deleteMany({ ownerId: id });
    await UserModel.deleteOne({ _id: id });
  },

  listCvs: (ownerId) => CvModel.find({ ownerId }).sort({ updatedAt: -1 }).lean<StoredCv[]>(),
  countCvs: (ownerId) => CvModel.countDocuments({ ownerId }).exec(),
  findCv: async (ownerId, id) => {
    const filter = owned(ownerId, id);
    return filter && CvModel.findOne(filter).lean<StoredCv>();
  },
  createCv: async (ownerId, cv) =>
    (await CvModel.create({ ...cv, ownerId })).toObject() as unknown as StoredCv,
  updateCv: async (ownerId, id, cv) => {
    const filter = owned(ownerId, id);
    return (
      filter &&
      CvModel.findOneAndUpdate(filter, { $set: cv }, { returnDocument: "after" }).lean<StoredCv>()
    );
  },
  deleteCv: async (ownerId, id) => {
    const filter = owned(ownerId, id);
    return Boolean(filter && (await CvModel.deleteOne(filter)).deletedCount);
  },

  setShareId: async (ownerId, id, shareId) => {
    const filter = owned(ownerId, id);
    // Sharing is not an edit, so "last changed" stays as it is.
    const options = { returnDocument: "after", timestamps: false } as const;
    const change = shareId ? { $set: { shareId } } : { $unset: { shareId: 1 } };
    return filter && CvModel.findOneAndUpdate(filter, change, options).lean<StoredCv>();
  },
  findSharedCv: (shareId) => CvModel.findOne({ shareId }).lean<StoredCv>(),

  createOrder: async (order) => (await OrderModel.create(order)).toObject() as unknown as StoredOrder,
  findOrder: async (id) => (isValidObjectId(id) ? OrderModel.findById(id).lean<StoredOrder>() : null),
  payOrder: async (id, proEndsAt) => {
    await OrderModel.updateOne({ _id: id, status: "pending" }, { $set: { status: "paid", proEndsAt } });
  },
  lastProDay: async (ownerId) => {
    const last = await OrderModel.findOne({ ownerId, status: "paid" })
      .sort({ proEndsAt: -1 })
      .lean<StoredOrder>();
    return last?.proEndsAt || null;
  },
};

export default mongoStore;
