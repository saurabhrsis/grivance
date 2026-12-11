/**
 * httpClient — single place for every network call to the grievance backend.
 *
 * Improvements over the legacy axios-per-call pattern:
 *  - base URL / timeout / auth cookie come from .env (import.meta.env)
 *  - one request pipeline: JSON/FormData handling, timeout via AbortController,
 *    JWT attach/refresh point, uniform ApiError, session-expiry handling
 *  - axios-compatible response shape ({ data }) so the legacy response contract
 *    ({ status: "SUCCESS" | "JWT_INVALID" | ... , message, ... }) still works
 *  - optional graceful fallback to bundled demo data when the backend is down
 *    (VITE_USE_MOCK_FALLBACK=true) — the portal never breaks in demo mode
 */

const BASE_URL = (import.meta.env?.VITE_API_BASE_URL || "http://localhost:3013").replace(/\/+$/, "");
const TIMEOUT = Number(import.meta.env?.VITE_API_TIMEOUT || 15000);
const AUTH_COOKIE = import.meta.env?.VITE_AUTH_COOKIE || "vandeMataramToken";
const MOCK_FALLBACK = String(import.meta.env?.VITE_USE_MOCK_FALLBACK ?? "true") !== "false";

/* ------------------------------- tokens ------------------------------- */

export function getToken() {
  if (typeof document !== "undefined") {
    const match = document.cookie
      .split(";")
      .map((c) => c.trim())
      .find((c) => c.startsWith(`${AUTH_COOKIE}=`));
    if (match) return decodeURIComponent(match.split("=")[1]);
  }
  try {
    return localStorage.getItem("rng-auth-token");
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    localStorage.setItem("rng-auth-token", token);
  } catch {
    /* ignore */
  }
  if (typeof document !== "undefined") {
    // keep the legacy cookie contract so old backend session checks still work
    document.cookie = `${AUTH_COOKIE}=${encodeURIComponent(token)}; path=/; max-age=86400; SameSite=Lax`;
  }
}

export function clearToken() {
  try {
    localStorage.removeItem("rng-auth-token");
  } catch {
    /* ignore */
  }
  if (typeof document !== "undefined") {
    document.cookie = `${AUTH_COOKIE}=; path=/; max-age=0`;
  }
}

/* ------------------------------- errors ------------------------------- */

export class ApiError extends Error {
  constructor(message, { status = 0, payload = null, isNetworkError = false } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
    this.isNetworkError = isNetworkError;
  }
}

/** Listeners can subscribe (e.g. AuthContext) to react to expired sessions. */
const sessionListeners = new Set();
export function onSessionExpired(fn) {
  sessionListeners.add(fn);
  return () => sessionListeners.delete(fn);
}

function handleSessionExpired() {
  clearToken();
  sessionListeners.forEach((fn) => fn());
}

/* ------------------------------ core call ----------------------------- */

function buildUrl(path, query) {
  const url = new URL(BASE_URL + path);
  if (query) {
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, v);
    });
  }
  return url.toString();
}

async function parseBody(res) {
  const type = res.headers?.get?.("content-type") || "";
  if (type.includes("application/json")) {
    try {
      return await res.json();
    } catch {
      return null;
    }
  }
  if (type.includes("text/")) return await res.text();
  return await res.blob();
}

/**
 * request(path, options) → { data }  (axios-compatible)
 * Throws ApiError on failure (network / HTTP / business status).
 */
export async function request(path, options = {}) {
  const {
    method = "GET",
    body,
    query,
    auth = true,
    formData = false,
    headers = {},
    timeout = TIMEOUT,
    raw = false, // return { data: Blob } for file downloads
  } = options;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  const finalHeaders = { Accept: "application/json", ...headers };
  if (auth) {
    const token = getToken();
    if (token) finalHeaders.Authorization = `Bearer ${token}`;
  }

  let payload = body;
  if (formData) {
    // let the browser set the multipart boundary
  } else if (body !== undefined) {
    finalHeaders["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(buildUrl(path, query), {
      method,
      headers: finalHeaders,
      body: payload,
      signal: controller.signal,
    });
  } catch (err) {
    clearTimeout(timer);
    const aborted = err?.name === "AbortError";
    throw new ApiError(
      aborted ? `Request timed out after ${timeout}ms` : "Network error — backend unreachable",
      { isNetworkError: true, status: 0, payload: { status: "NETWORK_ERROR", message: err?.message } }
    );
  }
  clearTimeout(timer);

  const data = raw ? await res.blob() : await parseBody(res);

  // session expiry (legacy contract reports JWT_INVALID in the body)
  if (data && !raw && (data.status === "JWT_INVALID" || res.status === 401)) {
    handleSessionExpired();
    throw new ApiError(data.message || "Session expired. Please sign in again.", {
      status: res.status,
      payload: data,
    });
  }

  if (!res.ok) {
    throw new ApiError(data?.message || `Request failed with status ${res.status}`, {
      status: res.status,
      payload: data,
    });
  }

  return { data };
}

export const http = {
  get: (path, options) => request(path, { ...options, method: "GET" }),
  post: (path, body, options) => request(path, { ...options, method: "POST", body }),
  postForm: (path, formData, options) =>
    request(path, { ...options, method: "POST", body: formData, formData: true }),
};

/* --------------------------- demo fallback ---------------------------- */

/**
 * withFallback(apiCall, mockFactory) — try the real backend first; if it is
 * unreachable (or mock fallback is disabled), either return demo data or
 * rethrow, keeping the UI fully functional in demo environments.
 */
export async function withFallback(apiCall, mockFactory) {
  try {
    return await apiCall();
  } catch (err) {
    if (MOCK_FALLBACK && err instanceof ApiError && err.isNetworkError) {
      if (typeof console !== "undefined") {
        console.info(`[api] backend unreachable (${err.message}) — using demo data`);
      }
      return typeof mockFactory === "function" ? mockFactory() : mockFactory;
    }
    throw err;
  }
}

/** Axios-compatible mock response helper for fallback factories. */
export function mockResponse(data) {
  return { data: { status: "SUCCESS", ...data } };
}

export const config = { BASE_URL, TIMEOUT, MOCK_FALLBACK, AUTH_COOKIE };
