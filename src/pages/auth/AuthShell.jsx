import React from "react";
import { Link } from "react-router";
import { district } from "../../data/district";
import { ShieldCheck, ArrowLeft } from "lucide-react";

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="flex min-h-screen">
      {/* Left: brand panel */}
      <div className="relative hidden w-[44%] overflow-hidden lg:block">
        <img src="/images/hero-ratnagiri.jpg" alt="Ratnagiri coast" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-br from-ink-950/92 via-royal-950/75 to-royal-800/50" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <div className="flex items-center gap-3">
            <img src="/images/maharashtra-mudra.jpg" alt="Government of Maharashtra emblem" className="h-14 rounded-xl border border-white/10 object-cover" />
            <span>
              <span className="block text-sm font-bold text-white">{district.portalName}</span>
              <span className="block text-xs text-white/70">{district.name} District Administration</span>
            </span>
          </div>

          <div>
            <h2 className="max-w-md text-3xl font-bold leading-snug text-white">
              Grievance redressal that is <span className="text-flame-300">transparent</span>,{" "}
              <span className="text-royal-300">time-bound</span> and citizen-first.
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-white/80">
              The office dashboard for departments, customer care, super users and district
              administrators of Ratnagiri. Monitor every complaint from registration to
              citizen-verified closure.
            </p>
            <div className="mt-8 flex items-center gap-3 text-sm text-white/80">
              <ShieldCheck size={18} className="text-emerald-300" />
              Role-based access · Secure sessions · Full audit trail
            </div>
          </div>

          <p className="text-xs text-white/50">
            © {new Date().getFullYear()} District Administration, {district.name} · Government of Maharashtra
          </p>
        </div>
      </div>

      {/* Right: form panel */}
      <div className="flex flex-1 flex-col bg-sand-50">
        <div className="flex items-center justify-between px-8 pt-8">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-ink-500 hover:text-royal-600">
            <ArrowLeft size={16} /> Back to portal
          </Link>
          <Link to="/" className="flex items-center gap-2 lg:hidden">
            <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-ink-100 bg-card">
              <img src="/images/ratnagiri-logo.jpeg" alt="Ratnagiri emblem" className="h-full w-full object-contain" />
            </span>
            <span className="text-sm font-bold text-ink-900">{district.portalName}</span>
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 py-10">
          <div className="w-full max-w-md animate-fadeUp">
            <div className="mb-6 hidden items-center justify-center gap-3 lg:flex">
              <span className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border border-ink-100 bg-card shadow-soft">
                <img src="/images/ratnagiri-logo.jpeg" alt="Ratnagiri emblem" className="h-full w-full object-contain" />
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-ink-900">{title}</h1>
            {subtitle && <p className="mt-2 text-sm leading-relaxed text-ink-500">{subtitle}</p>}
            <div className="mt-8">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
