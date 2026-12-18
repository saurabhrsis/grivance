// SSR smoke test: renders every route to string to catch runtime errors.
import { createServer } from "vite";
import React from "react";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router";

// ---- minimal browser stubs ----
const storage = new Map();
// seed a signed-in admin so dashboard routes render their real panels
storage.set(
  "ngp-grievance-auth",
  JSON.stringify({
    id: "A01",
    username: "admin",
    role: "Admin",
    name: "Sample Administrator",
    designation: "Sample district review role",
    department: "Nagpur District · sample workspace",
    email: "admin@example.invalid",
  })
);
globalThis.localStorage = {
  getItem: (k) => (storage.has(k) ? storage.get(k) : null),
  setItem: (k, v) => storage.set(k, String(v)),
  removeItem: (k) => storage.delete(k),
};
globalThis.window = globalThis;
globalThis.scrollTo = () => {};
globalThis.print = () => {};
globalThis.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
globalThis.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
globalThis.document = {
  createElement: () => ({ style: {}, click() {}, setAttribute() {}, appendChild() {} }),
  body: { appendChild() {}, removeChild() {} },
  addEventListener() {},
  removeEventListener() {},
  getElementById: () => null,
};

const routes = [
  "/", "/about", "/departments", "/faq", "/contact",
  "/raise-complaint", "/track-complaint", "/gallery",
  "/terms", "/privacy", "/login", "/forgot-password", "/reset-password",
  "/dashboard", "/dashboard/complaints", "/dashboard/complaints/new",
  "/dashboard/escalated", "/dashboard/departments", "/dashboard/sub-departments",
  "/dashboard/posts", "/dashboard/users", "/dashboard/super-users",
  "/dashboard/notifications", "/dashboard/reports", "/dashboard/raise-complaint",
  "/dashboard/assigned-departments", "/dashboard/profile",
];

const server = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});

try {
  const { default: App } = await server.ssrLoadModule("/src/App.jsx");
  const { PreferencesProvider } = await server.ssrLoadModule("/src/context/PreferencesContext.jsx");
  const { config: httpConfig, request, withFallback } = await server.ssrLoadModule("/src/services/httpClient.js");
  const { migrateLegacyStorage } = await server.ssrLoadModule("/src/data/storageMigration.js");
  if (!httpConfig.PROTOTYPE_MODE) throw new Error("Prototype network guard is not enabled");

  const migrationMap = new Map([
    ["jlg-lang", "mr"],
    ["jlg-grievance-auth", "legacy-session"],
    ["jlg-grievance-store-v2", "legacy-store"],
    ["ngp-grievance-store-v2", "older-prototype-store"],
    ["ngp-auth-token", "stale-token"],
    ["ngp-grievance-auth", JSON.stringify({ username: "admin", password: "sample-only", token: "stale-token", name: "Sample Administrator" })],
    ["ngp-grievance-store-v3", "current-sample-store"],
  ]);
  const migrationStorage = {
    get length() { return migrationMap.size; },
    key: (index) => [...migrationMap.keys()][index] ?? null,
    getItem: (key) => migrationMap.get(key) ?? null,
    setItem: (key, value) => migrationMap.set(key, String(value)),
    removeItem: (key) => migrationMap.delete(key),
  };
  migrateLegacyStorage(migrationStorage);
  const migratedUser = JSON.parse(migrationStorage.getItem("ngp-grievance-auth"));
  if (migrationStorage.getItem("ngp-lang") !== "mr" || migratedUser.password || migratedUser.token ||
      migrationStorage.getItem("ngp-grievance-store-v2") || migrationStorage.getItem("ngp-auth-token") ||
      migrationStorage.getItem("ngp-grievance-store-v3") !== "current-sample-store") {
    throw new Error("Legacy storage migration did not preserve only safe prototype state");
  }
  console.log("legacy storage migration pass (old sessions/records removed, saved credentials stripped)");

  const originalFetch = globalThis.fetch;
  let fetchCalls = 0;
  globalThis.fetch = async (...args) => {
    fetchCalls += 1;
    return originalFetch(...args);
  };
  try {
    let blocked = false;
    try {
      await request("/prototype-guard-smoke-check");
    } catch (error) {
      blocked = error?.payload?.status === "PROTOTYPE_MODE" && error?.isNetworkError === true;
    }
    if (!blocked) throw new Error("HTTP request did not fail closed in prototype mode");
    const fallback = await withFallback(
      () => { throw new Error("The API callback must not run in prototype mode"); },
      () => ({ localFixture: true })
    );
    if (!fallback?.localFixture || fetchCalls !== 0) {
      throw new Error(`Unexpected fallback or network activity (fetch calls: ${fetchCalls})`);
    }
    console.log("prototype network guard pass (0 fetch calls)");
  } finally {
    globalThis.fetch = originalFetch;
  }

  const render = (route) =>
    renderToString(
      React.createElement(
        MemoryRouter,
        { initialEntries: [route] },
        React.createElement(PreferencesProvider, null, React.createElement(App))
      )
    );

  console.log("signed-in pass (admin)");
  for (const route of routes) {
    // when signed in, /login redirects to /dashboard → intentionally empty
    const min = route === "/login" ? 0 : 200;
    const html = render(route);
    if (html.length < min) throw new Error(`Suspiciously small render (${html.length}) for ${route}`);
    console.log("OK  ", route.padEnd(36), html.length, "chars");
  }

  console.log("\nsigned-out pass");
  storage.clear();
  for (const route of ["/", "/login", "/forgot-password", "/reset-password", "/track-complaint"]) {
    // when signed out, /dashboard would redirect; public routes must render fully
    const html = render(route);
    if (html.length < 200) throw new Error(`Suspiciously small render (${html.length}) for ${route}`);
    console.log("OK  ", route.padEnd(36), html.length, "chars");
  }
  // signed-out /dashboard must redirect (render empty is fine)
  console.log("OK   /dashboard (redirect)", render("/dashboard").length, "chars");

  console.log("\nAll routes rendered without runtime errors.");
} finally {
  await server.close();
}
