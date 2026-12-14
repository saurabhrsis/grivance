import React, { useState, useEffect } from "react";
import { Link } from "react-router";
import { Building2, Search, Users, ArrowRight, Phone } from "lucide-react";
import { departments, subDepartments } from "../../data/mock";
import { categories, district } from "../../data/district";
import { publicApi } from "../../services/publicApi";
import { SectionHeading, Field, Input, Select } from "../../components/ui";
import { clsx } from "../../lib/cn";
import { usePreferences } from "../../context/PreferencesContext";

const tones = ["from-royal-500 to-royal-700", "from-flame-400 to-flame-500", "from-emerald-500 to-emerald-600", "from-violet-500 to-violet-600", "from-sky-500 to-sky-600", "from-ink-500 to-ink-700"];

export default function Departments() {
  const { t } = usePreferences();
  const [query, setQuery] = useState("");
  const [talukaFilter, setTalukaFilter] = useState("All");
  const [depts, setDepts] = useState(departments);
  const [subs, setSubs] = useState(subDepartments);

  // legacy endpoint: GET /public-portal/get-department-list-with-subdepartment
  useEffect(() => {
    let alive = true;
    publicApi
      .fetchDepartment()
      .then((res) => {
        const data = res?.data || {};
        const rows = data.departmentList || data.department || data.result;
        if (alive && Array.isArray(rows) && rows.length) {
          setDepts(
            rows.map((r, i) => ({
              id: r.id || r._id || `D${i}`,
              name: r.name || r.departmentName || "Department",
              code: r.code || r.departmentCode || String(r.departmentName || "DEPT").slice(0, 5).toUpperCase(),
              head: r.head || "Department head",
              talukas: Array.isArray(r.talukas) ? r.talukas.length : (r.talukas || 15),
            }))
          );
          setSubs(
            rows.flatMap((r) =>
              (r.subDepartmentList || []).map((s, j) => ({
                id: s._id || s.id || `S${j}`,
                department: r.departmentName || r.name || "",
                name: s.subDepartmentName || s.name || "",
                incharge: s.head || s.incharge || "",
              }))
            )
          );
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const filtered = depts.filter(
    (d) =>
      d.name.toLowerCase().includes(query.toLowerCase()) ||
      d.code.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <>
      <section className="relative overflow-hidden bg-linear-to-br from-royal-800 via-royal-900 to-ink-950">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(255,116,32,0.18),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(76,99,245,0.28),transparent_60%)]" />
        <div className="container-x relative py-16">
          <span className="section-kicker border-white/20 bg-white/10 text-royal-100">{t("dept.kicker")}</span>
          <h1 className="mt-3 max-w-2xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
            {t("dept.h1")}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-white/80">{t("dept.sub")}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <div className="relative w-full max-w-md">
              <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                className="input pl-11"
                placeholder={t("dept.kicker")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <Select value={talukaFilter} onChange={(e) => setTalukaFilter(e.target.value)} className="max-w-[220px]">
              <option>All</option>
              <option>Filter by taluka (All)</option>
            </Select>
          </div>
        </div>
      </section>

      <section className="container-x py-14">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((d, i) => (
            <div key={d.id} className="card group flex flex-col p-7 transition-all hover:-translate-y-1.5 hover:shadow-lift">
              <div className="flex items-start justify-between">
                <div className={clsx("flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-soft", "bg-linear-to-br", tones[i % tones.length])}>
                  <Building2 size={22} />
                </div>
                <span className="chip bg-ink-50 text-ink-500 ring-1 ring-ink-100">{d.code}</span>
              </div>
              <h3 className="mt-5 text-lg font-bold text-ink-900">{d.name}</h3>
              <div className="mt-2 space-y-1 text-sm text-ink-500">
                <p className="flex items-center gap-2"><Users size={14} className="text-royal-500" /> {d.head}</p>
                <p className="flex items-center gap-2"><Phone size={14} className="text-royal-500" /> {d.talukas} {t("dept.coverage")}</p>
              </div>

              <div className="mt-4 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Handles</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(subs.filter((s) => s.department === d.name).length
                    ? subs.filter((s) => s.department === d.name).map((s) => s.name)
                    : categories.slice(0, 2)
                  ).slice(0, 3).map((c) => (
                    <span key={c} className="rounded-full bg-royal-50 px-3 py-1 text-xs font-medium text-royal-700">{c}</span>
                  ))}
                </div>
              </div>

              <Link to="/raise-complaint" className="btn-soft btn-sm mt-6 w-full">
                File a complaint <ArrowRight size={14} />
              </Link>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="card py-16 text-center">
            <p className="text-ink-500">No departments match “{query}”.</p>
          </div>
        )}
      </section>
    </>
  );
}
