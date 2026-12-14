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

/* ------------ auth (real backend + demo fallback) ------------ */
const AUTH_KEY = "jlg-grievance-auth";

const DEMO_ACCOUNTS = [
  {
    id: "A01",
    username: "admin",
    password: "admin123",
    role: "Admin",
    name: "Smt. A. R. Deshmukh",
    designation: "District Collector",
    department: "Collector Office, Jalgaon",
    email: "collector.jalgaon@example.gov.in",
  },
  {
    id: "A02",
    username: "officer",
    password: "officer123",
    role: "Department User",
    name: "Shri R. K. Patil",
    designation: "Executive Engineer",
    department: "Public Works (PWD)",
    email: "rpatil@example.gov.in",
  },
  {
    id: "A03",
    username: "care",
    password: "care123",
    role: "Customer Care",
    name: "Smt. P. R. Kadam",
    designation: "Customer Care Executive",
    department: "Collector Office, Jalgaon",
    email: "pkadam@example.gov.in",
  },
  {
    id: "A04",
    username: "super",
    password: "super123",
    role: "Super User",
    name: "Shri G. T. Bhosale",
    designation: "Additional Collector",
    department: "Collector Office, Jalgaon",
    email: "addl.collector@example.gov.in",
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

  /**
   * Sign in against the real backend (`POST /user/login`, legacy payload
   * { userId, password }). When the backend is unreachable and mock fallback
   * is enabled, demo accounts keep the portal usable.
   */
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
      // backend responded but rejected the credentials: respect it
      return { ok: false, error: d.message || "Invalid user ID or password." };
    } catch (err) {
      const canFallback = config.MOCK_FALLBACK && err?.isNetworkError;
      if (!canFallback) return { ok: false, error: err?.message || "Sign in failed." };
      console.info("[auth] backend unreachable: using demo accounts");
    }

    // demo fallback (backend offline)
    const acc = DEMO_ACCOUNTS.find(
      (a) => a.username === uid.toLowerCase() && a.password === password
    );
    if (!acc) return { ok: false, error: "Invalid user ID or password." };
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
