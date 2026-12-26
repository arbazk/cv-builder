import type { Cv } from "../lib/cv";

export type User = Cv & {
  _id: unknown;
  userName: string;
  password: string;
  shareId?: string;
  shareTemplate?: string;
};

export type NewUser = Partial<Cv> & Pick<User, "userName" | "email" | "password">;

// What the routes need from a database. mongoStore and memoryStore both provide it.
export type Store = {
  findByLogin(login: { email: string; userName: string }): Promise<User | null>;
  findByUserName(userName: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  findByShareId(shareId: string): Promise<User | null>;
  create(user: NewUser): Promise<User>;
  update(id: string, changes: Partial<User>): Promise<User | null>;
  stopSharing(id: string): Promise<User | null>;
};
