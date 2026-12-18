import React, { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Lock, KeyRound, AlertCircle } from "lucide-react";
import AuthShell from "./AuthShell";
import { Field, Input } from "../../components/ui";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [previewed, setPreviewed] = useState(false);

  const submit = (event) => {
    event.preventDefault();
    if (password.length < 8) return setError("Enter at least 8 invented test characters for the preview");
    if (password !== confirm) return setError("The sample fields do not match");
    setError("");
    setPreviewed(true);
    setPassword("");
    setConfirm("");
  };

  return (
    <AuthShell title="Password reset preview" subtitle="Explore the confirmation screen with fictional test text. No account is changed and no new password is saved.">
      <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-950">Do not enter a real password. This prototype is not connected to an identity service.</div>
      {previewed ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center animate-pop">
          <KeyRound size={42} className="mx-auto text-amber-700" />
          <h2 className="mt-4 text-lg font-bold text-amber-900">No password was changed</h2>
          <p className="mt-2 text-sm text-amber-800">This was only a local UI preview. Sample account passwords remain unchanged.</p>
          <button type="button" onClick={() => navigate("/login")} className="btn-primary mt-5">Back to sample sign-in</button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          {error && <p role="alert" className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-600"><AlertCircle size={16} /> {error}</p>}
          <Field label="Fictional test password">
            <div className="relative"><Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" /><Input className="pl-11" type="password" placeholder="Invented text only" value={password} onChange={(event) => setPassword(event.target.value)} autoFocus /></div>
          </Field>
          <Field label="Repeat fictional test password">
            <div className="relative"><KeyRound size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" /><Input className="pl-11" type="password" placeholder="Repeat invented text" value={confirm} onChange={(event) => setConfirm(event.target.value)} /></div>
          </Field>
          <button type="submit" className="btn-primary w-full py-3"><KeyRound size={16} /> Preview local confirmation</button>
        </form>
      )}
      <p className="mt-8 text-center text-sm text-ink-500"><Link to="/login" className="font-semibold text-royal-600 hover:underline">Back to sample sign-in</Link></p>
    </AuthShell>
  );
}
