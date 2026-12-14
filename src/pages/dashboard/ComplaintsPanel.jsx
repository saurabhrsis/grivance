import React, { useState, useMemo, useEffect } from "react";
import { useParams, NavLink, useNavigate } from "react-router";
import {
  Search, Inbox, Eye, ListFilter, Download, RefreshCcw, CheckCircle2, XCircle,
  Clock, ArrowRightCircle, MessageSquarePlus, FileCheck2, AlertTriangle, FileSpreadsheet,
} from "lucide-react";
import { list, update, find } from "../../data/store";
import { officeApi } from "../../services/officeApi";
import { exportApi } from "../../services/exports";
import { talukas, categories } from "../../data/district";
import {
  StatusBadge, PriorityBadge, Pagination, Modal, Timeline, Select, Input,
  EmptyState, Field, Textarea, Toast,
} from "../../components/ui";
import { AttachmentPicker, AttachmentChips, PaperclipIcon } from "../../components/attachments";
import { clsx, formatDate, todayISO } from "../../lib/cn";

const statusTabs = [
  { slug: "all", label: "All", icon: Inbox },
  { slug: "new", label: "New", status: "New", icon: FileCheck2 },
  { slug: "in-progress", label: "In Progress", status: "In Progress", icon: Clock },
  { slug: "resolved", label: "Resolved", status: "Resolved", icon: CheckCircle2 },
  { slug: "re-opened", label: "Re-opened", status: "Re-opened", icon: RefreshCcw },
  { slug: "closed", label: "Closed", status: "Closed", icon: XCircle },
  { slug: "rejected", label: "Rejected", status: "Rejected", icon: AlertTriangle },
];

const PAGE_SIZE = 8;

