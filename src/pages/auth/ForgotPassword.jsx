import React, { useState } from "react";
import { Link } from "react-router";
import { Mail, Smartphone, ArrowRight, CheckCircle2, ShieldCheck, KeyRound } from "lucide-react";
import AuthShell from "./AuthShell";
import { Field, Input } from "../../components/ui";
import { clsx } from "../../lib/cn";

export default function ForgotPassword() {
  const [mode, setMode] = useState("email");
  const [value, setValue] = useState("");
  const [preview, setPreview] = useState(false);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");

  const startPreview = (event) => {
    event.preventDefault();
    const valid = mode === "email"
      ? /^\S+@\S+\.\S+$/.test(value)
      : value.replace(/\D/g, "").length === 10;
    if (!valid) {
      setError(mode === "email" ? "Enter a sample email address" : "Enter a fictional 10-digit test number");
      return;
    }
    setError("");
    setPreview(true);
  };

  return (
    <AuthShell title="Password reset sample" subtitle="This screen previews the reset flow only. No email, SMS, or OTP is sent, and no account password can be changed here.">
      <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-950">Use invented test details only. The public sample accounts keep their listed passwords.</div>
      <div className="flex rounded-2xl border border-ink-200 bg-card p-1.5">
        {[
          { id: "email", label: "Email preview", icon: Mail },
          { id: "mobile", label: "Mobile preview", icon: Smartphone },
        ].map((item) => (
          <button key={item.id} type="button" onClick={() => { setMode(item.id); setValue(""); setOtp(""); setPreview(false); setError(""); }} className={clsx("flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all", mode === item.id ? "bg-linear-to-r from-royal-600 to-royal-500 text-white shadow-soft" : "text-ink-500 hover:text-royal-700")}>
            <item.icon size={16} /> {item.label}
          </button>
        ))}
      </div>

      {!preview ? (
        <form onSubmit={startPreview} className="mt-7 space-y-5">
          {error && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-600">{error}</p>}
          <Field label={mode === "email" ? "Sample email" : "Fictional test mobile"} hint="No message will be sent. Do not enter a real email or mobile number.">
            <div className="relative">
              {mode === "email" ? <Mail size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" /> : <Smartphone size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />}
              <Input className="pl-11" placeholder={mode === "email" ? "sample@example.invalid" : "00000 00000"} value={value} onChange={(event) => setValue(event.target.value)} autoFocus />
            </div>
          </Field>
          <button type="submit" className="btn-primary w-full py-3">Preview reset step <ArrowRight size={16} /></button>
        </form>
      ) : (
        <div className="mt-7 animate-fadeUp">
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-amber-900"><CheckCircle2 size={17} /> No OTP or message was sent</p>
            <p className="mt-1 text-xs leading-relaxed text-amber-800">This is a local interface preview for {mode === "email" ? "email" : "mobile"} recovery. Any six digits continue to the next sample screen; this is not identity verification.</p>
          </div>
          <div className="mt-6">
            <Field label="Sample code"><Input className="text-center text-lg font-bold tracking-[0.5em]" placeholder="• • • • • •" maxLength={6} value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, ""))} /></Field>
          </div>
          <button className="btn-primary mt-5 w-full py-3" onClick={() => otp.length === 6 && (window.location.href = "/reset-password")} disabled={otp.length !== 6}><KeyRound size={16} /> Continue sample</button>
          <button className="btn-ghost mt-3 w-full" onClick={() => { setPreview(false); setOtp(""); }}>Restart sample step</button>
        </div>
      )}

      <p className="mt-8 flex items-start gap-2 rounded-xl bg-sand-100 p-4 text-xs leading-relaxed text-ink-500"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-emerald-500" /> Password reset is not connected to an account or identity provider. Return to sign-in and use a public sample credential; no real account can be reset here.</p>
      <p className="mt-6 text-center text-sm text-ink-500">Remembered it? <Link to="/login" className="font-semibold text-royal-600 hover:underline">Back to sample sign-in</Link></p>
    </AuthShell>
  );
}
