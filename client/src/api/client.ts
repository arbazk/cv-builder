import axios, { isAxiosError } from "axios";
import type { Cv, SavedCv } from "shared";

export type Credentials = { userName: string; password: string };
export type NewAccount = Credentials & { email: string };

type Session = { token: string; userName: string };

export const getToken = () => localStorage.getItem("token");
export const getUserName = () => localStorage.getItem("userName");
export const startSession = ({ token, userName }: Session) => {
  localStorage.setItem("token", token);
  localStorage.setItem("userName", userName);
};
export const endSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("userName");
};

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
      window.location.assign("/login");
    }
    throw new Error(response?.data?.message || "Something went wrong, please try again");
  }
}

export const messageOf = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong";

export const getConfig = () => send<{ demo: boolean }>("GET", "/config");
export const register = (account: NewAccount) =>
  send<{ message: string }>("POST", "/user/register", account);
export const login = (credentials: Credentials) =>
  send<Session>("POST", "/user/login", credentials);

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
