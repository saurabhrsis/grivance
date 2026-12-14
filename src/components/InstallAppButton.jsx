import React from "react";
import { Download, MonitorDown, Check } from "lucide-react";
import { clsx } from "../lib/cn";
import { useInstallApp } from "../services/pwa";

/**
 * "Install app" button: appears when the browser offers installation
 * (Chrome/Edge desktop + Android), hides once the app is installed.
 * `variant`: "header" (icon + label, compact) | "footer" (subtle text) | "card" (prominent).
 */
export default function InstallAppButton({ variant = "header", className, label }) {
  const { canInstall, standalone, install } = useInstallApp();
  const [done, setDone] = React.useState(false);

  if (standalone || (!canInstall && !done)) return null;

  const text = done ? "App installed" : label || "Install app";

  if (variant === "footer") {
    return (
      <button
        type="button"
        onClick={async () => {
          const choice = await install();
          if (choice?.outcome === "accepted" || !choice) setDone(true);
        }}
        className={clsx("inline-flex items-center gap-1.5 text-sm font-semibold text-royal-300 transition-colors hover:text-white", className)}
      >
        {done ? <Check size={14} /> : <Download size={14} />} {text}
      </button>
    );
  }

  if (variant === "card") {
    return (
      <button
        type="button"
        onClick={async () => {
          const choice = await install();
          if (choice?.outcome === "accepted" || !choice) setDone(true);
        }}
        className={clsx("btn-primary inline-flex items-center gap-2", className)}
      >
        {done ? <Check size={16} /> : <MonitorDown size={16} />} {text}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={async () => {
        const choice = await install();
        if (choice?.outcome === "accepted" || !choice) setDone(true);
      }}
      title={text}
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-xl border border-royal-200 bg-royal-50 px-3 py-2 text-xs font-semibold text-royal-700 transition-colors hover:bg-royal-100",
        className
      )}
    >
      {done ? <Check size={14} /> : <MonitorDown size={14} />}
      <span className="hidden sm:inline">{text}</span>
    </button>
  );
}
