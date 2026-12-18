import React, { useState } from "react";
import {
  BarChart3, Download, Printer, TrendingUp, PieChart as PieIcon, Map, CalendarRange,
} from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell, AreaChart, Area,
} from "recharts";
import { monthlyTrend as trendSeed, departmentWise as deptWiseSeed, talukaWise as talukaSeed, statusSummary as statusSeed } from "../../data/mock";
import { counts } from "../../data/store";
import { useAuth } from "../../context/AuthContext";
import { StatCard, Select, Field } from "../../components/ui";

function ChartCard({ title, icon: Icon, children }) {
  return (
    <div className="card p-6">
      <h3 className="flex items-center gap-2 font-bold text-ink-900">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-royal-50 text-royal-600">
          <Icon size={16} />
        </span>
        {title}
      </h3>
      <div className="mt-5">{children}</div>
    </div>
  );
}

export default function Reports() {
  const { user } = useAuth();
  const c = counts();
  const [period, setPeriod] = useState("Last 6 months");
  const [dept, setDept] = useState("All departments");

  // Bundled synthetic fixtures; report views are not hydrated from an API.
  const monthlyTrend = trendSeed;
  const departmentWise = deptWiseSeed;
  const talukaWise = talukaSeed;
  const statusSummary = statusSeed;
  const representedTalukas = talukaWise.filter((taluka) => taluka.value > 0).length;

  const exportReport = () => {
    const rows = [
      ["Independent Nagpur workflow prototype · synthetic sample data only"],
      ["Month", "Sample entries", "Sample outcomes"],
      ...monthlyTrend.map((m) => [m.month, m.registered, m.resolved]),
    ];
    const escapeCell = (value) => `"${String(value).replaceAll('"', '""')}"`;
    const blob = new Blob([rows.map((row) => row.map(escapeCell).join(",")).join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "nagpur-prototype-sample-report.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-900">
            {user?.role === "Department User" ? "Sample department report" : "Sample district reports"}
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Synthetic fixture charts only. Nothing here is live government data or an official performance report.
          </p>
        </div>
        <div className="flex gap-2.5">
          <button className="btn-ghost btn-sm" onClick={() => window.print()}>
            <Printer size={15} /> Print
          </button>
          <button className="btn-primary btn-sm" onClick={exportReport}>
            <Download size={15} /> Export sample CSV
          </button>
        </div>
      </div>

      <div role="note" className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3 text-sm text-amber-900">
        All figures are synthetic examples. The display filters do not change the bundled sample charts.
      </div>

      {/* Display-only sample filters */}
      <div className="card grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Reporting period">
          <Select value={period} onChange={(e) => setPeriod(e.target.value)}>
            <option>Last 6 months</option>
            <option>Current quarter</option>
            <option>Financial year 2026-27</option>
            <option>Custom range…</option>
          </Select>
        </Field>
        <Field label="Department">
          <Select value={dept} onChange={(e) => setDept(e.target.value)}>
            <option>All departments</option>
            {departmentWise.map((d) => <option key={d.name}>{d.name}</option>)}
          </Select>
        </Field>
        <Field label="Taluka">
          <Select>
            <option>All talukas</option>
            {talukaWise.map((t) => <option key={t.name}>{t.name}</option>)}
          </Select>
        </Field>
        <Field label="Status">
          <Select>
            <option>All statuses</option>
            {statusSummary.map((s) => <option key={s.label}>{s.label}</option>)}
          </Select>
        </Field>
      </div>

      {/* KPI strip */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={TrendingUp} label="Sample records" value={c.total} sub="Bundled synthetic complaint examples" tone="emerald" />
        <StatCard icon={BarChart3} label="Sample outcomes" value={c.resolved} sub="Local sample statuses only" tone="royal" />
        <StatCard icon={PieIcon} label="Example resolution rate" value={`${c.resolutionRate}%`} sub="Calculated from sample records" tone="violet" />
        <StatCard icon={Map} label="Talukas represented" value={`${representedTalukas} / 14`} sub="Synthetic chart rows · no office reporting" tone="flame" />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Sample entries vs outcomes" icon={BarChart3}>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyTrend} margin={{ top: 5, right: 5, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e3eaf2" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#6b93a2" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "#6b93a2" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e3eaf2", fontSize: 12 }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="registered" fill="#3b66f3" radius={[6, 6, 0, 0]} barSize={22} name="Registered" />
                <Bar dataKey="resolved" fill="#ff7420" radius={[6, 6, 0, 0]} barSize={22} name="Resolved" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Status distribution" icon={PieIcon}>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusSummary} dataKey="value" nameKey="label" outerRadius={105} paddingAngle={3} cornerRadius={6}>
                  {statusSummary.map((entry, i) => <Cell key={entry.label} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e3eaf2", fontSize: 12 }} />
                <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ fontSize: 11, color: "#4c7887" }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Sample department distribution" icon={BarChart3}>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentWise} layout="vertical" margin={{ left: 10, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e3eaf2" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: "#6b93a2" }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: "#4c7887" }} axisLine={false} tickLine={false} width={92} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e3eaf2", fontSize: 12 }} />
                <Bar dataKey="value" fill="#2850e0" radius={[0, 8, 8, 0]} barSize={17} name="Complaints" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Sample taluka distribution" icon={Map}>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={talukaWise} margin={{ top: 5, right: 5, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="gTal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e3eaf2" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#6b93a2" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#6b93a2" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e3eaf2", fontSize: 12 }} />
                <Area type="monotone" dataKey="value" stroke="#7c3aed" strokeWidth={2.5} fill="url(#gTal)" name="Complaints" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Summary table */}
      <div className="card overflow-hidden">
        <div className="border-b border-ink-100 px-6 py-4">
          <h3 className="flex items-center gap-2 font-bold text-ink-900">
            <CalendarRange size={17} className="text-royal-600" /> Sample month-wise summary · {period}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="table-x">
            <thead>
              <tr>
                <th>Month</th>
                <th>Registered</th>
                <th>Resolved</th>
                <th>Pending</th>
                <th>Resolution rate</th>
                <th>Trend</th>
              </tr>
            </thead>
            <tbody>
              {monthlyTrend.map((m) => {
                const rate = Math.round((m.resolved / m.registered) * 100);
                return (
                  <tr key={m.month}>
                    <td className="font-semibold text-ink-800">{m.month} 2026</td>
                    <td>{m.registered}</td>
                    <td className="text-emerald-600 font-semibold">{m.resolved}</td>
                    <td className="text-amber-600 font-semibold">{m.registered - m.resolved}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-28 overflow-hidden rounded-full bg-ink-100">
                          <div
                            className="h-full rounded-full bg-linear-to-r from-royal-500 to-emerald-400"
                            style={{ width: `${rate}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-ink-600">{rate}%</span>
                      </div>
                    </td>
                    <td>
                      <span className={rate >= 90 ? "text-emerald-600" : "text-amber-600"}>
                        {rate >= 90 ? "▲ Higher sample ratio" : "△ Lower sample ratio"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
