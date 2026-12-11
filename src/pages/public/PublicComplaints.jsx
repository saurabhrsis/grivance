import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Search, ListFilter, Inbox, Eye, FilePlus2 } from "lucide-react";
import { list } from "../../data/store";
import { talukas, categories } from "../../data/district";
import { StatusBadge, PriorityBadge, Pagination, Modal, Timeline, Select, Input, EmptyState } from "../../components/ui";
import { formatDate } from "../../lib/cn";

const PAGE_SIZE = 8;

export default function PublicComplaints() {
  const all = list("complaints");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [taluka, setTaluka] = useState("All");
  const [category, setCategory] = useState("All");
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState(null);

  const filtered = useMemo(
    () =>
      all.filter((c) => {
        const q = query.toLowerCase();
        return (
          (status === "All" || c.status === status) &&
          (taluka === "All" || c.taluka === taluka) &&
          (category === "All" || c.category === category) &&
          (!q ||
            c.id.toLowerCase().includes(q) ||
            c.title.toLowerCase().includes(q) ||
            c.village.toLowerCase().includes(q))
        );
      }),
    [all, query, status, taluka, category]
  );

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <section className="relative overflow-hidden bg-ink-950">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(24,158,154,0.2),transparent_55%)]" />
        <div className="container-x relative py-14">
          <span className="section-kicker border-white/20 bg-white/10 text-ocean-100">Public register</span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            District complaint register
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-ink-200">
            A transparent view of grievances registered across Ratnagiri district. Personal contact
            details are masked to protect citizen privacy.
          </p>
        </div>
      </section>

      <section className="container-x py-10">
        {/* Filters */}
        <div className="card p-5">
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
            <div className="relative lg:col-span-2">
              <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
              <Input className="pl-11" placeholder="Search by ID, title or village…" value={query}
                onChange={(e) => { setQuery(e.target.value); setPage(1); }} />
            </div>
            <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
              {["All", "New", "In Progress", "Resolved", "Re-opened", "Closed", "Rejected"].map((s) => (
                <option key={s} value={s}>{s === "All" ? "All statuses" : s}</option>
              ))}
            </Select>
            <Select value={taluka} onChange={(e) => { setTaluka(e.target.value); setPage(1); }}>
              <option value="All">All talukas</option>
              {talukas.map((t) => <option key={t}>{t}</option>)}
            </Select>
            <Select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
              <option value="All">All categories</option>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </Select>
          </div>
          <p className="mt-3 flex items-center gap-2 text-xs text-ink-400">
            <ListFilter size={13} /> Showing <b className="text-ink-600">{filtered.length}</b> complaints
          </p>
        </div>

        {/* Table */}
        <div className="card mt-6 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table-x">
              <thead>
                <tr>
                  <th>Complaint ID</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Registered</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <span className="font-mono text-xs font-semibold text-ocean-700">{c.id}</span>
                    </td>
                    <td>
                      <p className="max-w-[260px] truncate font-semibold text-ink-800">{c.title}</p>
                      <p className="text-xs text-ink-400">by {c.applicant}</p>
                    </td>
                    <td className="whitespace-nowrap text-xs">{c.category}</td>
                    <td className="whitespace-nowrap text-xs">{c.village}, {c.taluka}</td>
                    <td className="whitespace-nowrap text-xs">{formatDate(c.createdAt)}</td>
                    <td><PriorityBadge priority={c.priority} /></td>
                    <td><StatusBadge status={c.status} /></td>
                    <td className="text-right">
                      <button onClick={() => setDetail(c)} className="btn-soft btn-sm">
                        <Eye size={13} /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {rows.length === 0 && (
              <EmptyState icon={Inbox} title="No complaints found" text="Try adjusting the filters or search terms." />
            )}
          </div>
          <Pagination page={page} pageCount={pageCount} onChange={setPage} />
        </div>

        <div className="mt-8 rounded-2xl border border-dashed border-ocean-200 bg-ocean-50/50 p-6 text-center">
          <p className="text-sm text-ink-600">
            Facing an issue in your area?{" "}
            <Link to="/raise-complaint" className="inline-flex items-center gap-1 font-semibold text-ocean-700 hover:underline">
              <FilePlus2 size={14} /> Raise a complaint
            </Link>{" "}
            — it takes less than 3 minutes.
          </p>
        </div>
      </section>

      {/* Detail modal */}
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
                  ["Category", detail.category],
                  ["Department", detail.department],
                  ["Location", `${detail.village}, ${detail.taluka}`],
                  ["Applicant", detail.applicant],
                  ["Registered", formatDate(detail.createdAt)],
                  ["SLA", `${detail.slaDays} days`],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between px-5 py-3">
                    <dt className="text-sm text-ink-500">{k}</dt>
                    <dd className="text-sm font-semibold text-ink-800">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-5 rounded-2xl bg-sand-50 p-5 text-sm leading-relaxed text-ink-600">
                {detail.description}
              </p>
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
    </>
  );
}
