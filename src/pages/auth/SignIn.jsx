import React, { useState } from "react";
import { Link, useNavigate, Navigate } from "react-router";
import { User, Lock, LogIn, AlertCircle, Info, Eye, EyeOff } from "lucide-react";
import AuthShell from "./AuthShell";
import { useAuth } from "../../context/AuthContext";
import { Field, Input } from "../../components/ui";
import { clsx } from "../../lib/cn";

export default function SignIn() {
  const { user, login, demoAccounts } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await login(username, password);
    setBusy(false);
    if (res.ok) navigate("/dashboard");
    else setError(res.error);
  };

  return (
    <AuthShell
      title="Office Login"
      subtitle="Sign in to the grievance management dashboard. Access is restricted to authorised department and district officials."
    >
      <form onSubmit={submit} className="space-y-5">
        {error && (
          <p className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-600">
            <AlertCircle size={17} /> {error}
          </p>
        )}

        <Field label="User ID">
          <div className="relative">
            <User size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
            <Input className="pl-11" placeholder="e.g. admin" value={username}
              onChange={(e) => setUsername(e.target.value)} autoFocus />
          </div>
        </Field>

        <Field label="Password">
          <div className="relative">
            <Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
            <Input className="pl-11 pr-11" type={showPw ? "text" : "password"} placeholder="••••••••"
              value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" onClick={() => setShowPw(!showPw)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600">
              {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </Field>

        <div className="flex items-center justify-between text-sm">
          <label className="flex cursor-pointer items-center gap-2 text-ink-600">
            <input type="checkbox" className="h-4 w-4 rounded border-ink-300 text-ocean-600 focus:ring-ocean-400" />
            Remember me
          </label>
          <Link to="/forgot-password" className="font-semibold text-ocean-600 hover:underline">
            Forgot password?
          </Link>
        </div>

        <button type="submit" disabled={busy} className="btn-primary w-full py-3">
          {busy ? "Signing in…" : <><LogIn size={17} /> Sign in</>}
        </button>
      </form>

      {/* Demo accounts */}
      <div className="mt-8 rounded-2xl border border-ocean-100 bg-ocean-50/60 p-5">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ocean-700">
          <Info size={14} /> Demo accounts
        </p>
        <div className="mt-3 space-y-2">
          {demoAccounts.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => { setUsername(a.username); setPassword(a.password); setError(""); }}
              className="flex w-full items-center justify-between rounded-xl border border-ocean-100 bg-white px-4 py-2.5 text-left transition-all hover:border-ocean-300 hover:shadow-soft"
            >
              <div>
                <p className="text-sm font-semibold text-ink-800">{a.role}</p>
                <p className="text-xs text-ink-400">{a.name} · {a.department}</p>
              </div>
              <code className="rounded-lg bg-ink-50 px-2.5 py-1 text-xs font-semibold text-ink-600">
                {a.username} / {a.password}
              </code>
            </button>
          ))}
        </div>
        <p className="mt-2.5 text-[11px] leading-relaxed text-ink-400">
          Click any card to autofill credentials. When the backend from <code>.env</code> is online,
          sign-in goes through <code>POST /user/login</code>; offline, these demo accounts keep the
          portal usable (VITE_USE_MOCK_FALLBACK).
        </p>
      </div>
    </AuthShell>
  );
}
