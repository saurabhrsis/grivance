import React, { useState, useEffect } from "react";
import {
  Bell, BellOff, CheckCheck, AlertTriangle, UserPlus, CheckCircle2, RefreshCcw, Info, Mail,
} from "lucide-react";
import { list, update } from "../../data/store";
import { officeApi } from "../../services/officeApi";
import { clsx } from "../../lib/cn";
import { EmptyState, Toast } from "../../components/ui";

const typeMeta = {
  escalation: { icon: AlertTriangle, tone: "bg-rose-50 text-rose-600 ring-1 ring-rose-100", label: "Escalation" },
  assignment: { icon: UserPlus, tone: "bg-sky-50 text-sky-600 ring-1 ring-sky-100", label: "Assignment" },
  resolution: { icon: CheckCircle2, tone: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100", label: "Resolution" },
  reopen: { icon: RefreshCcw, tone: "bg-violet-50 text-violet-600 ring-1 ring-violet-100", label: "Re-opened" },
  info: { icon: Info, tone: "bg-ocean-50 text-ocean-600 ring-1 ring-ocean-100", label: "Info" },
};

export default function Notifications() {
  const items = list("notifications");
  const [filter, setFilter] = useState("all");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const filtered = items.filter((n) => (filter === "all" ? true : filter === "unread" ? !n.read : n.type === filter));
  const unread = items.filter((n) => !n.read).length;

  const markAll = () => {
    items.forEach((n) => n.read === false && update("notifications", n.id, { read: true }));
    // best-effort sync: POST /complaint-management/mark-notification-as-seen
    officeApi.notification.markAsSeen({ all: true }).catch(() => {});
    setToast({ title: "All notifications marked as read" });
  };

  return (
    <div className="space-y-6">
      <Toast toast={toast} onClose={() => setToast(null)} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-ink-900">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-ocean-50 text-ocean-600">
              <Bell size={20} />
            </span>
            Notifications
            {unread > 0 && (
              <span className="chip bg-sunset-50 text-sunset-600 ring-1 ring-sunset-200">{unread} unread</span>
            )}
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Complaint assignments, escalations, SLA reminders and system announcements.
          </p>
        </div>
        <button className="btn-ghost btn-sm" onClick={markAll} disabled={unread === 0}>
          <CheckCheck size={15} /> Mark all as read
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "all", label: "All" },
          { id: "unread", label: "Unread" },
          { id: "escalation", label: "Escalations" },
          { id: "assignment", label: "Assignments" },
          { id: "resolution", label: "Resolutions" },
          { id: "info", label: "Announcements" },
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={clsx(
              "rounded-full px-4 py-2 text-sm font-semibold transition-all",
              filter === f.id
                ? "bg-linear-to-r from-ocean-600 to-ocean-500 text-white shadow-soft"
                : "border border-ink-200 bg-white text-ink-500 hover:border-ocean-300 hover:text-ocean-700"
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="space-y-3">
        {filtered.map((n) => {
          const meta = typeMeta[n.type] || typeMeta.info;
          return (
            <div
              key={n.id}
              className={clsx(
                "card flex items-start gap-4 p-5 transition-all hover:shadow-card",
                !n.read && "border-l-4 border-l-sunset-400 bg-sunset-50/20"
              )}
            >
              <div className={clsx("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", meta.tone)}>
                <meta.icon size={19} />
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className={clsx("text-sm", n.read ? "font-medium text-ink-700" : "font-bold text-ink-900")}>
                    {n.title}
                  </p>
                  <span className={clsx("chip", meta.tone)}>{meta.label}</span>
                  {!n.read && <span className="h-2 w-2 rounded-full bg-sunset-500" />}
                </div>
                <p className="mt-1 text-sm leading-relaxed text-ink-500">{n.body}</p>
                <p className="mt-1.5 text-xs text-ink-400">{n.time}</p>
              </div>
              {!n.read && (
                <button
                  className="btn-ghost btn-sm shrink-0"
                  onClick={() => update("notifications", n.id, { read: true })}
                >
                  Mark read
                </button>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="card">
            <EmptyState
              icon={filter === "unread" ? BellOff : Bell}
              title={filter === "unread" ? "You’re all caught up!" : "No notifications"}
              text="New complaint updates and announcements will appear here."
            />
          </div>
        )}
      </div>
    </div>
  );
}
