import { authClient } from "./auth-client";

const BASE = (
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000/api"
).replace(/\/+$/, "");

let cache = { token: null, at: 0 };

export const clearToken = () => { cache = { token: null, at: 0 }; };

async function getToken(force) {
  if (!force && cache.token && Date.now() - cache.at < 10 * 60 * 1000) return cache.token;
  const { data } = await authClient.token();
  cache = { token: data?.token || null, at: Date.now() };
  return cache.token;
}

// Central API helper: attaches the BetterAuth JWT as a Bearer token for protected routes.
export async function api(path, { method = "GET", body, auth = true } = {}) {
  const run = async (force) => {
    const headers = { "Content-Type": "application/json" };
    if (auth) {
      const t = await getToken(force);
      if (t) headers.Authorization = `Bearer ${t}`;
    }
    return fetch(`${BASE}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  };
  let res = await run(false);
  if (res.status === 401 && auth) res = await run(true);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Something went wrong. Please try again.");
  return data;
}