import axios from "axios";

const TOKEN_KEY = "token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

const http = axios.create({ baseURL: "/api" });

http.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// A token lasts an hour. When the server refuses it, go back to the login page.
http.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401 && getToken()) {
      clearToken();
      window.location.assign("/login");
    }
    const message =
      error.response?.data?.message || "Something went wrong, please try again";
    return Promise.reject(new Error(message));
  }
);

export const getConfig = () => http.get("/config");
export const register = (values) => http.post("/user/register", values);
export const login = (values) => http.post("/user/login", values);
export const getMe = () => http.get("/user/me");
export const saveMe = (values) => http.put("/user/me", values);
export const shareCv = (template) => http.post("/user/share", { template });
export const stopSharing = () => http.delete("/user/share");
export const getSharedCv = (shareId) =>
  http.get(`/public/cv/${encodeURIComponent(shareId)}`);
