const { randomUUID } = require("crypto");

const emptyCv = {
  email: "",
  firstName: "",
  lastName: "",
  mobileNo: "",
  portfolio: "",
  careerObjective: "",
  address: "",
  image: "",
  education: [],
  skills: [],
  experience: [],
  projects: [],
};

// Same functions as mongoStore, kept in memory. Used by the demo, where nothing should need a database.
module.exports = function createMemoryStore() {
  const users = new Map();
  const copy = (user) => (user ? structuredClone(user) : null);
  const find = async (matches) => copy([...users.values()].find(matches));

  return {
    findByLogin: ({ email, userName }) =>
      find((u) => u.email === email || u.userName === userName),
    findByUserName: (userName) => find((u) => u.userName === userName),
    findById: async (id) => copy(users.get(String(id))),
    findByShareId: (shareId) => find((u) => u.shareId === shareId),
    create: async (user) => {
      const saved = { ...structuredClone(emptyCv), ...structuredClone(user), _id: randomUUID() };
      users.set(saved._id, saved);
      return copy(saved);
    },
    update: async (id, changes) => {
      const user = users.get(String(id));
      if (user) Object.assign(user, structuredClone(changes));
      return copy(user);
    },
    stopSharing: async (id) => {
      const user = users.get(String(id));
      if (user) {
        delete user.shareId;
        delete user.shareTemplate;
      }
      return copy(user);
    },
  };
};
