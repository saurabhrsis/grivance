import React from "react";
import { Link } from "react-router-dom";
import { district } from "../../data/district";
import { ShieldCheck, ArrowLeft } from "lucide-react";

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="flex min-h-screen">
      {/* Left — brand panel */}
      <div className="relative hidden w-[44%] overflow-hidden lg:block">
        <img src="/images/hero-ratnagiri.jpg" alt="Ratnagiri coast" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-ink-950/92 via-ocean-950/75 to-ocean-800/50" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-ocean-500 to-ocean-700 shadow-soft">
              <svg width="24" height="24" viewBox="0 0 64 64" fill="none">
                <path d="M18 40c6-16 22-16 28 0" stroke="#fb7d38" strokeWidth="6" strokeLinecap="round" />
                <circle cx="32" cy="23" r="7" fill="#fff" />
                <path d="M20 48h24" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".85" />
              </svg>
            </span>
            <span>
              <span className="block font-bold text-white">{district.portalName}</span>
              <span className="block text-xs text-ocean-200">{district.name} District Administration</span>
            </span>
          </Link>

          <div>
            <h2 className="max-w-md text-3xl font-bold leading-snug text-white">
              Grievance redressal that is <span className="text-sunset-300">transparent</span>,{" "}
              <span className="text-ocean-300">time-bound</span> and citizen-first.
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-ocean-100/85">
              The office dashboard for departments, customer care and district administrators of
              Ratnagiri — monitor every complaint from registration to citizen-verified closure.
            </p>
            <div className="mt-8 flex items-center gap-3 text-sm text-ocean-100/80">
              <ShieldCheck size={18} className="text-emerald-300" />
              Role-based access · Secure sessions · Full audit trail
            </div>
          </div>

          <p className="text-xs text-ocean-200/60">
            © {new Date().getFullYear()} District Administration, {district.name} · Government of Maharashtra
          </p>
        </div>
      </div>

      {/* Right — form panel */}
      <div className="flex flex-1 flex-col bg-sand-50">
        <div className="flex items-center justify-between px-8 pt-8">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-ink-500 hover:text-ocean-600">
            <ArrowLeft size={16} /> Back to portal
          </Link>
          <Link to="/" className="flex items-center gap-2 lg:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-ocean-500 to-ocean-700">
              <svg width="18" height="18" viewBox="0 0 64 64" fill="none">
                <path d="M18 40c6-16 22-16 28 0" stroke="#fb7d38" strokeWidth="6" strokeLinecap="round" />
                <circle cx="32" cy="23" r="7" fill="#fff" />
              </svg>
            </span>
            <span className="text-sm font-bold text-ink-900">{district.portalName}</span>
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 py-10">
          <div className="w-full max-w-md animate-fadeUp">
            <h1 className="text-2xl font-bold tracking-tight text-ink-900">{title}</h1>
            {subtitle && <p className="mt-2 text-sm leading-relaxed text-ink-500">{subtitle}</p>}
            <div className="mt-8">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
