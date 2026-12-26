const UserModel = require("../models/UserModel");

// Every function returns plain objects, so routes do not depend on Mongoose.
module.exports = {
  findByLogin: ({ email, userName }) =>
    UserModel.findOne({ $or: [{ email }, { userName }] }).lean(),
  findByUserName: (userName) => UserModel.findOne({ userName }).lean(),
  findById: (id) => UserModel.findById(id).lean(),
  findByShareId: (shareId) => UserModel.findOne({ shareId }).lean(),
  create: async (user) => (await UserModel.create(user)).toObject(),
  update: (id, changes) =>
    UserModel.findByIdAndUpdate(id, { $set: changes }, { returnDocument: "after" }).lean(),
  stopSharing: (id) =>
    UserModel.findByIdAndUpdate(
      id,
      { $unset: { shareId: 1, shareTemplate: 1 } },
      { returnDocument: "after" }
    ).lean(),
};
