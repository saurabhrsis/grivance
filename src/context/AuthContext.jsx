import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { subscribe, list } from "../data/store";

/* ------------ generic reactive store hook ------------ */
export function useStore(coll) {
  const [snapshot, setSnapshot] = useState(() => list(coll));
  useEffect(() => {
    setSnapshot(list(coll));
    return subscribe(() => setSnapshot([...list(coll)]));
  }, [coll]);
  return snapshot;
}

/* ------------ auth (demo, role based) ------------ */
const AUTH_KEY = "rng-grievance-auth";

const DEMO_ACCOUNTS = [
  {
    id: "A01",
    username: "admin",
    password: "admin123",
    role: "Admin",
    name: "Smt. A. R. Deshmukh",
    designation: "District Collector",
    department: "Collectorate, Ratnagiri",
    email: "collector.ratnagiri@example.gov.in",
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
    department: "Collectorate, Ratnagiri",
    email: "pkadam@example.gov.in",
  },
];

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(AUTH_KEY)) || null;
    } catch {
      return null;
    }
  });

  const login = (username, password) => {
    const acc = DEMO_ACCOUNTS.find(
      (a) => a.username === username.trim().toLowerCase() && a.password === password
    );
    if (!acc) return { ok: false, error: "Invalid username or password." };
    localStorage.setItem(AUTH_KEY, JSON.stringify(acc));
    setUser(acc);
    return { ok: true, user: acc };
  };

  const logout = () => {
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
