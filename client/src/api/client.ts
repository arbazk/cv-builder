import axios, { isAxiosError } from "axios";
import type { Account, Cv, Order, Pass, SavedCv } from "shared";

export type Credentials = { userName: string; password: string };
export type NewAccount = Credentials & { email: string };

type Session = { token: string };
export type Config = { demo: boolean; provider: string | null; passes: Pass[] };

export const getToken = () => localStorage.getItem("token");
export const startSession = ({ token }: Session) => localStorage.setItem("token", token);
export const endSession = () => localStorage.removeItem("token");

// Sends a request and gives back its data, or throws an Error with a message fit to show.
async function send<Result>(method: string, url: string, data?: object): Promise<Result> {
  const token = getToken();
  try {
    const response = await axios<Result>({
      method,
      url: `/api${url}`,
      data,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    return response.data;
  } catch (error) {
    const response = isAxiosError(error) ? error.response : undefined;
    // A token lasts 12 hours. When the server refuses it, go back to the login page.
    if (response?.status === 401 && token) {
      endSession();
      window.location.assign(`/login?next=${encodeURIComponent(window.location.pathname)}`);
    }
    throw new Error(response?.data?.message || "Something went wrong, please try again");
  }
}

export const messageOf = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong";

export const getConfig = () => send<Config>("GET", "/config");
export const register = (account: NewAccount) =>
  send<{ message: string }>("POST", "/user/register", account);
export const login = (credentials: Credentials) =>
  send<Session>("POST", "/user/login", credentials);

export const getMe = () => send<Account>("GET", "/user/me");
export const changePassword = (password: string, newPassword: string) =>
  send<void>("PUT", "/user/password", { password, newPassword });
export const deleteAccount = (password: string) => send<void>("DELETE", "/user/me", { password });

export const startCheckout = (pass: Pass["id"]) => send<{ url: string }>("POST", "/billing/checkout", { pass });
export const getOrder = (id: string) => send<Order>("GET", `/billing/orders/${encodeURIComponent(id)}`);
export const payTestOrder = (id: string) =>
  send<void>("POST", `/billing/orders/${encodeURIComponent(id)}/test-pay`);

// Leaving the editor saves in the background. Reading waits for that, so it never shows an old version.
let lastSave: Promise<unknown> = Promise.resolve();

export const listCvs = () => lastSave.then(() => send<SavedCv[]>("GET", "/cvs"));
export const getCv = (id: string) => lastSave.then(() => send<SavedCv>("GET", `/cvs/${id}`));
export const createCv = (cv: Partial<Cv>) => send<SavedCv>("POST", "/cvs", cv);
export const saveCv = (id: string, cv: Cv) => {
  const save = send<SavedCv>("PUT", `/cvs/${id}`, cv);
  lastSave = save.catch(() => {});
  return save;
};
export const deleteCv = (id: string) => send<void>("DELETE", `/cvs/${id}`);
export const shareCv = (id: string) => send<SavedCv>("POST", `/cvs/${id}/share`);
export const stopSharing = (id: string) => send<SavedCv>("DELETE", `/cvs/${id}/share`);
export const getSharedCv = (shareId: string) =>
  send<Cv>("GET", `/public/cv/${encodeURIComponent(shareId)}`);
