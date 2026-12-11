import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Lock, KeyRound, CheckCircle2, AlertCircle, Eye, EyeOff } from "lucide-react";
import AuthShell from "./AuthShell";
import { Field, Input } from "../../components/ui";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    if (pw.length < 8) return setError("Password must be at least 8 characters long");
    if (pw !== confirm) return setError("Passwords do not match");
    setError("");
    setDone(true);
    setTimeout(() => navigate("/login"), 1800);
  };

  return (
    <AuthShell title="Set a new password" subtitle="Choose a strong password for your office account. Minimum 8 characters.">
      {done ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center animate-pop">
          <CheckCircle2 size={42} className="mx-auto text-emerald-600" />
          <h2 className="mt-4 text-lg font-bold text-emerald-800">Password reset successfully!</h2>
          <p className="mt-2 text-sm text-emerald-700/80">Redirecting you to the sign-in page…</p>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          {error && (
            <p className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-600">
              <AlertCircle size={16} /> {error}
            </p>
          )}

          <Field label="New password">
            <div className="relative">
              <Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
              <Input className="pl-11 pr-11" type={show ? "text" : "password"} placeholder="Minimum 8 characters"
                value={pw} onChange={(e) => setPw(e.target.value)} autoFocus />
              <button type="button" onClick={() => setShow(!show)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600">
                {show ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </Field>

          <Field label="Confirm new password">
            <div className="relative">
              <KeyRound size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
              <Input className="pl-11" type={show ? "text" : "password"} placeholder="Repeat the password"
                value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            </div>
          </Field>

          {/* strength hints */}
          <div className="flex gap-1.5">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  pw.length > i * 3 + 2
                    ? pw.length >= 12 ? "bg-emerald-500" : "bg-amber-400"
                    : "bg-ink-100"
                }`}
              />
            ))}
          </div>

          <button type="submit" className="btn-primary w-full py-3">
            <KeyRound size={16} /> Reset password
          </button>
        </form>
      )}

      <p className="mt-8 text-center text-sm text-ink-500">
        <Link to="/login" className="font-semibold text-ocean-600 hover:underline">Back to sign in</Link>
      </p>
    </AuthShell>
  );
}
