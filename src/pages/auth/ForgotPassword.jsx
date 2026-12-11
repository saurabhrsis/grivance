import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Smartphone, ArrowRight, CheckCircle2, ShieldCheck, KeyRound } from "lucide-react";
import AuthShell from "./AuthShell";
import { Field, Input } from "../../components/ui";
import { clsx } from "../../lib/cn";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("email"); // email | mobile
  const [value, setValue] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");

  const sendOtp = (e) => {
    e.preventDefault();
    const ok =
      mode === "email"
        ? /^\S+@\S+\.\S+$/.test(value)
        : value.replace(/\D/g, "").length === 10;
    if (!ok) {
      setError(mode === "email" ? "Enter a valid email address" : "Enter a valid 10-digit mobile number");
      return;
    }
    setError("");
    setOtpSent(true);
  };

  return (
    <AuthShell
      title="Forgot password"
      subtitle="Verify your registered email or mobile number and we will send a one-time password to reset your credentials."
    >
      {/* Mode switch */}
      <div className="flex rounded-2xl border border-ink-200 bg-white p-1.5">
        {[
          { id: "email", label: "Email OTP", icon: Mail },
          { id: "mobile", label: "Mobile OTP", icon: Smartphone },
        ].map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => { setMode(m.id); setValue(""); setOtpSent(false); setError(""); }}
            className={clsx(
              "flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all",
              mode === m.id
                ? "bg-gradient-to-r from-ocean-600 to-ocean-500 text-white shadow-soft"
                : "text-ink-500 hover:text-ocean-700"
            )}
          >
            <m.icon size={16} /> {m.label}
          </button>
        ))}
      </div>

      {!otpSent ? (
        <form onSubmit={sendOtp} className="mt-7 space-y-5">
          {error && <p className="rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-600">{error}</p>}
          <Field
            label={mode === "email" ? "Registered email" : "Registered mobile"}
            hint="Demo: enter any valid email / 10-digit number"
          >
            <div className="relative">
              {mode === "email" ? (
                <Mail size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
              ) : (
                <Smartphone size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
              )}
              <Input
                className="pl-11"
                placeholder={mode === "email" ? "you@example.gov.in" : "98765 43210"}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                autoFocus
              />
            </div>
          </Field>
          <button type="submit" className="btn-primary w-full py-3">
            Send OTP <ArrowRight size={16} />
          </button>
        </form>
      ) : (
        <div className="mt-7 animate-fadeUp">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
              <CheckCircle2 size={17} /> OTP sent to {mode === "email" ? value : `+91 ${value}`}
            </p>
            <p className="mt-1 text-xs text-emerald-600/80">Valid for 10 minutes. (Demo: enter any 6 digits)</p>
          </div>

          <div className="mt-6">
            <Field label="Enter OTP">
              <Input
                className="text-center text-lg font-bold tracking-[0.5em]"
                placeholder="• • • • • •"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                autoFocus
              />
            </Field>
          </div>

          <button
            className="btn-primary mt-5 w-full py-3"
            onClick={() => {
              if (otp.length === 6) navigate("/reset-password");
            }}
            disabled={otp.length !== 6}
          >
            <KeyRound size={16} /> Verify & reset password
          </button>
          <button className="btn-ghost mt-3 w-full" onClick={() => setOtpSent(false)}>
            Change {mode === "email" ? "email" : "mobile"} / resend OTP
          </button>
        </div>
      )}

      <p className="mt-8 flex items-start gap-2 rounded-xl bg-sand-100 p-4 text-xs leading-relaxed text-ink-500">
        <ShieldCheck size={18} className="mt-0.5 shrink-0 text-emerald-500" />
        For security, password resets are allowed only for registered office accounts. If you are a citizen,
        you don’t need an account — use the complaint ID and mobile number to track your complaints.
      </p>

      <p className="mt-6 text-center text-sm text-ink-500">
        Remembered it?{" "}
        <Link to="/login" className="font-semibold text-ocean-600 hover:underline">Back to sign in</Link>
      </p>
    </AuthShell>
  );
}
