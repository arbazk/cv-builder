import { randomUUID } from "node:crypto";
import type { Store, StoredCv, User } from "./types";

// Same functions as mongoStore, kept in memory. Used by the demo, where nothing should need a database.
export default function createMemoryStore(): Store {
  const users: User[] = [];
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

    listCvs: async (ownerId) =>
      structuredClone(
        [...cvs.values()]
          .filter((cv) => cv.ownerId === ownerId)
          .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
      ),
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
  };
}
