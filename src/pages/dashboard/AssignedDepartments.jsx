import React from "react";
import { Link } from "react-router";
import { Building2, Inbox, ArrowRight, ShieldCheck, Network, Users } from "lucide-react";
import { list } from "../../data/store";
import { departments as mockDepartments } from "../../data/mock";
import { useAuth } from "../../context/AuthContext";
import { clsx } from "../../lib/cn";

const tones = ["from-royal-500 to-royal-700", "from-flame-400 to-flame-500", "from-emerald-500 to-emerald-600", "from-violet-500 to-violet-600", "from-sky-500 to-sky-600", "from-ink-500 to-ink-700"];

export default function AssignedDepartments() {
  const { user } = useAuth();
  const complaints = list("complaints");
  const departments = mockDepartments;

  const statFor = (name) => {
    const rows = complaints.filter((c) => c.department === name || c.department?.startsWith(name.slice(0, 12)));
    return {
      total: rows.length,
      open: rows.filter((c) => c.status === "New" || c.status === "In Progress" || c.status === "Re-opened").length,
      resolved: rows.filter((c) => c.status === "Resolved" || c.status === "Closed").length,
    };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-ink-900">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-royal-50 text-royal-600">
              <Building2 size={21} />
            </span>
            Sample department scope
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Fictional department list and complaint counts for the <b>{user?.designation || "sample reviewer"}</b> role. No real access scope or district review is represented.
          </p>
        </div>
        <span className="chip bg-amber-50 text-amber-700 ring-1 ring-amber-200">
          <ShieldCheck size={13} /> Local synthetic fixtures only
        </span>
      </div>

      {/* summary strip */}
      <div className="grid gap-5 sm:grid-cols-3">
        <div className="card flex items-center gap-4 p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-royal-50 text-royal-600">
            <Building2 size={20} />
          </div>
          <div>
            <p className="text-2xl font-bold text-ink-900">{departments.length}</p>
            <p className="text-sm text-ink-500">Sample departments</p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <Inbox size={20} />
          </div>
          <div>
            <p className="text-2xl font-bold text-ink-900">
              {departments.reduce((n, d) => n + statFor(d.name || d.departmentName).open, 0)}
            </p>
            <p className="text-sm text-ink-500">Open sample records</p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <Users size={20} />
          </div>
          <div>
            <p className="text-2xl font-bold text-ink-900">
              14
            </p>
            <p className="text-sm text-ink-500">District talukas · not coverage reports</p>
          </div>
        </div>
      </div>

      {/* department cards */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {departments.map((d, i) => {
          const name = d.name || d.departmentName || "Department";
          const s = statFor(name);
          return (
            <div key={d.id || d._id || name} className="card group flex flex-col p-6 transition-all hover:-translate-y-1 hover:shadow-lift">
              <div className="flex items-start justify-between">
                <div className={clsx("flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-soft bg-linear-to-br", tones[i % tones.length])}>
                  <Building2 size={20} />
                </div>
                <span className="chip bg-royal-50 text-royal-700 ring-1 ring-royal-100">
                  <Network size={12} /> {d.code || "DEPT"}
                </span>
              </div>
              <h3 className="mt-4 font-bold text-ink-900">{name}</h3>
              <p className="mt-1 text-sm text-ink-500">{d.head || "Sample role"} · example coverage: {d.talukas || 14} talukas</p>

              <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-sand-50 p-3.5 text-center">
                <div>
                  <p className="text-lg font-bold text-ink-900">{s.total}</p>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-400">Total</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-amber-600">{s.open}</p>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-400">Open</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-emerald-600">{s.resolved}</p>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-400">Resolved</p>
                </div>
              </div>

              <Link to="/dashboard/complaints" className="btn-soft btn-sm mt-4 w-full">
                View complaints <ArrowRight size={13} />
              </Link>
            </div>
          );
        })}
      </div>

      <div role="note" className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-relaxed text-amber-900">
        These fictional departments, routing examples and local counts do not represent official assignments,
        committee activity, service performance, or district action.
      </div>
    </div>
  );
}
