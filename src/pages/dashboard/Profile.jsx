import React, { useState, useEffect } from "react";
import { User, Mail, Building2, Shield, Save, CheckCircle2, KeyRound, Bell } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { Field, Input, Select, Avatar, Toast } from "../../components/ui";

export default function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState({
    name: user?.name || "",
    email: user?.email || "",
    designation: user?.designation || "",
    department: user?.department || "",
  });
  const [prefs, setPrefs] = useState({ emailAlerts: true, smsAlerts: true, weeklyDigest: false });
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <div className="space-y-7">
      <Toast toast={toast} onClose={() => setToast(null)} />

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink-900">My Profile</h1>
        <p className="mt-1 text-sm text-ink-500">Manage your account details, notifications and password.</p>
      </div>

      {/* Profile card */}
      <div className="card overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-ocean-600 via-ocean-500 to-sunset-400" />
        <div className="px-8 pb-8">
          <div className="-mt-10 flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <div className="rounded-full border-4 border-white shadow-card">
                <Avatar name={user?.name} size="lg" />
              </div>
              <div className="pb-1">
                <h2 className="text-xl font-bold text-ink-900">{user?.name}</h2>
                <p className="text-sm text-ink-500">{user?.designation} · {user?.department}</p>
              </div>
            </div>
            <span className="chip bg-ocean-50 text-ocean-700 ring-1 ring-ocean-200">
              <Shield size={13} /> {user?.role}
            </span>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <Field label="Full name">
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
                <Input className="pl-10" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
              </div>
            </Field>
            <Field label="Email address">
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
                <Input className="pl-10" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
              </div>
            </Field>
            <Field label="Designation">
              <div className="relative">
                <Shield size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
                <Input className="pl-10" value={profile.designation} onChange={(e) => setProfile({ ...profile, designation: e.target.value })} />
              </div>
            </Field>
            <Field label="Department / posting">
              <div className="relative">
                <Building2 size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
                <Input className="pl-10" value={profile.department} onChange={(e) => setProfile({ ...profile, department: e.target.value })} />
              </div>
            </Field>
          </div>

          <button className="btn-primary mt-6" onClick={() => setToast({ title: "Profile updated", message: "Your details were saved successfully." })}>
            <Save size={16} /> Save changes
          </button>
        </div>
      </div>

      <div className="grid gap-7 lg:grid-cols-2">
        {/* Notifications */}
        <div className="card p-7">
          <h3 className="flex items-center gap-2 font-bold text-ink-900">
            <Bell size={18} className="text-ocean-600" /> Notification preferences
          </h3>
          <div className="mt-5 space-y-4">
            {[
              { key: "emailAlerts", label: "Email alerts for new assignments", text: "Get notified when a complaint is assigned to you." },
              { key: "smsAlerts", label: "SMS alerts for escalations", text: "Immediate SMS when a complaint breaches its SLA." },
              { key: "weeklyDigest", label: "Weekly performance digest", text: "A summary of your department’s resolution metrics." },
            ].map((p) => (
              <label key={p.key} className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-ink-100 p-4 transition-colors hover:border-ocean-200">
                <div>
                  <p className="text-sm font-semibold text-ink-800">{p.label}</p>
                  <p className="mt-0.5 text-xs text-ink-400">{p.text}</p>
                </div>
                <input
                  type="checkbox"
                  checked={prefs[p.key]}
                  onChange={(e) => setPrefs({ ...prefs, [p.key]: e.target.checked })}
                  className="mt-1 h-5 w-5 rounded border-ink-300 text-ocean-600 focus:ring-ocean-400"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Password */}
        <div className="card p-7">
          <h3 className="flex items-center gap-2 font-bold text-ink-900">
            <KeyRound size={18} className="text-ocean-600" /> Change password
          </h3>
          <div className="mt-5 space-y-4">
            <Field label="Current password">
              <Input type="password" placeholder="••••••••" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
            </Field>
            <Field label="New password" hint="Minimum 8 characters">
              <Input type="password" placeholder="••••••••" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
            </Field>
            <Field label="Confirm new password">
              <Input type="password" placeholder="••••••••" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
            </Field>
          </div>
          <button
            className="btn-primary mt-5 w-full"
            onClick={() => {
              if (pw.next.length < 8) return setToast({ type: "error", title: "Password too short", message: "Use at least 8 characters." });
              if (pw.next !== pw.confirm) return setToast({ type: "error", title: "Passwords do not match" });
              setPw({ current: "", next: "", confirm: "" });
              setToast({ title: "Password changed", message: "Use your new password at next sign-in." });
            }}
          >
            <KeyRound size={16} /> Update password
          </button>
        </div>
      </div>
    </div>
  );
}
