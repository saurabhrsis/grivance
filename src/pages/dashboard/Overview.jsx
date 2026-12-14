import React, { useState, useEffect } from "react";
import { Link } from "react-router";
import {
  Inbox, Clock, CheckCircle2, AlertTriangle, TrendingUp, ArrowRight,
  FilePlus2, BarChart3, Bell, Building2,
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, BarChart, Bar, Legend,
} from "recharts";
import { useAuth } from "../../context/AuthContext";
import { counts, list } from "../../data/store";
import { monthlyTrend as trendSeed, departmentWise as deptWiseSeed, statusSummary as statusSeed } from "../../data/mock";
import { officeApi } from "../../services/officeApi";
import { toNameValueGraph, toStatusGraph, toTrendGraph } from "../../services/adapters";
import { StatCard, StatusBadge, PriorityBadge, Timeline, Modal, Avatar, ProgressRing } from "../../components/ui";
import { formatDate } from "../../lib/cn";

const COLORS = ["#38bdf8", "#f59e0b", "#10b981", "#8b5cf6", "#64748b", "#f43f5e"];

function ChartCard({ title, subtitle, children, action }) {
  return (
    <div className="card p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-bold text-ink-900">{title}</h3>
          {subtitle && <p className="mt-0.5 text-xs text-ink-400">{subtitle}</p>}
        </div>
        {action}
      </div>
      <div className="mt-5">{children}</div>
    </div>
  );
}

