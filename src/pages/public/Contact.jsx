import React, { useState } from "react";
import { Phone, Mail, MapPin, Clock, Send, CheckCircle2, Building2, ChevronDown, Headset, ShieldAlert, HeartHandshake, Baby, Siren, ShieldCheck, CloudLightning, Wheat, ExternalLink, Navigation } from "lucide-react";
import { district, talukas, helplines } from "../../data/district";
import { SectionHeading, Field, Input, Select, Textarea } from "../../components/ui";
import { usePreferences } from "../../context/PreferencesContext";

const talukaOffices = talukas.map((t) => ({
  taluka: t,
  office: `Office of the Tahsildar, ${t}`,
  phone: `0257-222${Math.floor(100 + Math.random() * 899)}`,
}));

const faqContact = [
  { q: "Grievance not resolved within SLA", a: "Escalate automatically: or call the helpline with your complaint ID." },
  { q: "Wrong department assigned", a: "Use the ‘Request Re-assignment’ option on your complaint timeline." },
  { q: "Need help filing online", a: "Visit any taluka help counter or Common Service Centre for assisted filing." },
];

const helpIcons = {
  citizen: Headset,
  women: ShieldAlert,
  womenDomestic: HeartHandshake,
  child: Baby,
  crime: Siren,
  cyber: ShieldCheck,
  disaster: CloudLightning,
  pds: Wheat,
};

