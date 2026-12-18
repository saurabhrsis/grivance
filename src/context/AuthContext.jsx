import React, { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { subscribe, list } from "../data/store";
import { officeApi } from "../services/officeApi";
import { setToken, clearToken, onSessionExpired, config } from "../services/httpClient";

/* ------------ generic reactive store hook (concurrent-safe) ------------ */
export function useStore(coll) {
  return useSyncExternalStore(
    subscribe,
    () => list(coll),
    () => list(coll)
  );
}

/* ------------ synthetic demo authentication (no live government login) ------------ */
const AUTH_KEY = "ngp-grievance-auth";

const DEMO_ACCOUNTS = [
  {
    id: "A01",
    username: "admin",
    password: "admin123",
    role: "Admin",
    name: "Demo Administrator",
    designation: "Demo district review role",
    department: "Nagpur District · demo workspace",
    email: "admin@example.invalid",
  },
  {
    id: "A02",
    username: "officer",
    password: "officer123",
    role: "Department User",
    name: "Demo Department Officer",
    designation: "Demo department role",
    department: "Public Works (PWD)",
    email: "officer@example.invalid",
  },
  {
    id: "A03",
    username: "care",
    password: "care123",
    role: "Customer Care",
    name: "Demo Customer Care User",
    designation: "Demo customer-care role",
    department: "Nagpur District · demo workspace",
    email: "care@example.invalid",
  },
  {
    id: "A04",
    username: "super",
    password: "super123",
    role: "Super User",
    name: "Demo District Reviewer",
    designation: "Demo review role",
    department: "Nagpur District · demo workspace",
    email: "reviewer@example.invalid",
  },
];

/** Legacy backend userType strings → our role names. */
function mapRole(userType = "") {
  const t = String(userType).toLowerCase();
  if (t.includes("admin")) return "Admin";
  if (t.includes("customer")) return "Customer Care";
  if (t.includes("super")) return "Super User";
  return "Department User";
}

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(AUTH_KEY)) || null;
    } catch {
      return null;
    }
  });

  // react to JWT expiry reported by the API layer (legacy contract: JWT_INVALID)
  useEffect(() => {
    return onSessionExpired(() => {
      localStorage.removeItem(AUTH_KEY);
      setUser(null);
    });
  }, []);

  /** API-compatible local sign-in; prototype mode never sends credentials over the network. */
  const login = async (userId, password) => {
    const uid = userId.trim();
    try {
      const res = await officeApi.auth.login({ userId: uid, password });
      const d = res?.data || {};
      if (d.status === "SUCCESS") {
        if (d.token) setToken(d.token); // legacy JWT → cookie + storage
        const acc = {
          id: d.userId || uid,
          username: uid,
          role: mapRole(d.userType),
          name: d.userName || uid,
          designation: d.postName || "",
          department: d.departmentName || "",
          email: d.emailId || d.email || "",
        };
        localStorage.setItem(AUTH_KEY, JSON.stringify(acc));
        setUser(acc);
        return { ok: true, user: acc };
      }
      // Kept for legacy adapter compatibility; the prototype guard makes this path unreachable.
      return { ok: false, error: d.message || "Invalid user ID or password." };
    } catch (err) {
      const canFallback = config.MOCK_FALLBACK && err?.isNetworkError;
      if (!canFallback) return { ok: false, error: err?.message || "Sign in failed." };
      console.info("[auth] prototype mode: using local synthetic demo accounts");
    }

    // Public, synthetic local demo profile; no credentials leave this prototype.
    const matchedAccount = DEMO_ACCOUNTS.find(
      (a) => a.username === uid.toLowerCase() && a.password === password
    );
    if (!matchedAccount) return { ok: false, error: "Invalid user ID or password." };
    const { password: _demoPassword, ...acc } = matchedAccount;
    localStorage.setItem(AUTH_KEY, JSON.stringify(acc));
    setUser(acc);
    return { ok: true, user: acc };
  };

  const logout = () => {
    clearToken();
    localStorage.removeItem(AUTH_KEY);
    setUser(null);
  };

  return (
    <AuthCtx.Provider value={{ user, login, logout, demoAccounts: DEMO_ACCOUNTS }}>
      {children}
    </AuthCtx.Provider>
  );
}

export function useAuth() {
  return useContext(AuthCtx);
}
