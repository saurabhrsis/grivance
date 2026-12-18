import React, { useState } from "react";
import { Phone, Mail, MapPin, Clock, Send, CheckCircle2, Building2, ChevronDown, Headset, ShieldAlert, Baby, Siren, CloudLightning, ExternalLink } from "lucide-react";
import { district, talukas, helplines, divisionalCommissioner } from "../../data/district";
import { SectionHeading, Field, Input, Textarea } from "../../components/ui";
import { usePreferences } from "../../context/PreferencesContext";
import PlaceArtwork from "../../components/PlaceArtwork";

const prototypeHelp = [
  { q: "Is this a live grievance service?", a: "No. This independent prototype does not submit complaints or messages to a government office." },
  { q: "Where can I verify a taluka contact?", a: "Use the official Nagpur District Administration contact directory; this page does not invent taluka-office phone numbers." },
  { q: "How can I reach the Division office?", a: `The Divisional Commissioner office publishes its contacts at ${divisionalCommissioner.officeUrl}` },
];

const helpIcons = {
  citizen: Headset,
  women: ShieldAlert,
  child: Baby,
  crime: Siren,
  disaster: CloudLightning,
  emergency: Siren,
};

export default function Contact() {
  const { t } = usePreferences();
  const [previewed, setPreviewed] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", mobile: "", subject: "", message: "" });
  const [errors, setErrors] = useState({});

  const submit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = "Please enter your name";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.email = "Please enter a valid email";
    if (!/^\d{10}$/.test(form.mobile.replace(/\D/g, "").slice(-10))) nextErrors.mobile = "Please enter a valid 10-digit mobile number";
    if (!form.subject.trim()) nextErrors.subject = "Please enter a subject";
    if (form.message.trim().length < 10) nextErrors.message = "Please describe your query (min 10 characters)";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) setPreviewed(true);
  };

  const resetPreview = () => {
    setPreviewed(false);
    setForm({ name: "", email: "", mobile: "", subject: "", message: "" });
  };

  return (
    <>
      <section className="relative overflow-hidden bg-linear-to-br from-royal-800 via-royal-900 to-ink-950">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(255,116,32,0.16),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(76,99,245,0.28),transparent_60%)]" />
        <div className="container-x relative py-16 text-center">
          <span className="section-kicker border-white/20 bg-white/10 text-royal-100">{t("contact.kicker")}</span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">{t("contact.h1")}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/80">{t("contact.sub")}</p>
        </div>
      </section>

      <section className="container-x -mt-8 relative z-10">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Phone, title: t("contact.helpline"), lines: [district.helpline, "Citizen Call Center · district-published number"], href: `tel:${district.helpline}` },
            { icon: Mail, title: t("contact.email"), lines: [district.email, "Official Nagpur Collector Office contact"], href: `mailto:${district.email}` },
            { icon: MapPin, title: t("contact.office"), lines: [district.collectorate, district.name + ", Maharashtra"], href: district.website },
            { icon: Clock, title: t("contact.hours"), lines: [t("contact.hoursVal")], href: district.website },
          ].map((card) => (
            <div key={card.title} className="card p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-royal-50 text-royal-600"><card.icon size={21} /></div>
              <h3 className="mt-4 font-bold text-ink-900">{card.title}</h3>
              {card.lines.map((line, index) => (
                card.href && index === 0
                  ? <a key={index} href={card.href} className="mt-1 block break-words text-sm font-medium text-royal-600 hover:underline">{line}</a>
                  : <p key={index} className="mt-1 break-words text-sm text-ink-500">{line}</p>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className="container-x py-14">
        <SectionHeading kicker={t("help.kicker")} title={t("help.title")} sub={t("help.sub")} />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {helplines.map((help) => {
            const Icon = helpIcons[help.key] || Phone;
            return (
              <a key={help.key} href={`tel:${help.number}`} className="card p-6 transition hover:-translate-y-1 hover:shadow-lift">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-flame-50 text-flame-600"><Icon size={21} /></div>
                <p className="mt-4 font-bold text-ink-900">{t(`help.${help.key}`)}</p>
                <p className="mt-1 font-display text-2xl font-bold tracking-wide text-royal-600">{help.number}</p>
                <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-flame-600"><Phone size={13} /> {t("help.call")}</p>
              </a>
            );
          })}
        </div>
      </section>

      <section className="container-x grid gap-10 py-16 lg:grid-cols-[1.2fr_1fr]">
        <div className="card p-8">
          <SectionHeading center={false} kicker={t("contact.form")} title={t("contact.message")} />
          <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900">{t("contact.formNote")}</p>
          {previewed ? (
            <div className="mt-8 flex flex-col items-center py-10 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600"><CheckCircle2 size={32} /></div>
              <h3 className="mt-4 text-xl font-bold text-ink-900">{t("contact.previewTitle")}</h3>
              <p className="mt-2 max-w-sm text-sm text-ink-500">{t("contact.previewMsg")}</p>
              <button className="btn-ghost mt-6" onClick={resetPreview}>{t("contact.previewReset")}</button>
            </div>
          ) : (
            <form className="mt-8 space-y-5" onSubmit={submit} noValidate>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={t("contact.name")} error={errors.name}>
                  <Input placeholder="e.g. Sample Citizen" value={form.name} error={errors.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
                </Field>
                <Field label={t("contact.mobile")} error={errors.mobile}>
                  <Input placeholder="10-digit sample number" value={form.mobile} error={errors.mobile} onChange={(event) => setForm({ ...form, mobile: event.target.value })} />
                </Field>
              </div>
              <Field label={t("contact.email")} error={errors.email}>
                <Input type="email" placeholder="you@example.invalid" value={form.email} error={errors.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
              </Field>
              <Field label={t("contact.subject")} error={errors.subject}>
                <Input placeholder="Sample message subject" value={form.subject} error={errors.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })} />
              </Field>
              <Field label={t("contact.message")} error={errors.message}>
                <Textarea placeholder="Enter sample text only; this form does not send a message…" value={form.message} error={errors.message} onChange={(event) => setForm({ ...form, message: event.target.value })} />
              </Field>
              <button type="submit" className="btn-primary w-full py-3"><Send size={16} /> {t("contact.previewSubmit")}</button>
            </form>
          )}
        </div>

        <div className="space-y-6">
          <div className="card overflow-hidden">
            <div className="bg-linear-to-r from-royal-600 to-royal-700 px-6 py-5 text-white">
              <h3 className="flex items-center gap-2 font-bold"><Building2 size={19} /> {t("contact.directory")}</h3>
              <p className="mt-1 text-sm text-royal-100/85">Taluka names only · no unverified local phone numbers</p>
            </div>
            <ul className="max-h-[330px] divide-y divide-ink-100 overflow-y-auto">
              {talukas.map((taluka) => (
                <li key={taluka} className="flex items-center justify-between px-6 py-3.5 hover:bg-royal-50/40">
                  <span className="text-sm font-semibold text-ink-800">{taluka}</span>
                  <span className="text-xs text-ink-400">Nagpur District</span>
                </li>
              ))}
            </ul>
            <a href="https://nagpur.gov.in/contact-us/" target="_blank" rel="noreferrer" className="mx-6 my-4 inline-flex items-center gap-2 text-sm font-semibold text-royal-700 hover:underline">
              Official district contact directory <ExternalLink size={14} />
            </a>
          </div>

          <div className="card p-6">
            <h3 className="font-bold text-ink-900">Prototype information</h3>
            <ul className="mt-4 space-y-4">
              {prototypeHelp.map((item) => (
                <li key={item.q}>
                  <p className="flex items-start gap-2 text-sm font-semibold text-ink-800"><ChevronDown size={16} className="mt-0.5 shrink-0 text-royal-500" /> {item.q}</p>
                  <p className="mt-1 pl-6 text-sm text-ink-500">{item.a}</p>
                </li>
              ))}
            </ul>
            <a href={divisionalCommissioner.officeUrl} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-royal-700 hover:underline">Divisional Commissioner Office <ExternalLink size={14} /></a>
          </div>

          <div className="card overflow-hidden">
            <div className="bg-linear-to-r from-flame-500 to-flame-600 px-6 py-5 text-white">
              <h3 className="flex items-center gap-2 font-bold"><MapPin size={19} /> {t("map.loc")}</h3>
              <p className="mt-1 text-sm text-white/85">{district.collectorate}</p>
            </div>
            <PlaceArtwork art="collector" title="Nagpur Collector Office · illustration" className="h-56" />
            <div className="space-y-3 p-4">
              <p className="text-xs leading-relaxed text-ink-500">Illustration only, not a map or exact site image. Confirm office details on the district administration’s official pages.</p>
              <a href="https://nagpur.gov.in/contact-us/" target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-xl border border-royal-200 px-4 py-2.5 text-sm font-semibold text-royal-600 transition hover:bg-royal-50">
                <ExternalLink size={15} /> Official district contact directory
              </a>
              <a href={district.website} target="_blank" rel="noreferrer" className="block text-center text-xs font-medium text-royal-700 hover:underline">Nagpur District Administration website</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
