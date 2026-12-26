import UserModel from "../models/UserModel";
import type { Store, User } from "./types";

// Every function returns plain objects, so routes do not depend on Mongoose.
const mongoStore: Store = {
  findByLogin: ({ email, userName }) =>
    UserModel.findOne({ $or: [{ email }, { userName }] }).lean<User>(),
  findByUserName: (userName) => UserModel.findOne({ userName }).lean<User>(),
  findById: (id) => UserModel.findById(id).lean<User>(),
  findByShareId: (shareId) => UserModel.findOne({ shareId }).lean<User>(),
  create: async (user) => (await UserModel.create(user)).toObject() as User,
  update: (id, changes) =>
    UserModel.findByIdAndUpdate(id, { $set: changes }, { returnDocument: "after" }).lean<User>(),
  stopSharing: (id) =>
    UserModel.findByIdAndUpdate(
      id,
      { $unset: { shareId: 1, shareTemplate: 1 } },
      { returnDocument: "after" }
    ).lean<User>(),
};

export default mongoStore;
