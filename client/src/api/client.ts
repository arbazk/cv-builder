import axios, { isAxiosError } from "axios";
import type { Cv, PublicCv } from "shared";

export type User = Cv & { userName: string; shareId?: string };
export type Credentials = { userName: string; password: string };
export type NewAccount = Credentials & { email: string };

const TOKEN_KEY = "token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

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
    // A token lasts an hour. When the server refuses it, go back to the login page.
    if (response?.status === 401 && token) {
      clearToken();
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
  send<{ token: string }>("POST", "/user/login", credentials);
export const getMe = () => send<User>("GET", "/user/me");
export const saveMe = (cv: Partial<Cv>) => send<User>("PUT", "/user/me", cv);
export const shareCv = (template: string) => send<User>("POST", "/user/share", { template });
export const stopSharing = () => send<User>("DELETE", "/user/share");
export const getSharedCv = (shareId: string) =>
  send<{ template: string; cv: PublicCv }>("GET", `/public/cv/${encodeURIComponent(shareId)}`);
