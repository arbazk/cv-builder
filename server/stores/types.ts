import type { Cv } from "shared";

export type User = { _id: unknown; userName: string; email: string; password: string };
export type NewUser = Omit<User, "_id">;

export type StoredCv = Cv & { _id: unknown; ownerId: string; shareId?: string; updatedAt: Date };

// What the routes need from a database. mongoStore and memoryStore both provide it.
// Every function that reads or changes one CV takes the owner's id, so no route can forget to check it.
export type Store = {
  findByLogin(login: { email: string; userName: string }): Promise<User | null>;
  findByUserName(userName: string): Promise<User | null>;
  createUser(user: NewUser): Promise<User>;

  listCvs(ownerId: string): Promise<StoredCv[]>;
  findCv(ownerId: string, id: string): Promise<StoredCv | null>;
  createCv(ownerId: string, cv: Cv): Promise<StoredCv>;
  updateCv(ownerId: string, id: string, cv: Cv): Promise<StoredCv | null>;
  deleteCv(ownerId: string, id: string): Promise<boolean>;

  // null turns sharing off.
  setShareId(ownerId: string, id: string, shareId: string | null): Promise<StoredCv | null>;
  findSharedCv(shareId: string): Promise<StoredCv | null>;
};
