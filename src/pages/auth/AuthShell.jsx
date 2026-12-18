import React from "react";
import { Link } from "react-router";
import { district } from "../../data/district";
import { ShieldCheck, ArrowLeft } from "lucide-react";

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="flex min-h-screen lg:h-screen lg:overflow-hidden">
      <div className="relative hidden w-[44%] overflow-hidden lg:block">
        <img src="/images/nagpur-hero-1.svg" alt="Original stylized Nagpur city illustration; not a photograph" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-br from-ink-950/92 via-royal-950/75 to-royal-800/50" />
        <div className="relative flex h-full flex-col justify-between overflow-hidden p-10">
          <div className="flex items-center gap-3">
            <img src="/images/nagpur-logo.svg" alt="Custom Nagpur prototype mark, not an official seal" className="h-12 w-12 rounded-xl border border-white/10 object-contain p-1" />
            <span>
              <span className="block text-sm font-bold text-white">{district.portalName}</span>
              <span className="block text-xs text-white/70">Independent demonstration · Nagpur District</span>
            </span>
          </div>

          <div>
            <h2 className="max-w-md text-2xl font-bold leading-snug text-white xl:text-3xl">
              Explore a <span className="text-flame-300">Nagpur-focused</span> grievance workflow prototype.
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-white/80">
              The dashboard demonstrates sample roles, complaint queues and status flows. It is not connected to live Nagpur District offices or government systems.
            </p>
            <div className="mt-8 flex items-center gap-3 text-sm text-white/80">
              <ShieldCheck size={18} className="text-emerald-300" /> Demo accounts only · no production credentials
            </div>
          </div>

          <p className="text-xs text-white/50">Independent prototype · not an official Government of Maharashtra service</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col bg-sand-50 lg:overflow-y-auto">
        <div className="flex items-center justify-between px-8 pt-8">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-ink-500 hover:text-royal-600"><ArrowLeft size={16} /> Back to portal</Link>
          <Link to="/" className="flex items-center gap-2 lg:hidden">
            <img src="/images/nagpur-logo.svg" alt="Custom Nagpur prototype mark" className="h-9 w-9 object-contain" />
            <span className="text-sm font-bold text-ink-900">{district.portalName}</span>
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 py-10">
          <div className="w-full max-w-md animate-fadeUp">
            <div className="mb-6 hidden items-center justify-center gap-3 lg:flex">
              <img src="/images/nagpur-logo.svg" alt="Custom Nagpur prototype mark" className="h-14 w-14 object-contain" />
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
