// SSR smoke test: renders every route to string to catch runtime errors.
import { createServer } from "vite";
import React from "react";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router";

// ---- minimal browser stubs ----
const storage = new Map();
// seed a signed-in admin so dashboard routes render their real panels
storage.set(
  "rng-grievance-auth",
  JSON.stringify({
    id: "A01",
    username: "admin",
    role: "Admin",
    name: "Smt. A. R. Deshmukh",
    designation: "District Collector",
    department: "Collectorate, Ratnagiri",
    email: "collector.ratnagiri@example.gov.in",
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
  "/raise-complaint", "/track-complaint", "/complaints",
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
  for (const route of ["/", "/login", "/forgot-password", "/reset-password", "/track-complaint", "/complaints"]) {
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
