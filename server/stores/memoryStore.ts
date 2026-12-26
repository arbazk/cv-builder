import { randomUUID } from "node:crypto";
import type { Store, StoredCv, StoredOrder, User } from "./types";

// Same functions as mongoStore, kept in memory. Used by the demo, where nothing should need a database.
export default function createMemoryStore(): Store {
  const users: User[] = [];
  const orders = new Map<string, StoredOrder>();
  const cvs = new Map<string, StoredCv>();

  // Callers get copies, as they would from a real database.
  const copy = <T>(value?: T): T | null => (value ? structuredClone(value) : null);
  const owned = (ownerId: string, id: string) => {
    const cv = cvs.get(id);
    return cv?.ownerId === ownerId ? cv : undefined;
  };

  return {
    findByLogin: async ({ email, userName }) =>
      copy(users.find((user) => user.email === email || user.userName === userName)),
    findByUserName: async (userName) => copy(users.find((user) => user.userName === userName)),
    createUser: async (user) => {
      const saved = { ...user, _id: randomUUID() };
      users.push(saved);
      return structuredClone(saved);
    },
    findUser: async (id) => copy(users.find((user) => user._id === id)),
    setPassword: async (id, password) => {
      const user = users.find(({ _id }) => _id === id);
      if (user) user.password = password;
    },
    deleteUser: async (id) => {
      for (const [cvId, cv] of cvs) if (cv.ownerId === id) cvs.delete(cvId);
      const index = users.findIndex(({ _id }) => _id === id);
      if (index >= 0) users.splice(index, 1);
    },

    listCvs: async (ownerId) =>
      structuredClone(
        [...cvs.values()]
          .filter((cv) => cv.ownerId === ownerId)
          .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
      ),
    countCvs: async (ownerId) => [...cvs.values()].filter((cv) => cv.ownerId === ownerId).length,
    findCv: async (ownerId, id) => copy(owned(ownerId, id)),
    createCv: async (ownerId, cv) => {
      const _id = randomUUID();
      const saved = { ...structuredClone(cv), _id, ownerId, updatedAt: new Date() };
      cvs.set(_id, saved);
      return structuredClone(saved);
    },
    updateCv: async (ownerId, id, changes) => {
      const cv = owned(ownerId, id);
      if (cv) Object.assign(cv, structuredClone(changes), { updatedAt: new Date() });
      return copy(cv);
    },
    deleteCv: async (ownerId, id) => (owned(ownerId, id) ? cvs.delete(id) : false),

    setShareId: async (ownerId, id, shareId) => {
      const cv = owned(ownerId, id);
      if (cv && shareId) cv.shareId = shareId;
      if (cv && !shareId) delete cv.shareId;
      return copy(cv);
    },
    findSharedCv: async (shareId) => copy([...cvs.values()].find((cv) => cv.shareId === shareId)),

    createOrder: async (order) => {
      const saved: StoredOrder = { ...order, _id: randomUUID(), status: "pending" };
      orders.set(String(saved._id), saved);
      return structuredClone(saved);
    },
    findOrder: async (id) => copy(orders.get(id)),
    payOrder: async (id, proEndsAt) => {
      const order = orders.get(id);
      if (order?.status === "pending") Object.assign(order, { status: "paid", proEndsAt });
    },
    lastProDay: async (ownerId) => {
      const ends = [...orders.values()]
        .filter((order) => order.ownerId === ownerId && order.status === "paid")
        .map((order) => order.proEndsAt!.getTime());
      return ends.length ? new Date(Math.max(...ends)) : null;
    },
  };
}
