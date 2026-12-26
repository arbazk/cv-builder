import { randomUUID } from "node:crypto";
import type { Store, User } from "./types";

// Same functions as mongoStore, kept in memory. Used by the demo, where nothing should need a database.
export default function createMemoryStore(): Store {
  const users = new Map<string, User>();
  const copy = (user?: User) => (user ? structuredClone(user) : null);
  const find = async (matches: (user: User) => boolean) => copy([...users.values()].find(matches));

  return {
    findByLogin: ({ email, userName }) =>
      find((u) => u.email === email || u.userName === userName),
    findByUserName: (userName) => find((u) => u.userName === userName),
    findById: async (id) => copy(users.get(id)),
    findByShareId: (shareId) => find((u) => u.shareId === shareId),
    create: async (user) => {
      const _id = randomUUID();
      const saved: User = { ...structuredClone(user), _id };
      users.set(_id, saved);
      return structuredClone(saved);
    },
    update: async (id, changes) => {
      const user = users.get(id);
      if (user) Object.assign(user, structuredClone(changes));
      return copy(user);
    },
    stopSharing: async (id) => {
      const user = users.get(id);
      if (user) {
        delete user.shareId;
        delete user.shareTemplate;
      }
      return copy(user);
    },
  };
}
