// Attach the admin's login token to every raw fetch() aimed at our API.
// Several admin pages (types, banners, news…) call fetch() without an
// Authorization header. Since the 2026-11-27 security fix the backend
// requires an admin token for every create/edit/delete, so without this those
// pages would get 401/403. Requests that already set Authorization, and
// requests to other hosts, are left untouched.
import axios from "axios";
import { API_BASE_URL } from "./config";

export function shouldAttachToken(url, headers) {
  if (!url || !String(url).startsWith(API_BASE_URL)) return false;
  const h = new Headers(headers || {});
  return !h.has("Authorization");
}

export function installAuthFetch() {
  if (typeof window === "undefined" || window.__authFetchInstalled) return;
  const original = window.fetch.bind(window);
  window.fetch = (input, init = {}) => {
    const url = typeof input === "string" ? input : input?.url;
    const token = (() => { try { return localStorage.getItem("token"); } catch { return null; } })();
    if (token && typeof input === "string" && shouldAttachToken(url, init.headers)) {
      const headers = new Headers(init.headers || {});
      headers.set("Authorization", `Bearer ${token}`);
      return original(input, { ...init, headers });
    }
    return original(input, init);
  };
  // Same for direct axios.get/post/... calls (not the API instance, which
  // has its own interceptor).
  axios.interceptors.request.use((config) => {
    const token = (() => { try { return localStorage.getItem("token"); } catch { return null; } })();
    const full = config.baseURL && !/^https?:/i.test(config.url || "") ? config.baseURL + (config.url || "") : config.url;
    if (token && String(full || "").startsWith(API_BASE_URL) && !config.headers?.Authorization) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });
  window.__authFetchInstalled = true;
}
