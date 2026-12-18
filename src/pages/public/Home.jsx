import React, { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  FilePlus2, SearchCheck, Building2, PhoneCall, ArrowRight, ShieldCheck,
  Clock, TrendingUp, Users, MapPin, ChevronRight, ChevronLeft, ExternalLink,
  ClipboardCheck, Route, ShieldAlert, BadgeCheck,
} from "lucide-react";
import { district, categories, helplines, divisionalCommissioner, districtCollector, divisionDistricts } from "../../data/district";
import { faqs as i18nFaqs } from "../../data/i18n";
import { counts } from "../../data/store";
import { useStore } from "../../context/AuthContext";
import { SectionHeading, ProgressRing, Avatar, Reveal } from "../../components/ui";
import { usePreferences } from "../../context/PreferencesContext";
import { clsx } from "../../lib/cn";
import PlaceArtwork from "../../components/PlaceArtwork";

const counterTone = {
  total: { icon: FilePlus2, tone: "text-royal-600 bg-royal-50" },
  inProgress: { icon: Clock, tone: "text-amber-600 bg-amber-50" },
  resolved: { icon: ShieldCheck, tone: "text-emerald-600 bg-emerald-50" },
  closed: { icon: TrendingUp, tone: "text-violet-600 bg-violet-50" },
};

const heroSlides = (t) => [
  {
    img: "/images/nagpur-metro-wardha-road.webp",
    credit: "Nagpur Metro · Wardha Road skyline — Heramb2",
    source: "https://commons.wikimedia.org/wiki/File:Nagpur-Metro.webp",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    kicker: t("hero.tag"),
    h1a: t("hero.h1a"),
    h1b: t("hero.h1b"),
    h1c: t("hero.h1c"),
    sub: t("hero.sub"),
  },
  {
    img: "/images/nagpur-oranges.jpg",
    credit: "Nagpur oranges — Ranjithkumar Murugesan",
    source: "https://commons.wikimedia.org/wiki/File:NAGPUR_ORANGE.jpg",
    license: "CC0 1.0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    kicker: t("hero.s3.kicker"),
    h1a: t("hero.s3.h1a"),
    h1b: t("hero.s3.h1b"),
    h1c: t("hero.s3.h1c"),
    sub: t("hero.s3.sub"),
  },
];