function exportCSV(rows) {
  const header = ["ID", "Title", "Category", "Department", "Taluka", "Village", "Applicant", "Status", "Priority", "Created"];
  const body = rows.map((r) =>
    [r.id, `"${r.title}"`, r.category, r.department, r.taluka, r.village, r.applicant, r.status, r.priority, r.createdAt].join(",")
  );
  const blob = new Blob([[header.join(","), ...body].join("\n")], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "complaints.csv";
  a.click();
}

export default function ComplaintsPanel() {
  const { status: statusSlug } = useParams();
  const navigate = useNavigate();
  const all = list("complaints");

  const [query, setQuery] = useState("");
  const [taluka, setTaluka] = useState("All");
  const [category, setCategory] = useState("All");
  const [page, setPage] = useState(1);
  const [detailId, setDetailId] = useState(null);
  const [toast, setToast] = useState(null);
  const [remark, setRemark] = useState("");
  const [actionStatus, setActionStatus] = useState("");
  const [actionFiles, setActionFiles] = useState([]);

  useEffect(() => {
    setPage(1);
  }, [statusSlug, query, taluka, category]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const activeTab = statusTabs.find((t) => t.slug === (statusSlug || "all")) || statusTabs[0];
  const detail = detailId ? find("complaints", detailId) : null;

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return all.filter((c) => {
      return (
        (!activeTab.status || c.status === activeTab.status) &&
        (taluka === "All" || c.taluka === taluka) &&
        (category === "All" || c.category === category) &&
        (!q ||
          c.id.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          c.applicant.toLowerCase().includes(q) ||
          c.village.toLowerCase().includes(q))
      );
    });
  }, [all, activeTab, taluka, category, query]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const applyAction = (newStatus) => {
    const today = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
    const labels = {
      "In Progress": "Moved to In Progress",
      Resolved: "Marked as Resolved",
      "Re-opened": "Complaint Re-opened",
      Closed: "Complaint Closed",
      Rejected: "Complaint Rejected",
    };
    const fileItems = actionFiles.map((f) => ({ name: f.name, url: f.previewUrl || null }));
    update("complaints", detail.id, {
      status: newStatus,
      timeline: [
        ...detail.timeline,
        {
          label: labels[newStatus] || `Status changed to ${newStatus}`,
          date: today,
          note: remark.trim() || "Updated by office dashboard user",
          attachments: fileItems,
        },
      ],
    });

    // best-effort sync to the backend endpoints (same contract, optional files)
    const syncByStatus = {
      "In Progress": officeApi.complaint.assign,
      Resolved: officeApi.complaint.resolve,
      Rejected: officeApi.complaint.reject,
      "Re-opened": officeApi.complaint.reOpen,
      Closed: officeApi.complaint.close,
    };
    const sync = syncByStatus[newStatus];
    if (sync) {
      sync(
        { complaintId: detail.id, status: newStatus, remark: remark.trim(), note: remark.trim() },
        actionFiles.map((f) => f.file)
      ).catch(() => {
        /* demo mode: local store remains the source of truth */
      });
    }

    setRemark("");
    setActionStatus("");
    setActionFiles([]);
    setToast({ title: `Status updated to “${newStatus}”`, message: `${detail.id} · timeline updated` });
  };

  return (
    <div className="space-y-6">
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-900">Complaint Lookups</h1>
          <p className="mt-1 text-sm text-ink-500">
            Search, filter and act on citizen complaints across all talukas.
          </p>
        </div>
        <div className="flex gap-2.5">
          <button className="btn-ghost btn-sm" onClick={() => exportCSV(filtered)}>
            <Download size={15} /> Export CSV
          </button>
          <button
            className="btn-primary btn-sm"
            onClick={async () => {
              try {
                const status = statusTabs.find((t) => t.slug === statusSlug)?.status;
                await exportApi.statusWiseComplaint({
                  ...(status ? { complaintStatus: status } : {}),
                  ...(query ? { searchString: query } : {}),
                });
                setToast({ title: "Export ready", message: "Excel workbook downloaded from the live API" });
              } catch {
                exportCSV(filtered);
                setToast({ title: "Exported as CSV", message: "Live export unavailable; downloaded the current list as CSV" });
              }
            }}
          >
            <FileSpreadsheet size={15} /> Export Excel
          </button>
        </div>
      </div>

      {/* Status tabs */}
      <div className="flex gap-1.5 overflow-x-auto rounded-2xl border border-ink-100 bg-card p-1.5 shadow-soft">
        {statusTabs.map((t) => {
          const count = t.status ? all.filter((c) => c.status === t.status).length : all.length;
          return (
            <NavLink
              key={t.slug}
              to={t.slug === "all" ? "/dashboard/complaints" : `/dashboard/complaints/${t.slug}`}
              className={({ isActive }) =>
                clsx(
                  "flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all",
                  isActive
                    ? "bg-linear-to-r from-royal-600 to-royal-500 text-white shadow-soft"
                    : "text-ink-500 hover:bg-ink-50 hover:text-ink-800"
                )
              }
            >
              <t.icon size={15} />
              {t.label}
              <span
                className={clsx(
                  "rounded-full px-2 py-0.5 text-[10px] font-bold",
                  "all" === t.slug || t.slug === "all"
                    ? "bg-white/20 text-white"
                    : "bg-ink-100 text-ink-500"
                )}
              >
                {count}
              </span>
            </NavLink>
          );
        })}
      </div>

      {/* Filters */}
      <div className="card p-5">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
            <Input className="pl-11" placeholder="Search ID, title, applicant or village…" value={query}
              onChange={(e) => setQuery(e.target.value)} />
          </div>
          <Select value={taluka} onChange={(e) => setTaluka(e.target.value)}>
            <option value="All">All talukas</option>
            {talukas.map((t) => <option key={t}>{t}</option>)}
          </Select>
          <Select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="All">All categories</option>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </Select>
          <button
            className="btn-ghost"
            onClick={() => { setQuery(""); setTaluka("All"); setCategory("All"); }}
          >
            <RefreshCcw size={15} /> Reset filters
          </button>
        </div>
        <p className="mt-3 flex items-center gap-2 text-xs text-ink-400">
          <ListFilter size={13} /> <b className="text-ink-600">{filtered.length}</b> complaints found
          {activeTab.status && <> in <b className="text-ink-600">{activeTab.label}</b></>}
        </p>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table-x">
            <thead>
              <tr>
                <th>Complaint ID</th>
                <th>Title</th>
                <th>Applicant</th>
                <th>Department</th>
                <th>Location</th>
                <th>Created</th>
                <th>Priority</th>
                <th>Status</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id}>
                  <td><span className="font-mono text-xs font-semibold text-royal-700">{c.id}</span></td>
                  <td>
                    <p className="max-w-[230px] truncate font-semibold text-ink-800">{c.title}</p>
                    <p className="text-xs text-ink-400">{c.category}</p>
                  </td>
                  <td>
                    <p className="whitespace-nowrap text-xs font-medium text-ink-700">{c.applicant}</p>
                    <p className="text-xs text-ink-400">{c.mobile}</p>
                  </td>
                  <td className="max-w-[150px] truncate text-xs">{c.department}</td>
                  <td className="whitespace-nowrap text-xs">{c.village}, {c.taluka}</td>
                  <td className="whitespace-nowrap text-xs">{formatDate(c.createdAt)}</td>
                  <td><PriorityBadge priority={c.priority} /></td>
                  <td><StatusBadge status={c.status} /></td>
                  <td className="text-right">
                    <button className="btn-soft btn-sm" onClick={() => { setDetailId(c.id); setRemark(""); setActionStatus(""); setActionFiles([]); }}>
                      <Eye size={13} /> Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && (
            <EmptyState icon={Inbox} title="No complaints found" text="Try adjusting filters or switch to another status tab." />
          )}
        </div>
        <Pagination page={page} pageCount={pageCount} onChange={setPage} />
      </div>

      {/* Detail / manage modal */}
      <Modal
        open={!!detail}
        onClose={() => setDetailId(null)}
        title={detail ? `${detail.id} · Manage complaint` : ""}
        wide
      >
        {detail && (
          <div className="grid gap-7 lg:grid-cols-2">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={detail.status} />
                <PriorityBadge priority={detail.priority} />
                {detail.daysElapsed > detail.slaDays && (
                  <span className="chip bg-rose-50 text-rose-600 ring-1 ring-rose-200">
                    <AlertTriangle size={12} /> SLA breached
                  </span>
                )}
              </div>
              <h3 className="mt-3 text-lg font-bold text-ink-900">{detail.title}</h3>

              <dl className="mt-4 divide-y divide-ink-100 rounded-2xl border border-ink-100">
                {[
                  ["Applicant", `${detail.applicant} · ${detail.mobile}`],
                  ["Category", detail.category],
                  ["Department", `${detail.department} · ${detail.subDepartment || ""}`],
                  ["Location", `${detail.village}, ${detail.taluka} taluka`],
                  ["Registered", formatDate(detail.createdAt)],
                  ["SLA / Elapsed", `${detail.slaDays} days / ${detail.daysElapsed} days`],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 px-5 py-3">
                    <dt className="text-sm text-ink-500">{k}</dt>
                    <dd className="text-right text-sm font-semibold text-ink-800">{v}</dd>
                  </div>
                ))}
              </dl>

              <p className="mt-4 rounded-2xl bg-sand-50 p-5 text-sm leading-relaxed text-ink-600">
                {detail.description}
              </p>

              {detail.attachments?.length > 0 && (
                <div className="mt-4 rounded-2xl border border-ink-100 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-400">
                    <PaperclipIcon size={13} /> Complaint attachments
                  </p>
                  <AttachmentChips items={detail.attachments} />
                </div>
              )}

              {/* actions */}
              <div className="mt-5 rounded-2xl border border-royal-100 bg-royal-50/50 p-5">
                <p className="flex items-center gap-2 text-sm font-bold text-royal-800">
                  <ArrowRightCircle size={17} /> Take action
                </p>
                <div className="mt-3">
                  <Field label="New status">
                    <Select value={actionStatus} onChange={(e) => setActionStatus(e.target.value)}>
                      <option value="">Select status…</option>
                      <option>In Progress</option>
                      <option>Resolved</option>
                      <option>Re-opened</option>
                      <option>Closed</option>
                      <option>Rejected</option>
                    </Select>
                  </Field>
                </div>
                <div className="mt-3">
                  <Field label="Action remark" hint="Added to the citizen-visible timeline">
                    <Textarea className="min-h-[70px]" placeholder="e.g. Site inspection completed, repair work scheduled…" value={remark}
                      onChange={(e) => setRemark(e.target.value)} />
                  </Field>
                </div>
                <div className="mt-3">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-500">
                    <PaperclipIcon size={13} /> Attach proof / work order
                    <span className="font-medium text-ink-400">(optional · visible to the citizen)</span>
                  </p>
                  <div className="mt-1.5">
                    <AttachmentPicker files={actionFiles} onChange={setActionFiles} />
                  </div>
                </div>
                <button
                  className="btn-primary mt-4 w-full"
                  disabled={!actionStatus}
                  onClick={() => applyAction(actionStatus)}
                >
                  <CheckCircle2 size={16} /> Update complaint
                </button>
              </div>
            </div>

            <div>
              <h4 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-ink-400">
                <MessageSquarePlus size={15} /> Status timeline
              </h4>
              <div className="mt-5 max-h-[560px] overflow-y-auto pr-2">
                <Timeline items={detail.timeline} />
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