export default function Contact() {
  const { t } = usePreferences();
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", mobile: "", subject: "", message: "" });
  const [errors, setErrors] = useState({});

  const submit = (e) => {
    e.preventDefault();
    const err = {};
    if (!form.name.trim()) err.name = "Please enter your name";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) err.email = "Please enter a valid email";
    if (!/^\d{10}$/.test(form.mobile.replace(/\D/g, "").slice(-10))) err.mobile = "Please enter a valid 10-digit mobile number";
    if (!form.subject.trim()) err.subject = "Please enter a subject";
    if (form.message.trim().length < 10) err.message = "Please describe your query (min 10 characters)";
    setErrors(err);
    if (Object.keys(err).length === 0) setSent(true);
  };

  return (
    <>
      <section className="relative overflow-hidden bg-linear-to-br from-royal-800 via-royal-900 to-ink-950">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(255,116,32,0.16),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(76,99,245,0.28),transparent_60%)]" />
        <div className="container-x relative py-16 text-center">
          <span className="section-kicker border-white/20 bg-white/10 text-royal-100">{t("contact.kicker")}</span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {t("contact.h1")}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/80">{t("contact.sub")}</p>
        </div>
      </section>

      {/* Contact cards */}
      <section className="container-x -mt-8 relative z-10">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Phone, title: t("contact.helpline"), lines: [district.helpline, "Mon–Sat · 8 AM to 8 PM"], href: `tel:${district.helpline}` },
            { icon: Mail, title: t("contact.email"), lines: [district.email, "Reply within 1 working day"], href: `mailto:${district.email}` },
            { icon: MapPin, title: t("contact.office"), lines: ["Collector Office, Jalgaon – 425001", district.name + ", Maharashtra"] },
            { icon: Clock, title: t("contact.hours"), lines: [t("contact.hoursVal")] },
          ].map((c) => (
            <div key={c.title} className="card p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-royal-50 text-royal-600">
                <c.icon size={21} />
              </div>
              <h3 className="mt-4 font-bold text-ink-900">{c.title}</h3>
              {c.lines.map((l, i) =>
                c.href && i === 0 ? (
                  <a key={i} href={c.href} className="mt-1 block text-sm font-medium text-royal-600 hover:underline">{l}</a>
                ) : (
                  <p key={i} className="mt-1 text-sm text-ink-500">{l}</p>
                )
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Helpline numbers */}
      <section className="container-x py-14">
        <SectionHeading kicker={t("help.kicker")} title={t("help.title")} sub={t("help.sub")} />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {helplines.map((h) => {
            const Icon = helpIcons[h.key];
            return (
              <a key={h.key} href={`tel:${h.number}`} className="card p-6 transition hover:-translate-y-1 hover:shadow-lift">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-flame-50 text-flame-600">
                  <Icon size={21} />
                </div>
                <p className="mt-4 font-bold text-ink-900">{t(`help.${h.key}`)}</p>
                <p className="mt-1 font-display text-2xl font-bold tracking-wide text-royal-600">{h.number}</p>
                <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-flame-600">
                  <Phone size={13} /> {t("help.call")}
                </p>
              </a>
            );
          })}
        </div>
      </section>

      {/* Form + offices */}
      <section className="container-x grid gap-10 py-16 lg:grid-cols-[1.2fr_1fr]">
        <div className="card p-8">
          <SectionHeading center={false} kicker={t("contact.form")} title={t("contact.message")} />
          {sent ? (
            <div className="mt-8 flex flex-col items-center py-10 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 size={32} />
              </div>
              <h3 className="mt-4 text-xl font-bold text-ink-900">Message sent!</h3>
              <p className="mt-2 max-w-sm text-sm text-ink-500">
                Thank you for writing in. Our team will respond to <b>{form.email}</b> within one working day.
              </p>
              <button className="btn-ghost mt-6" onClick={() => { setSent(false); setForm({ name: "", email: "", mobile: "", subject: "", message: "" }); }}>
                Send another message
              </button>
            </div>
          ) : (
            <form className="mt-8 space-y-5" onSubmit={submit} noValidate>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={t("contact.name")} error={errors.name}>
                  <Input placeholder="e.g. Suresh Kadam" value={form.name} error={errors.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </Field>
                <Field label={t("contact.mobile")} error={errors.mobile}>
                  <Input placeholder="10-digit mobile" value={form.mobile} error={errors.mobile}
                    onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
                </Field>
              </div>
              <Field label={t("contact.email")} error={errors.email}>
                <Input type="email" placeholder="you@example.com" value={form.email} error={errors.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </Field>
              <Field label={t("contact.subject")} error={errors.subject}>
                <Input placeholder="What is this regarding?" value={form.subject} error={errors.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })} />
              </Field>
              <Field label={t("contact.message")} error={errors.message}>
                <Textarea placeholder="Describe your query or feedback…" value={form.message} error={errors.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })} />
              </Field>
              <button type="submit" className="btn-primary w-full py-3">
                <Send size={16} /> Send message
              </button>
            </form>
          )}
        </div>

        <div className="space-y-6">
          <div className="card overflow-hidden">
            <div className="bg-linear-to-r from-royal-600 to-royal-700 px-6 py-5 text-white">
              <h3 className="flex items-center gap-2 font-bold">
                <Building2 size={19} /> {t("contact.directory")}
              </h3>
              <p className="mt-1 text-sm text-royal-100/85">Walk-in help counters across the district</p>
            </div>
            <ul className="max-h-[330px] divide-y divide-ink-100 overflow-y-auto">
              {talukaOffices.map((t) => (
                <li key={t.taluka} className="flex items-center justify-between px-6 py-3.5 hover:bg-royal-50/40">
                  <div>
                    <p className="text-sm font-semibold text-ink-800">{t.taluka}</p>
                    <p className="text-xs text-ink-400">{t.office}</p>
                  </div>
                  <a href={`tel:${t.phone}`} className="text-sm font-medium text-royal-600 hover:underline">{t.phone}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="card p-6">
            <h3 className="font-bold text-ink-900">Quick help</h3>
            <ul className="mt-4 space-y-4">
              {faqContact.map((f) => (
                <li key={f.q}>
                  <p className="flex items-start gap-2 text-sm font-semibold text-ink-800">
                    <ChevronDown size={16} className="mt-0.5 shrink-0 text-royal-500" /> {f.q}
                  </p>
                  <p className="mt-1 pl-6 text-sm text-ink-500">{f.a}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="card overflow-hidden">
            <div className="bg-linear-to-r from-flame-500 to-flame-600 px-6 py-5 text-white">
              <h3 className="flex items-center gap-2 font-bold">
                <Navigation size={19} /> {t("map.loc")}
              </h3>
              <p className="mt-1 text-sm text-white/85">Collector Office, Jalgaon – 425001</p>
            </div>
            <iframe
              title="Collector Office Jalgaon location map"
              className="h-[260px] w-full border-0"
              loading="lazy"
              src="https://www.openstreetmap.org/export/embed.html?bbox=75.5087%2C20.9532%2C75.6163%2C21.0632&amp;layer=mapnik&amp;marker=21.0082%2C75.5626"
            />
            <div className="p-4">
              <a
                href="https://www.google.com/maps/search/?api=1&query=District+Collector+Office%2C+Jalgaon%2C+Maharashtra"
                target="_blank" rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl border border-royal-200 px-4 py-2.5 text-sm font-semibold text-royal-600 transition hover:bg-royal-50"
              >
                <ExternalLink size={15} /> {t("map.openMaps")}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