function Hero() {
  const { t } = usePreferences();
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const slides = heroSlides(t);

  useEffect(() => {
    if (paused) return undefined;
    const id = setInterval(() => setIdx((i) => (i + 1) % slides.length), 7000);
    return () => clearInterval(id);
  }, [paused, slides.length]);

  const go = (n) => setIdx((n + slides.length) % slides.length);
  const s = slides[idx];

  return (
    <section
      className="relative min-h-[calc(100svh-104px)] overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* slide backgrounds (crossfade) */}
      {slides.map((sl, i) => (
        <div
          key={sl.img}
          className={clsx("absolute inset-0 transition-opacity duration-1000", i === idx ? "opacity-100" : "opacity-0")}
          aria-hidden={i !== idx}
        >
          <img src={sl.img} alt="" className="h-full w-full object-cover" loading={i === 0 ? "eager" : "lazy"} />
          <div className="absolute inset-0 bg-linear-to-r from-ink-950/92 via-ink-950/70 to-royal-950/40" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(76,99,245,0.22),transparent_55%)]" />
        </div>
      ))}

      {/* Current photo attribution is visible and linked to the source and licence. */}
      <div className="absolute bottom-[62px] left-4 z-20 max-w-[calc(100%-9rem)] rounded-lg border border-white/15 bg-ink-950/55 px-3 py-1.5 text-[10px] leading-snug text-white/85 shadow-sm backdrop-blur sm:left-6 sm:max-w-none lg:left-10">
        <a href={s.source} target="_blank" rel="noreferrer" className="underline decoration-white/40 underline-offset-2 hover:text-white">
          Photo: {s.credit}
        </a>
        <span> · </span>
        <a href={s.licenseUrl} target="_blank" rel="noreferrer" className="underline decoration-white/40 underline-offset-2 hover:text-white">
          {s.license}
        </a>
      </div>

      {/* content */}
      <div className="relative flex min-h-[calc(100svh-104px)] items-center">
        <div key={idx} className="container-x w-full animate-fadeUp py-16 lg:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-royal-100 backdrop-blur">
              <MapPin size={13} className="text-flame-300" />
              {s.kicker}
            </span>

            <h1 className="mt-6 text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-[3.45rem]">
              {s.h1a}
              <br />
              <span className="bg-linear-to-r from-royal-300 via-royal-200 to-flame-300 bg-clip-text text-transparent">
                {s.h1b}
              </span>{" "}
              {s.h1c}
            </h1>

            <p className="mt-4 text-xl font-bold tracking-tight sm:text-2xl">
              <span className="bg-linear-to-r from-flame-300 to-royal-200 bg-clip-text text-transparent">
                {t("tagline")}
              </span>
            </p>

            <p className="mt-5 max-w-xl text-lg leading-relaxed text-royal-100/90">{s.sub}</p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link to="/raise-complaint" className="btn-accent px-7 py-3.5 text-base">
                <FilePlus2 size={18} /> {t("cta.raise")}
              </Link>
              <Link
                to="/track-complaint"
                className="btn border border-white/25 bg-white/10 px-7 py-3.5 text-base text-white hover:bg-white/20"
              >
                <SearchCheck size={18} /> {t("cta.trackStatus")}
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-royal-100/80">
              <span className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-emerald-300" /> {t("hero.free")}
              </span>
              <span className="flex items-center gap-2">
                <Clock size={16} className="text-emerald-300" /> {t("hero.sla")}
              </span>
              <span className="flex items-center gap-2">
                <Users size={16} className="text-emerald-300" /> {counts().total.toLocaleString("en-IN")} {t("hero.served")}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* carousel controls */}
      <div className="absolute bottom-24 right-5 z-20 flex items-center gap-2.5 lg:bottom-28 lg:right-10">
        <button
          onClick={() => go(idx - 1)}
          aria-label="Previous slide"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition-colors hover:bg-white/25"
        >
          <ChevronLeft size={18} />
        </button>
        <div className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2.5 backdrop-blur">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => go(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={clsx(
                "h-2 rounded-full transition-all duration-300",
                i === idx ? "w-7 bg-flame-400" : "w-2 bg-white/50 hover:bg-white/80"
              )}
            />
          ))}
        </div>
        <button
          onClick={() => go(idx + 1)}
          aria-label="Next slide"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur transition-colors hover:bg-white/25"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* wave divider */}
      <svg
        viewBox="0 0 1440 74"
        className="absolute inset-x-0 bottom-0 z-10 block h-[56px] w-full fill-sand-50 lg:h-[74px]"
        preserveAspectRatio="none"
      >
        <path d="M0,40 C240,80 480,0 720,24 C960,48 1200,72 1440,32 L1440,74 L0,74 Z" />
      </svg>
    </section>
  );
}

