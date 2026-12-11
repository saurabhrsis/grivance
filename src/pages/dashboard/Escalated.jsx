import React, { useState, useEffect } from "react";
import { AlertTriangle, Eye, Timer, ArrowUpRight } from "lucide-react";
import { list, update, find } from "../../data/store";
import { officeApi } from "../../services/officeApi";
import {
  StatusBadge, PriorityBadge, Modal, Timeline, EmptyState, Field, Textarea, Select, Toast,
} from "../../components/ui";
import { formatDate } from "../../lib/cn";

export default function Escalated() {
  const all = list("complaints");
  const rows = all.filter((c) => c.daysElapsed > c.slaDays && c.status !== "Closed" && c.status !== "Rejected");
  const [detailId, setDetailId] = useState(null);
  const [toast, setToast] = useState(null);
  const [remark, setRemark] = useState("");
  const [actionStatus, setActionStatus] = useState("");

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const detail = detailId ? find("complaints", detailId) : null;

  const applyAction = (newStatus) => {
    const today = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
    update("complaints", detail.id, {
      status: newStatus,
      timeline: [
        ...detail.timeline,
        {
          label: `Collector review — ${newStatus}`,
          date: today,
          note: remark.trim() || "Escalation reviewed at district level",
        },
      ],
    });

    // best-effort sync to the legacy backend endpoints (same contract)
    const syncByStatus = {
      "In Progress": officeApi.complaint.assign,
      Resolved: officeApi.complaint.resolve,
      Rejected: officeApi.complaint.reject,
      Closed: officeApi.complaint.close,
    };
    const sync = syncByStatus[newStatus];
    if (sync) {
      sync({ complaintId: detail.id, status: newStatus, remark: remark.trim(), escalatedReview: true }).catch(() => {
        /* demo mode — local store remains the source of truth */
      });
    }

    setRemark("");
    setActionStatus("");
    setToast({ title: `Escalation updated`, message: `${detail.id} marked as ${newStatus}` });
  };

  return (
    <div className="space-y-6">
      <Toast toast={toast} onClose={() => setToast(null)} />

      <div>
        <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-ink-900">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
            <AlertTriangle size={21} />
          </span>
          Escalated Complaints
        </h1>
        <p className="mt-1 text-sm text-ink-500">
          Complaints that have breached their service-level timeline and are pending district-level review.
        </p>
      </div>

      <div className="rounded-2xl border border-rose-100 bg-linear-to-r from-rose-50 to-sunset-50 p-5">
        <p className="flex items-center gap-2 text-sm font-semibold text-rose-700">
          <Timer size={17} /> {rows.length} complaints are past SLA
          <span className="font-normal text-rose-600/80">
            · auto-escalated to the District Collector for weekly review
          </span>
        </p>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table-x">
            <thead>
              <tr>
                <th>Complaint ID</th>
                <th>Title</th>
                <th>Department</th>
                <th>Location</th>
                <th>SLA / Elapsed</th>
                <th>Days overdue</th>
                <th>Status</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id}>
                  <td><span className="font-mono text-xs font-semibold text-ocean-700">{c.id}</span></td>
                  <td>
                    <p className="max-w-[230px] truncate font-semibold text-ink-800">{c.title}</p>
                    <p className="text-xs text-ink-400">{c.category}</p>
                  </td>
                  <td className="max-w-[150px] truncate text-xs">{c.department}</td>
                  <td className="whitespace-nowrap text-xs">{c.village}, {c.taluka}</td>
                  <td className="whitespace-nowrap text-xs">{c.slaDays}d / {c.daysElapsed}d</td>
                  <td>
                    <span className="chip bg-rose-50 text-rose-600 ring-1 ring-rose-200">
                      <ArrowUpRight size={12} /> +{c.daysElapsed - c.slaDays} days
                    </span>
                  </td>
                  <td><StatusBadge status={c.status} /></td>
                  <td className="text-right">
                    <button className="btn-soft btn-sm" onClick={() => { setDetailId(c.id); setRemark(""); setActionStatus(""); }}>
                      <Eye size={13} /> Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && (
            <EmptyState icon={AlertTriangle} title="No escalated complaints" text="All complaints are within their SLA timelines. Great work!" />
          )}
        </div>
      </div>

      {/* Review modal */}
      <Modal open={!!detail} onClose={() => setDetailId(null)} title={detail ? `${detail.id} · Escalation review` : ""} wide>
        {detail && (
          <div className="grid gap-7 lg:grid-cols-2">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={detail.status} />
                <PriorityBadge priority={detail.priority} />
                <span className="chip bg-rose-50 text-rose-600 ring-1 ring-rose-200">
                  +{detail.daysElapsed - detail.slaDays} days overdue
                </span>
              </div>
              <h3 className="mt-3 text-lg font-bold text-ink-900">{detail.title}</h3>
              <dl className="mt-4 divide-y divide-ink-100 rounded-2xl border border-ink-100">
                {[
                  ["Applicant", detail.applicant],
                  ["Department", detail.department],
                  ["Location", `${detail.village}, ${detail.taluka}`],
                  ["Registered", formatDate(detail.createdAt)],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between px-5 py-3">
                    <dt className="text-sm text-ink-500">{k}</dt>
                    <dd className="text-sm font-semibold text-ink-800">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 rounded-2xl bg-sand-50 p-5 text-sm leading-relaxed text-ink-600">{detail.description}</p>

              <div className="mt-5 rounded-2xl border border-rose-100 bg-rose-50/60 p-5">
                <p className="text-sm font-bold text-rose-800">District-level action</p>
                <div className="mt-3">
                  <Field label="Review outcome">
                    <Select value={actionStatus} onChange={(e) => setActionStatus(e.target.value)}>
                      <option value="">Select outcome…</option>
                      <option>In Progress</option>
                      <option>Resolved</option>
                      <option>Closed</option>
                      <option>Rejected</option>
                    </Select>
                  </Field>
                </div>
                <div className="mt-3">
                  <Field label="Remarks for the record">
                    <Textarea className="min-h-[70px]" placeholder="e.g. Department directed to complete work within 3 days…"
                      value={remark} onChange={(e) => setRemark(e.target.value)} />
                  </Field>
                </div>
                <button className="btn-primary mt-4 w-full" disabled={!actionStatus} onClick={() => applyAction(actionStatus)}>
                  Record review outcome
                </button>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold uppercase tracking-wider text-ink-400">Status timeline</h4>
              <div className="mt-5 max-h-[520px] overflow-y-auto pr-2">
                <Timeline items={detail.timeline} />
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