export default function Overview() {
  const { user } = useAuth();
  const c = counts();
  const complaints = list("complaints");
  const notifications = list("notifications").slice(0, 4);
  const [detail, setDetail] = useState(null);

  // live chart data from the API (seed data while unreachable)
  const [monthlyTrend, setTrend] = useState(trendSeed);
  const [departmentWise, setDeptChart] = useState(deptWiseSeed);
  const [statusSummary, setStatusChart] = useState(statusSeed);
  useEffect(() => {
    let alive = true;
    const pull = async (fn, apply) => {
      try {
        const r = await fn();
        const d = r?.data;
        if (alive && d?.status === "SUCCESS" && Array.isArray(d.graphData) && d.graphData.length) apply(d.graphData);
      } catch { /* seed stays */ }
    };
    pull(() => officeApi.report.monthlyGraph(), (g) => setTrend(toTrendGraph(g)));
    pull(() => officeApi.report.departmentWiseGraph({}), (g) => setDeptChart(toNameValueGraph(g)));
    pull(() => officeApi.report.statusWiseGraph({}), (g) => setStatusChart(toStatusGraph(g)));
    return () => { alive = false; };
  }, []);

  const recent = [...complaints]
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .slice(0, 6);

  return (
    <div className="space-y-7">
      {/* Welcome */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-900">
            Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"},{" "}
            {user?.name?.replace(/^(Shri|Smt\.|Dr\.)\s*/, "").split(" ")[0]} 👋
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Here’s what’s happening across the district grievance system today.
          </p>
        </div>
        <div className="flex gap-2.5">
          <Link to="/dashboard/reports" className="btn-ghost btn-sm">
            <BarChart3 size={15} /> View reports
          </Link>
          {user?.role === "Customer Care" ? (
            <Link to="/dashboard/raise-complaint" className="btn-primary btn-sm">
              <FilePlus2 size={15} /> Raise complaint
            </Link>
          ) : (
            <Link to="/dashboard/complaints" className="btn-primary btn-sm">
              <Inbox size={15} /> Open complaint queue
            </Link>
          )}
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Inbox} label="Total Complaints" value={c.total.toLocaleString("en-IN")} sub="All time · district wide" tone="royal" />
        <StatCard icon={Clock} label="In Progress" value={c.inProgress} sub={`${c.new} new awaiting assignment`} tone="amber" />
        <StatCard icon={CheckCircle2} label="Resolved" value={c.resolved.toLocaleString("en-IN")} sub={`${c.resolutionRate}% resolution rate`} tone="emerald" />
        <StatCard icon={AlertTriangle} label="Escalated" value={c.escalated} sub="SLA breached · collector review" tone="rose" />
      </div>

      {/* Charts row */}
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <ChartCard
          title="Complaint trend"
          subtitle="Registered vs resolved: last 6 months"
          action={
            <span className="chip bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
              <TrendingUp size={13} /> +12% resolution
            </span>
          }
        >
          <div className="h-[290px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrend} margin={{ top: 5, right: 5, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="gReg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b66f3" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#3b66f3" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gRes" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ff7420" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#ff7420" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e3eaf2" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#6b93a2" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "#6b93a2" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: "1px solid #e3eaf2", fontSize: 12, boxShadow: "0 8px 30px rgba(18,33,42,.08)" }}
                />
                <Area type="monotone" dataKey="registered" stroke="#2850e0" strokeWidth={2.5} fill="url(#gReg)" name="Registered" />
                <Area type="monotone" dataKey="resolved" stroke="#f06208" strokeWidth={2.5} fill="url(#gRes)" name="Resolved" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Status distribution" subtitle="Live snapshot of all complaints">
          <div className="h-[290px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusSummary}
                  dataKey="value"
                  nameKey="label"
                  innerRadius={62}
                  outerRadius={95}
                  paddingAngle={3}
                  cornerRadius={6}
                >
                  {statusSummary.map((entry, i) => (
                    <Cell key={entry.label} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: "1px solid #e3eaf2", fontSize: 12 }}
                />
                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  iconSize={8}
                  formatter={(v) => <span style={{ fontSize: 11, color: "#4c7887" }}>{v}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Bottom row */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent complaints */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between border-b border-ink-100 px-6 py-4">
            <h3 className="font-bold text-ink-900">Recent complaints</h3>
            <Link to="/dashboard/complaints" className="flex items-center gap-1 text-sm font-semibold text-royal-600 hover:underline">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="table-x">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Department</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((x) => (
                  <tr key={x.id}>
                    <td><span className="font-mono text-xs font-semibold text-royal-700">{x.id}</span></td>
                    <td>
                      <p className="max-w-[220px] truncate font-semibold text-ink-800">{x.title}</p>
                      <p className="text-xs text-ink-400">{x.village}, {x.taluka}</p>
                    </td>
                    <td className="max-w-[150px] truncate text-xs">{x.department}</td>
                    <td><PriorityBadge priority={x.priority} /></td>
                    <td><StatusBadge status={x.status} /></td>
                    <td className="text-right">
                      <button className="btn-soft btn-sm" onClick={() => setDetail(x)}>View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6">
          {/* Department-wise */}
          <ChartCard title="Department-wise load" subtitle="Top departments this quarter">
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departmentWise.slice(0, 5)} layout="vertical" margin={{ left: 4, right: 12, top: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e3eaf2" horizontal={false} />
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: "#4c7887" }} axisLine={false} tickLine={false} width={86} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e3eaf2", fontSize: 12 }} />
                  <Bar dataKey="value" fill="#3b66f3" radius={[0, 8, 8, 0]} barSize={18} name="Complaints" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          {/* Notifications */}
          <div className="card">
            <div className="flex items-center justify-between border-b border-ink-100 px-6 py-4">
              <h3 className="font-bold text-ink-900">Notifications</h3>
              <Link to="/dashboard/notifications" className="text-sm font-semibold text-royal-600 hover:underline">
                See all
              </Link>
            </div>
            <ul className="divide-y divide-ink-100">
              {notifications.map((n) => (
                <li key={n.id} className="flex gap-3 px-6 py-3.5">
                  <span
                    className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                      n.type === "escalation" ? "bg-rose-500" : n.type === "resolution" ? "bg-emerald-500" : "bg-royal-400"
                    }`}
                  />
                  <div>
                    <p className="text-sm font-semibold leading-snug text-ink-800">{n.title}</p>
                    <p className="mt-0.5 text-xs text-ink-400">{n.time}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Complaint detail modal */}
      <Modal open={!!detail} onClose={() => setDetail(null)} title={detail ? `${detail.id} · ${detail.title}` : ""} wide>
        {detail && (
          <div className="grid gap-7 sm:grid-cols-2">
            <div>
              <div className="flex flex-wrap gap-2">
                <StatusBadge status={detail.status} />
                <PriorityBadge priority={detail.priority} />
              </div>
              <dl className="mt-5 divide-y divide-ink-100 rounded-2xl border border-ink-100">
                {[
                  ["Applicant", detail.applicant],
                  ["Category", detail.category],
                  ["Department", detail.department],
                  ["Location", `${detail.village}, ${detail.taluka}`],
                  ["Registered", formatDate(detail.createdAt)],
                  ["SLA", `${detail.slaDays} days`],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between px-5 py-3">
                    <dt className="text-sm text-ink-500">{k}</dt>
                    <dd className="text-sm font-semibold text-ink-800">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-5 rounded-2xl bg-sand-50 p-5 text-sm leading-relaxed text-ink-600">{detail.description}</p>
            </div>
            <div>
              <h4 className="text-sm font-semibold uppercase tracking-wider text-ink-400">Status timeline</h4>
              <div className="mt-5">
                <Timeline items={detail.timeline} />
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