function QuickActions() {
  const { t } = usePreferences();
  const actions = [
    { icon: FilePlus2, title: t("qa.raise.t"), text: t("qa.raise.d"), to: "/raise-complaint", primary: true },
    { icon: SearchCheck, title: t("qa.track.t"), text: t("qa.track.d"), to: "/track-complaint" },
    { icon: Building2, title: t("qa.dept.t"), text: t("qa.dept.d"), to: "/departments" },
    { icon: PhoneCall, title: t("qa.help.t"), text: t("qa.help.d"), to: "/contact" },
  ];
  return (
    <section className="container-x -mt-2 relative z-10">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {actions.map((a) => (
          <Link
            key={a.title}
            to={a.to}
            className={clsx(
              "card group p-6 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift",
              a.primary && "ring-2 ring-flame-300/60"
            )}
          >
            <div
              className={clsx(
                "flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-soft transition-transform group-hover:scale-110",
                a.primary ? "bg-linear-to-br from-flame-400 to-flame-500" : "bg-linear-to-br from-royal-500 to-royal-700"
              )}
            >
              <a.icon size={22} />
            </div>
            <h3 className="mt-4 font-bold text-ink-900">{a.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{a.text}</p>
            <span className={clsx("mt-4 inline-flex items-center gap-1 text-sm font-semibold", a.primary ? "text-flame-500" : "text-royal-600")}>
              {t("qa.open")} <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Counters() {
  const { t } = usePreferences();
  const c = counts();
  const cards = [
    { key: "total", label: t("stats.total"), value: c.total.toLocaleString("en-IN") },
    { key: "inProgress", label: t("stats.progress"), value: c.inProgress },
    { key: "resolved", label: t("stats.resolved"), value: c.resolved.toLocaleString("en-IN") },
    { key: "closed", label: t("stats.closed"), value: c.closed.toLocaleString("en-IN") },
  ];
  return (
    <section className="container-x py-20">
      <SectionHeading kicker={t("stats.kicker")} title={t("stats.title")} subtitle={t("stats.sub")} />
      <div className="mt-12 grid items-center gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="grid gap-5 sm:grid-cols-2">
          {cards.map((card) => {
            const meta = counterTone[card.key];
            return (
              <div key={card.key} className="card flex items-center gap-5 p-6 transition-all hover:-translate-y-1 hover:shadow-lift">
                <div className={clsx("flex h-14 w-14 items-center justify-center rounded-2xl", meta.tone)}>
                  <meta.icon size={26} />
                </div>
                <div>
                  <p className="text-3xl font-bold tracking-tight text-ink-900">{card.value}</p>
                  <p className="mt-0.5 text-sm font-medium text-ink-500">{card.label}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="card flex flex-col items-center gap-4 bg-linear-to-br from-royal-700 to-royal-900 p-8 text-center">
          <ProgressRing value={c.resolutionRate} size={130} stroke={11} color="#ff7420" track="rgba(255,255,255,0.15)">
            <div>
              <p className="text-2xl font-bold text-white">{c.resolutionRate}%</p>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-royal-200">{t("stats.resolved")}</p>
            </div>
          </ProgressRing>
          <div>
            <p className="text-lg font-bold text-white">{t("stats.rate")}</p>
            <p className="mt-1 text-sm text-royal-100/85">
              {(c.resolved + c.closed).toLocaleString("en-IN")} of {c.total.toLocaleString("en-IN")} sample records. {t("stats.rateDetail")}
            </p>
          </div>
          <Link to="/track-complaint" className="btn mt-2 border border-white/20 bg-white/10 text-white hover:bg-white/20 btn-sm">
            {t("stats.view")} <ChevronRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const { t } = usePreferences();
  const steps = [1, 2, 3, 4].map((n) => ({ step: n, title: t(`how.s${n}.t`), text: t(`how.s${n}.d`) }));
  return (
    <section className="bg-linear-to-b from-card to-royal-50/60 py-20">
      <div className="container-x">
        <SectionHeading
          kicker={t("how.kicker")}
          title={t("how.title")}
          subtitle={t("how.sub")}
        />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <div key={s.step} className="relative card p-7 transition-all hover:-translate-y-1 hover:shadow-lift">
              <div className="absolute -top-4 left-7 flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-royal-500 to-royal-700 text-sm font-bold text-white shadow-soft">
                {s.step}
              </div>
              <h3 className="mt-4 text-lg font-bold text-ink-900">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-500">{s.text}</p>
              {i < 3 && (
                <ArrowRight size={20} className="absolute -right-3 top-1/2 hidden -translate-y-1/2 text-royal-300 lg:block" />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function SlaProcess() {
  const { t } = usePreferences();
  const steps = [1, 2, 3, 4].map((n) => ({
    day: t(`sla30.s${n}.day`),
    title: t(`sla30.s${n}.t`),
    text: t(`sla30.s${n}.d`),
  }));
  const icons = [ClipboardCheck, Route, ShieldAlert, BadgeCheck];
  return (
    <section className="relative overflow-hidden bg-linear-to-br from-royal-600 via-royal-500 to-royal-700 py-20 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.16),transparent_55%)]" />
      <div className="container-x relative">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-royal-100">
            <Clock size={13} className="text-flame-300" /> {t("sla30.kicker")}
          </span>
          <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">{t("sla30.title")}</h2>
          <p className="mt-4 text-lg leading-relaxed text-royal-100/90">{t("sla30.sub")}</p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => {
            const Icon = icons[i];
            return (
              <div key={s.day} className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur transition-all hover:-translate-y-1 hover:bg-white/15">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-white">
                    <Icon size={20} />
                  </span>
                  <span className="rounded-full bg-flame-400 px-3 py-1 text-xs font-bold text-white">{s.day}</span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-white">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-royal-100/85">{s.text}</p>
              </div>
            );
          })}
        </div>

        <p className="mt-12 text-center text-xl font-bold tracking-tight sm:text-2xl">
          <span className="bg-linear-to-r from-flame-300 via-white to-flame-300 bg-clip-text text-transparent">
            {t("tagline")}
          </span>
        </p>
      </div>
    </section>
  );
}

function DepartmentsStrip() {
  const departments = useStore("departments");
  return (
    <section className="container-x py-20">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading
          center={false}
          kicker="Departments"
          title="Sample department routing"
          subtitle="The prototype shows category-to-department mapping only; it is not connected to live Nagpur District offices."
        />
        <Link to="/departments" className="btn-ghost">
          All departments <ArrowRight size={16} />
        </Link>
      </div>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {departments.slice(0, 6).map((d, i) => (
          <div key={d.id} className="card group flex items-start gap-4 p-5 transition-all hover:-translate-y-1 hover:shadow-lift">
            <div
              className={clsx(
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white",
                ["bg-royal-500", "bg-flame-400", "bg-emerald-500", "bg-violet-500", "bg-sky-500", "bg-ink-600"][i % 6]
              )}
            >
              <Building2 size={20} />
            </div>
            <div>
              <h3 className="font-semibold text-ink-900">{d.name}</h3>
              <p className="mt-1 text-sm text-ink-500">
                {d.head} · {d.talukas} talukas covered
              </p>
              <span className="chip mt-2.5 bg-royal-50 text-royal-700 ring-1 ring-royal-100">{d.code}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Category pills */}
      <div className="mt-10 rounded-2xl border border-ink-100 bg-card p-6 shadow-soft">
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Complaint categories</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {categories.map((c) => (
            <span key={c} className="rounded-full border border-ink-200 bg-sand-50 px-4 py-1.5 text-sm font-medium text-ink-600 transition-colors hover:border-royal-300 hover:bg-royal-50 hover:text-royal-700">
              {c}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function Administration() {
  const commissioner = divisionalCommissioner;
  return (
    <section className="relative overflow-hidden bg-ink-950 py-20 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(76,99,245,0.18),transparent_55%)]" />
      <div className="container-x relative">
        <SectionHeading
          light
          kicker="Nagpur Division · Administrative leadership"
          title="Vijayalakshmi Prasanna Bidari, IAS"
          subtitle="The official divisional website lists Smt. Bidari as Divisional Commissioner. Nagpur District is one of six districts in the division; district administration is separately led by the Collector. This independent prototype does not imply her authorship, commissioning, or endorsement."
        />
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <article className="rounded-2xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur sm:p-7">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-32 w-32 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-2xl font-bold text-white" aria-label="Official profile link; portrait not reproduced">VPB</div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-royal-300">{commissioner.designation}</p>
                <h3 className="mt-2 text-xl font-bold text-white">{commissioner.honorificName}</h3>
                <p className="mt-2 text-sm text-white/75">{commissioner.batch} · {commissioner.cadre}</p>
                <a href={commissioner.profileUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-flame-300 hover:text-flame-200">
                  Official divisional profile <ExternalLink size={14} />
                </a>
              </div>
            </div>
            <p className="mt-5 text-sm leading-relaxed text-white/75">Nagpur Division comprises {divisionDistricts.join(", ")}. This portal prototype covers Nagpur District content only.</p>
          </article>

          <article className="rounded-2xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur sm:p-7">
            <p className="text-xs font-semibold uppercase tracking-wider text-royal-300">District-level leadership · separate role</p>
            <div className="mt-3 flex items-center gap-4">
              <Avatar name={districtCollector.name} size="lg" />
              <div>
                <h3 className="text-xl font-bold text-white">{districtCollector.name}</h3>
                <p className="text-sm font-medium text-royal-300">{districtCollector.designation}</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-white/75">{districtCollector.office}</p>
            <p className="mt-2 text-sm text-white/75">{districtCollector.phone} · {districtCollector.email}</p>
            <a href={districtCollector.profileUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-flame-300 hover:text-flame-200">
              Nagpur Collector Office <ExternalLink size={14} />
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}

function FaqPreview() {
  const { t, lang } = usePreferences();
  const list = (i18nFaqs[lang] || i18nFaqs.en).slice(0, 4);
  return (
    <section className="container-x py-20">
      <div className="grid gap-12 lg:grid-cols-2">
        <div>
          <SectionHeading
            center={false}
            kicker={t("faq.kicker")}
            title={t("faq.h1")}
            subtitle={t("faq.sub")}
          />
          <div className="mt-8 space-y-3">
            {list.map((f) => (
              <details key={f.q} className="card group p-5 transition-shadow hover:shadow-card">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink-800">
                  {f.q}
                  <ChevronRight size={18} className="shrink-0 text-royal-500 transition-transform group-open:rotate-90" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-ink-500">{f.a}</p>
              </details>
            ))}
          </div>
          <Link to="/faq" className="btn-primary mt-6">
            {t("faq.browseAll")} <ArrowRight size={16} />
          </Link>
        </div>

        <div className="relative min-h-[420px] overflow-hidden rounded-3xl">
          <PlaceArtwork art="lake" title="Nagpur district · illustrative scene" className="absolute inset-0 h-full w-full" />
          <div className="absolute inset-0 bg-linear-to-t from-ink-950/85 via-ink-950/20 to-transparent" />
          <div className="absolute bottom-0 p-8">
            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white">Prototype note</span>
            <p className="mt-3 text-lg font-semibold leading-relaxed text-white">
              {t("home.quote")}
            </p>
            <p className="mt-2 text-sm text-royal-200">{t("home.quoteBy")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function HelplineBand() {
  const { t } = usePreferences();
  return (
    <section className="container-x py-16">
      <SectionHeading kicker={t("help.kicker")} title={t("help.title")} sub={t("help.sub")} />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {helplines.map((h) => (
          <a key={h.key} href={`tel:${h.number}`} className="card flex items-center gap-4 p-5 transition hover:-translate-y-1 hover:shadow-lift">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-flame-50 text-lg font-bold text-flame-600">
              <PhoneCall size={20} />
            </div>
            <div>
              <p className="text-sm font-semibold text-ink-700">{t(`help.${h.key}`)}</p>
              <p className="font-display text-xl font-bold tracking-wide text-royal-600">{h.number}</p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

function CtaBand() {
  const { t } = usePreferences();
  return (
    <section className="container-x pb-20">
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-royal-600 via-royal-500 to-royal-700 px-8 py-14 text-center shadow-lift">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.14),transparent_60%)]" />
        <h2 className="relative text-3xl font-bold tracking-tight text-white sm:text-4xl">
          {t("cta.title")}
        </h2>
        <p className="relative mx-auto mt-4 max-w-xl text-lg text-royal-100">
          {t("cta.sub")}
        </p>
        <div className="relative mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/raise-complaint" className="btn-accent px-8 py-3.5 text-base">
            <FilePlus2 size={18} /> {t("cta.raise")}
          </Link>
          <Link to={`tel:${district.helpline}`} className="btn border border-white/25 bg-white/10 px-8 py-3.5 text-base text-white hover:bg-white/20">
            <PhoneCall size={18} /> {t("cta.call")} {district.helpline}
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <Reveal>
        <QuickActions />
      </Reveal>
      <Reveal>
        <Counters />
      </Reveal>
      <Reveal>
        <HowItWorks />
      </Reveal>
      <SlaProcess />
      <Reveal>
        <DepartmentsStrip />
      </Reveal>
      <Reveal>
        <Administration />
      </Reveal>
      <Reveal>
        <FaqPreview />
      </Reveal>
      <Reveal>
        <HelplineBand />
      </Reveal>
      <CtaBand />
    </>
  );
}
