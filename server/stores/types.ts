import type { Cv, Order, Pass } from "shared";

export type User = { _id: unknown; userName: string; email: string; password: string };
export type NewUser = Omit<User, "_id">;

export type StoredCv = Cv & { _id: unknown; ownerId: string; shareId?: string; updatedAt: Date };

export type NewOrder = Pick<Pass, "days" | "amount" | "currency"> & {
  ownerId: string;
  pass: Pass["id"];
  provider: string;
};
export type StoredOrder = NewOrder & { _id: unknown; status: Order["status"]; proEndsAt?: Date };

// What the routes need from a database. mongoStore and memoryStore both provide it.
// Every function that reads or changes one CV takes the owner's id, so no route can forget to check it.
export type Store = {
  findByLogin(login: { email: string; userName: string }): Promise<User | null>;
  findByUserName(userName: string): Promise<User | null>;
  createUser(user: NewUser): Promise<User>;
  findUser(id: string): Promise<User | null>;
  setPassword(id: string, password: string): Promise<void>;
  // Deletes the account and all its CVs.
  deleteUser(id: string): Promise<void>;

  listCvs(ownerId: string): Promise<StoredCv[]>;
  countCvs(ownerId: string): Promise<number>;
  findCv(ownerId: string, id: string): Promise<StoredCv | null>;
  createCv(ownerId: string, cv: Cv): Promise<StoredCv>;
  updateCv(ownerId: string, id: string, cv: Cv): Promise<StoredCv | null>;
  deleteCv(ownerId: string, id: string): Promise<boolean>;

  // null turns sharing off.
  setShareId(ownerId: string, id: string, shareId: string | null): Promise<StoredCv | null>;
  findSharedCv(shareId: string): Promise<StoredCv | null>;

  createOrder(order: NewOrder): Promise<StoredOrder>;
  findOrder(id: string): Promise<StoredOrder | null>;
  // Changes a pending order only, so paying twice does nothing the second time.
  payOrder(id: string, proEndsAt: Date): Promise<void>;
  // The latest end among the paid orders of one owner.
  lastProDay(ownerId: string): Promise<Date | null>;
};
