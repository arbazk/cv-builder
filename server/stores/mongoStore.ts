import { isValidObjectId } from "mongoose";
import CvModel from "../models/CvModel";
import UserModel from "../models/UserModel";
import type { Store, StoredCv, User } from "./types";

// An id that is not an ObjectId cannot match anything, and Mongoose would throw on it.
const owned = (ownerId: string, id: string) =>
  isValidObjectId(id) ? { _id: id, ownerId } : null;

// Every function returns plain objects, so routes do not depend on Mongoose.
const mongoStore: Store = {
  findByLogin: ({ email, userName }) =>
    UserModel.findOne({ $or: [{ email }, { userName }] }).lean<User>(),
  findByUserName: (userName) => UserModel.findOne({ userName }).lean<User>(),
  createUser: async (user) => (await UserModel.create(user)).toObject() as User,

  listCvs: (ownerId) => CvModel.find({ ownerId }).sort({ updatedAt: -1 }).lean<StoredCv[]>(),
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
};

export default mongoStore;
