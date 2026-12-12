import { request } from "./client";

export const login = (credentials) =>
  request("/auth/login", { method: "POST", body: JSON.stringify(credentials) });
export const register = (details) =>
  request("/auth/register", { method: "POST", body: JSON.stringify(details) });
export const getMe = () => request("/auth/me");
export const logout = () => request("/auth/logout", { method: "POST" });
