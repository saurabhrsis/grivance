import React from "react";
import { clsx } from "../lib/cn";
import { AttachmentChips } from "./attachments";

/* ---------- Reveal: fade-up on scroll (dependency-free) ---------- */
export function Reveal({ children, delay = 0, className }) {
  const ref = React.useRef(null);
  const [shown, setShown] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={clsx("transition-all duration-700 ease-out", shown ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0", className)}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/* ---------- Badge / Status chip ---------- */
const statusStyles = {
  New: "bg-sky-100 text-sky-700 ring-1 ring-sky-200",
  "In Progress": "bg-amber-100 text-amber-700 ring-1 ring-amber-200",
  Resolved: "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200",
  "Re-opened": "bg-violet-100 text-violet-700 ring-1 ring-violet-200",
  Closed: "bg-ink-100 text-ink-600 ring-1 ring-ink-200",
  Rejected: "bg-rose-100 text-rose-700 ring-1 ring-rose-200",
  Active: "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200",
  Inactive: "bg-ink-100 text-ink-500 ring-1 ring-ink-200",
};

const dotStyles = {
  New: "bg-sky-500",
  "In Progress": "bg-amber-500",
  Resolved: "bg-emerald-500",
  "Re-opened": "bg-violet-500",
  Closed: "bg-ink-400",
  Rejected: "bg-rose-500",
  Active: "bg-emerald-500",
  Inactive: "bg-ink-400",
};

export function StatusBadge({ status }) {
  return (
    <span className={clsx("chip", statusStyles[status] || "bg-ink-100 text-ink-600")}>
      <span className={clsx("h-1.5 w-1.5 rounded-full", dotStyles[status] || "bg-ink-400")} />
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const map = {
    High: "bg-rose-50 text-rose-600 ring-1 ring-rose-200",
    Medium: "bg-amber-50 text-amber-600 ring-1 ring-amber-200",
    Low: "bg-royal-50 text-royal-700 ring-1 ring-royal-200",
  };
  return <span className={clsx("chip", map[priority] || map.Low)}>{priority}</span>;
}

/* ---------- Stat card ---------- */
export function StatCard({ icon: Icon, label, value, sub, tone = "royal" }) {
  const tones = {
    royal: "from-royal-500 to-royal-600",
    flame: "from-flame-400 to-flame-500",
    ink: "from-ink-500 to-ink-700",
    emerald: "from-emerald-400 to-emerald-600",
    violet: "from-violet-400 to-violet-600",
    sky: "from-sky-400 to-sky-600",
    amber: "from-amber-400 to-amber-500",
    rose: "from-rose-400 to-rose-500",
  };
  return (
    <div className="card group p-5 transition-all hover:-translate-y-1 hover:shadow-lift">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-ink-900">{value}</p>
          {sub && <p className="mt-1 text-xs font-medium text-ink-400">{sub}</p>}
        </div>
        <div
          className={clsx(
            "flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-br text-white shadow-soft transition-transform group-hover:scale-110",
            tones[tone] || tones.royal
          )}
        >
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}

/* ---------- Input / Select / Textarea ---------- */
export function Field({ label, error, children, hint, className }) {
  return (
    <div className={clsx("w-full", className)}>
      {label && <label className="label">{label}</label>}
      {children}
      {hint && !error && <p className="mt-1 text-xs text-ink-400">{hint}</p>}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

export function Input({ error, className, ...props }) {
  return <input className={clsx("input", error && "border-rose-300 focus:border-rose-400 focus:ring-rose-100", className)} {...props} />;
}

export function Select({ error, className, children, ...props }) {
  return (
    <select
      className={clsx("input pr-9", error && "border-rose-300", className)}
      {...props}
    >
      {children}
    </select>
  );
}

export function Textarea({ error, className, ...props }) {
  return <textarea className={clsx("input min-h-[110px] resize-y", error && "border-rose-300", className)} {...props} />;
}

/* ---------- Modal ---------- */
export function Modal({ open, onClose, title, children, footer, wide }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink-950/50 backdrop-blur-sm" onClick={onClose} />
      <div
        className={clsx(
          "relative z-10 max-h-[88vh] w-full overflow-hidden rounded-2xl bg-card shadow-lift animate-pop",
          wide ? "max-w-3xl" : "max-w-lg"
        )}
      >
        <div className="flex items-center justify-between border-b border-ink-100 px-6 py-4">
          <h3 className="text-lg font-bold text-ink-900">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-400 transition-colors hover:bg-ink-100 hover:text-ink-700"
            aria-label="Close"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="max-h-[62vh] overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="flex justify-end gap-3 border-t border-ink-100 bg-ink-50/50 px-6 py-4">{footer}</div>}
      </div>
    </div>
  );
}

/* ---------- Confirm dialog ---------- */
export function ConfirmDialog({ open, title, message, onConfirm, onCancel, confirmText = "Delete", danger = true }) {
  return (
    <Modal open={open} onClose={onCancel} title={title}
      footer={
        <>
          <button className="btn-ghost btn-sm" onClick={onCancel}>Cancel</button>
          <button className={clsx("btn btn-sm", danger ? "btn-danger" : "btn-primary")} onClick={onConfirm}>
            {confirmText}
          </button>
        </>
      }
    >
      <p className="text-sm leading-relaxed text-ink-600">{message}</p>
    </Modal>
  );
}

/* ---------- Pagination ---------- */
export function Pagination({ page, pageCount, onChange }) {
  if (pageCount <= 1) return null;
  const pages = [];
  for (let i = 1; i <= pageCount; i++) pages.push(i);
  return (
    <div className="flex items-center justify-between gap-3 border-t border-ink-100 px-4 py-3">
      <p className="text-xs text-ink-400">
        Page <span className="font-semibold text-ink-600">{page}</span> of {pageCount}
      </p>
      <div className="flex items-center gap-1">
        <button
          className="btn-ghost btn-sm"
          disabled={page === 1}
          onClick={() => onChange(page - 1)}
        >
          Prev
        </button>
        {pages.map((p) => (
          <button
            key={p}
            onClick={() => onChange(p)}
            className={clsx(
              "h-8 w-8 rounded-lg text-xs font-semibold transition-colors",
              p === page ? "bg-royal-600 text-white shadow-soft" : "text-ink-500 hover:bg-ink-100"
            )}
          >
            {p}
          </button>
        ))}
        <button
          className="btn-ghost btn-sm"
          disabled={page === pageCount}
          onClick={() => onChange(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}

/* ---------- Empty state ---------- */
export function EmptyState({ icon: Icon, title = "Nothing here yet", text }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-royal-50 text-royal-500">
        <Icon size={28} />
      </div>
      <h3 className="mt-4 text-base font-semibold text-ink-800">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-ink-400">{text}</p>}
    </div>
  );
}

/* ---------- Timeline ---------- */
export function Timeline({ items }) {
  return (
    <ol className="relative ml-2 space-y-6 border-l-2 border-dashed border-royal-200 pl-6">
      {items.map((t, i) => (
        <li key={i} className="relative">
          <span
            className={clsx(
              "absolute -left-[31px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-card",
              i === items.length - 1
                ? "bg-linear-to-br from-flame-400 to-flame-500 shadow-soft"
                : "bg-linear-to-br from-royal-400 to-royal-600"
            )}
          />
          <p className="text-sm font-semibold text-ink-800">{t.label}</p>
          <p className="text-xs font-medium text-royal-600">
            {t.date}
            {t.by ? <span className="text-ink-400"> · {t.by}</span> : null}
          </p>
          {t.note && <p className="mt-1 text-sm text-ink-500">{t.note}</p>}
          {t.attachments?.length > 0 && <AttachmentChips items={t.attachments} />}
        </li>
      ))}
    </ol>
  );
}

/* ---------- Progress ring ---------- */
export function ProgressRing({ value = 0, size = 72, stroke = 8, color = "#3448e6", track = "#e3eaf2", children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (value / 100) * c}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}

/* ---------- Section heading (public pages) ---------- */
export function SectionHeading({ kicker, title, subtitle, center = true, light = false }) {
  return (
    <div className={clsx("max-w-2xl", center && "mx-auto text-center")}>
      {kicker && (
        <span className={clsx("section-kicker", light && "border-white/20 bg-white/10 text-royal-100")}>
          {kicker}
        </span>
      )}
      <h2 className={clsx("section-title", light && "text-white")}>{title}</h2>
      <span
        className={clsx(
          "mt-4 block h-1 w-16 rounded-full bg-linear-to-r from-royal-500 to-flame-400",
          center && "mx-auto"
        )}
      />
      {subtitle && (
        <p className={clsx("mt-4 text-base leading-relaxed", light ? "text-royal-100/90" : "text-ink-500")}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

/* ---------- Avatar ---------- */
export function Avatar({ name = "", size = "md" }) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  const sizes = { sm: "h-8 w-8 text-xs", md: "h-10 w-10 text-sm", lg: "h-16 w-16 text-xl" };
  return (
    <div
      className={clsx(
        "flex shrink-0 items-center justify-center rounded-full bg-linear-to-br from-royal-500 to-royal-700 font-bold text-white shadow-soft",
        sizes[size]
      )}
    >
      {initials || "?"}
    </div>
  );
}

/* ---------- Toast ---------- */
export function Toast({ toast, onClose }) {
  if (!toast) return null;
  const ok = toast.type !== "error";
  return (
    <div className="fixed bottom-6 right-6 z-[90] animate-pop">
      <div
        className={clsx(
          "flex items-start gap-3 rounded-2xl px-5 py-4 shadow-lift",
          ok ? "bg-ink-900 text-white" : "bg-rose-600 text-white"
        )}
      >
        <div className={clsx("mt-0.5 flex h-6 w-6 items-center justify-center rounded-full", ok ? "bg-emerald-500" : "bg-white/20")}>
          {ok ? "✓" : "!"}
        </div>
        <div>
          <p className="text-sm font-semibold">{toast.title || (ok ? "Success" : "Error")}</p>
          {toast.message && <p className="mt-0.5 text-xs opacity-80">{toast.message}</p>}
        </div>
        <button onClick={onClose} className="ml-2 text-white/60 hover:text-white">✕</button>
      </div>
    </div>
  );
}
