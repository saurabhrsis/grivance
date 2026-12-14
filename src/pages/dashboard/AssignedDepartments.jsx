import React, { useState, useEffect } from "react";
import { Link } from "react-router";
import { Building2, Inbox, ArrowRight, ShieldCheck, Network, RefreshCcw, Users } from "lucide-react";
import { officeApi } from "../../services/officeApi";
import { list } from "../../data/store";
import { departments as mockDepartments } from "../../data/mock";
import { useAuth } from "../../context/AuthContext";
import { clsx } from "../../lib/cn";
import { EmptyState, Toast } from "../../components/ui";

const tones = ["from-royal-500 to-royal-700", "from-flame-400 to-flame-500", "from-emerald-500 to-emerald-600", "from-violet-500 to-violet-600", "from-sky-500 to-sky-600", "from-ink-500 to-ink-700"];

export default function AssignedDepartments() {
  const { user } = useAuth();
  const complaints = list("complaints");
  const [departments, setDepartments] = useState(mockDepartments);
  const [source, setSource] = useState("demo");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // load departments in the super user's access scope (legacy:
  // GET /department/get-user-access-wise-departments) with demo fallback
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await officeApi.department.getUserAccessWise();
        const d = res?.data || {};
        const rows = d.departmentList || d.departments || d.result || (Array.isArray(d.data) ? d.data : null);
        if (alive && Array.isArray(rows) && rows.length) {
          setDepartments(rows);
          setSource("live");
        }
      } catch {
        /* demo fallback already in place */
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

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
      <Toast toast={toast} onClose={() => setToast(null)} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-ink-900">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-royal-50 text-royal-600">
              <Building2 size={21} />
            </span>
            Assigned Departments
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Departments under your oversight as <b>{user?.designation || "Super User"}</b>: cross-department
            complaint visibility and escalation review.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <span className={clsx("chip", source === "live" ? "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200" : "bg-amber-50 text-amber-600 ring-1 ring-amber-200")}>
            <ShieldCheck size={13} /> {source === "live" ? "Live from backend" : "Demo scope (backend offline)"}
          </span>
          <button className="btn-ghost btn-sm" onClick={() => window.location.reload()}>
            <RefreshCcw size={14} /> Refresh
          </button>
        </div>
      </div>

      {/* summary strip */}
      <div className="grid gap-5 sm:grid-cols-3">
        <div className="card flex items-center gap-4 p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-royal-50 text-royal-600">
            <Building2 size={20} />
          </div>
          <div>
            <p className="text-2xl font-bold text-ink-900">{departments.length}</p>
            <p className="text-sm text-ink-500">Departments in scope</p>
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
            <p className="text-sm text-ink-500">Open complaints in scope</p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <Users size={20} />
          </div>
          <div>
            <p className="text-2xl font-bold text-ink-900">
              {departments.reduce((n, d) => n + (Number(d.talukas) || 9), 0)}
            </p>
            <p className="text-sm text-ink-500">Taluka units covered</p>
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
              <p className="mt-1 text-sm text-ink-500">{d.head || "Department head"} · {d.talukas || 9} talukas</p>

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

      {loading && (
        <div className="card">
          <EmptyState icon={Building2} title="Loading assigned departments…" text="Fetching your access scope from the backend." />
        </div>
      )}

      <div className="rounded-2xl border border-royal-100 bg-royal-50/50 p-5">
        <p className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-600">
          <ShieldCheck size={18} className="mt-0.5 shrink-0 text-emerald-500" />
          Super users see complaints across every department in their scope. Escalated (SLA-breached)
          complaints from these departments are queued in <b>Escalated Review</b> for district-level
          disposition: mirroring the weekly District Grievance Redressal Committee process.
        </p>
      </div>
    </div>
  );
}
