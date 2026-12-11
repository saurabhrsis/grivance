import React, { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  FilePlus2, SearchCheck, Building2, PhoneCall, ArrowRight, ShieldCheck,
  Clock, TrendingUp, Users, MapPin, Star, ChevronRight,
} from "lucide-react";
import { district, adminTeam, howItWorks, categories, faqs } from "../../data/district";
import { counts } from "../../data/store";
import { departments } from "../../data/mock";
import { publicApi } from "../../services/publicApi";
import { SectionHeading, ProgressRing, Avatar } from "../../components/ui";
import { clsx } from "../../lib/cn";

const counterTone = {
  total: { icon: FilePlus2, tone: "text-ocean-600 bg-ocean-50" },
  inProgress: { icon: Clock, tone: "text-amber-600 bg-amber-50" },
  resolved: { icon: ShieldCheck, tone: "text-emerald-600 bg-emerald-50" },
  closed: { icon: TrendingUp, tone: "text-violet-600 bg-violet-50" },
};

function Hero() {
  const [visitors, setVisitors] = useState(district.websiteVisitors);

  useEffect(() => {
    let alive = true;
    // legacy endpoints: POST /public-portal/website-visitor, GET /public-portal/get-count
    publicApi.webSiteVisitors().catch(() => {});
    publicApi
      .fetchCounts()
      .then((res) => {
        const v = res?.data?.websiteVisitor;
        if (alive && typeof v === "number") setVisitors(v);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  return (
    <section className="relative overflow-hidden">
      {/* background image + overlays */}
      <div className="absolute inset-0">
        <img src="/images/hero-ratnagiri.jpg" alt="Ratnagiri coastline" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-r from-ink-950/92 via-ink-950/70 to-ocean-950/40" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(24,158,154,0.25),transparent_55%)]" />
      </div>

      <div className="container-x relative py-20 lg:py-28">
        <div className="max-w-3xl animate-fadeUp">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-ocean-100 backdrop-blur">
            <MapPin size={13} className="text-sunset-300" />
            {district.name} District · {district.state}
          </span>

          <h1 className="mt-6 text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-[3.45rem]">
            Your voice, heard.
            <br />
            <span className="bg-linear-to-r from-ocean-300 via-ocean-200 to-sunset-300 bg-clip-text text-transparent">
              Grievances resolved
            </span>{" "}
            — transparently, on time.
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ocean-100/90">
            The official Public Grievance Redressal System for the citizens of Ratnagiri.
            Raise an issue, track it live on a timeline, and see district-wide resolution
            statistics — all in one place.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/raise-complaint" className="btn-accent px-7 py-3.5 text-base">
              <FilePlus2 size={18} /> Raise a Complaint
            </Link>
            <Link
              to="/track-complaint"
              className="btn border border-white/25 bg-white/10 px-7 py-3.5 text-base text-white backdrop-blur hover:bg-white/20"
            >
              <SearchCheck size={18} /> Track Status
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-ocean-100/80">
            <span className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-emerald-300" /> Free & secure
            </span>
            <span className="flex items-center gap-2">
              <Clock size={16} className="text-emerald-300" /> 7–21 day resolution SLA
            </span>
            <span className="flex items-center gap-2">
              <Users size={16} className="text-emerald-300" /> {visitors.toLocaleString("en-IN")}+ citizens served
            </span>
          </div>
        </div>
      </div>

      {/* wave divider */}
      <svg viewBox="0 0 1440 74" className="relative block w-full fill-sand-50" preserveAspectRatio="none" height="74">
        <path d="M0,40 C240,80 480,0 720,24 C960,48 1200,72 1440,32 L1440,74 L0,74 Z" />
      </svg>
    </section>
  );
}

function QuickActions() {
  const actions = [
    { icon: FilePlus2, title: "Raise a Complaint", text: "Register a new grievance with mobile OTP verification.", to: "/raise-complaint", primary: true },
    { icon: SearchCheck, title: "Track Complaint", text: "See live status and timeline of your complaint.", to: "/track-complaint" },
    { icon: Building2, title: "Departments", text: "Browse the departments handling public grievances.", to: "/departments" },
    { icon: PhoneCall, title: "Help & Contact", text: "Toll-free helpline and taluka office contacts.", to: "/contact" },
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
              a.primary && "ring-2 ring-sunset-300/60"
            )}
          >
            <div
              className={clsx(
                "flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-soft transition-transform group-hover:scale-110",
                a.primary ? "bg-linear-to-br from-sunset-400 to-sunset-500" : "bg-linear-to-br from-ocean-500 to-ocean-700"
              )}
            >
              <a.icon size={22} />
            </div>
            <h3 className="mt-4 font-bold text-ink-900">{a.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{a.text}</p>
            <span className={clsx("mt-4 inline-flex items-center gap-1 text-sm font-semibold", a.primary ? "text-sunset-500" : "text-ocean-600")}>
              Open <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Counters() {
  const c = counts();
  const cards = [
    { key: "total", label: "Total Registered", value: c.total.toLocaleString("en-IN") },
    { key: "inProgress", label: "In Progress", value: c.inProgress },
    { key: "resolved", label: "Resolved", value: c.resolved.toLocaleString("en-IN") },
    { key: "closed", label: "Closed", value: c.closed.toLocaleString("en-IN") },
  ];
  return (
    <section className="container-x py-20">
      <SectionHeading
        kicker="District at a glance"
        title="Grievance statistics, updated live"
        subtitle="Real-time counters of every complaint registered across the nine talukas of Ratnagiri district."
      />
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

        <div className="card flex flex-col items-center gap-4 bg-linear-to-br from-ocean-700 to-ocean-900 p-8 text-center">
          <ProgressRing value={c.resolutionRate} size={130} stroke={11} color="#fb7d38" track="rgba(255,255,255,0.15)">
            <div>
              <p className="text-2xl font-bold text-white">{c.resolutionRate}%</p>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-ocean-200">Resolved</p>
            </div>
          </ProgressRing>
          <div>
            <p className="text-lg font-bold text-white">Overall Resolution Rate</p>
            <p className="mt-1 text-sm text-ocean-100/85">
              {(c.resolved + c.closed).toLocaleString("en-IN")} of {c.total.toLocaleString("en-IN")} complaints
              resolved or closed with citizen feedback.
            </p>
          </div>
          <Link to="/complaints" className="btn mt-2 border border-white/20 bg-white/10 text-white hover:bg-white/20 btn-sm">
            View complaint list <ChevronRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section className="bg-linear-to-b from-white to-ocean-50/60 py-20">
      <div className="container-x">
        <SectionHeading
          kicker="How it works"
          title="Four simple steps to resolution"
          subtitle="Every complaint follows a transparent, time-bound workflow — from registration to citizen-verified closure."
        />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {howItWorks.map((s, i) => (
            <div key={s.step} className="relative card p-7 transition-all hover:-translate-y-1 hover:shadow-lift">
              <div className="absolute -top-4 left-7 flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-ocean-500 to-ocean-700 text-sm font-bold text-white shadow-soft">
                {s.step}
              </div>
              <h3 className="mt-4 text-lg font-bold text-ink-900">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-500">{s.text}</p>
              {i < 3 && (
                <ArrowRight size={20} className="absolute -right-3 top-1/2 hidden -translate-y-1/2 text-ocean-300 lg:block" />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function DepartmentsStrip() {
  return (
    <section className="container-x py-20">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading
          center={false}
          kicker="Departments"
          title="Routed to the right desk, automatically"
          subtitle="Complaints are auto-assigned to the concerned department and taluka officer based on category and location."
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
                ["bg-ocean-500", "bg-sunset-400", "bg-emerald-500", "bg-violet-500", "bg-sky-500", "bg-ink-600"][i % 6]
              )}
            >
              <Building2 size={20} />
            </div>
            <div>
              <h3 className="font-semibold text-ink-900">{d.name}</h3>
              <p className="mt-1 text-sm text-ink-500">
                {d.head} · {d.talukas} talukas covered
              </p>
              <span className="chip mt-2.5 bg-ocean-50 text-ocean-700 ring-1 ring-ocean-100">{d.code}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Category pills */}
      <div className="mt-10 rounded-2xl border border-ink-100 bg-white p-6 shadow-soft">
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Complaint categories</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {categories.map((c) => (
            <span key={c} className="rounded-full border border-ink-200 bg-sand-50 px-4 py-1.5 text-sm font-medium text-ink-600 transition-colors hover:border-ocean-300 hover:bg-ocean-50 hover:text-ocean-700">
              {c}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function Administration() {
  return (
    <section className="relative overflow-hidden bg-ink-950 py-20 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(24,158,154,0.18),transparent_55%)]" />
      <div className="container-x relative">
        <SectionHeading
          light
          kicker="District administration"
          title="Led by the Collector, Ratnagiri"
          subtitle="The District Grievance Redressal Committee reviews escalated and time-barred complaints every week."
        />
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {adminTeam.map((m) => (
            <div key={m.name} className="rounded-2xl border border-white/10 bg-white/[0.06] p-7 backdrop-blur transition-all hover:border-ocean-400/40 hover:bg-white/[0.1]">
              <div className="flex items-center gap-4">
                <Avatar name={m.name} size="lg" />
                <div>
                  <h3 className="text-lg font-bold text-white">{m.name}</h3>
                  <p className="text-sm font-medium text-ocean-300">{m.designation}</p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-ink-200">{m.note}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FaqPreview() {
  return (
    <section className="container-x py-20">
      <div className="grid gap-12 lg:grid-cols-2">
        <div>
          <SectionHeading
            center={false}
            kicker="Support"
            title="Questions? We have answers."
            subtitle="Everything you need to know about filing, tracking and resolving a grievance on the portal."
          />
          <div className="mt-8 space-y-3">
            {faqs.slice(0, 4).map((f) => (
              <details key={f.q} className="card group p-5 transition-shadow hover:shadow-card">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink-800">
                  {f.q}
                  <ChevronRight size={18} className="shrink-0 text-ocean-500 transition-transform group-open:rotate-90" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-ink-500">{f.a}</p>
              </details>
            ))}
          </div>
          <Link to="/faq" className="btn-primary mt-6">
            Browse all FAQs <ArrowRight size={16} />
          </Link>
        </div>

        <div className="relative overflow-hidden rounded-3xl">
          <img src="/images/coast-cta.jpg" alt="Konkan coast" className="h-full min-h-[420px] w-full object-cover" />
          <div className="absolute inset-0 bg-linear-to-t from-ink-950/85 via-ink-950/20 to-transparent" />
          <div className="absolute bottom-0 p-8">
            <div className="flex items-center gap-1 text-sunset-300">
              {[1, 2, 3, 4, 5].map((i) => <Star key={i} size={16} fill="currentColor" />)}
            </div>
            <p className="mt-3 text-lg font-semibold leading-relaxed text-white">
              “Filed a water supply complaint at 10 AM — the junior engineer inspected the site the next morning.
              This is the Ratnagiri we want.”
            </p>
            <p className="mt-2 text-sm text-ocean-200">— Citizen feedback, Chiplun taluka</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function CtaBand() {
  return (
    <section className="container-x pb-20">
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-ocean-600 via-ocean-500 to-ocean-700 px-8 py-14 text-center shadow-lift">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.14),transparent_60%)]" />
        <h2 className="relative text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Have an issue in your neighbourhood?
        </h2>
        <p className="relative mx-auto mt-4 max-w-xl text-lg text-ocean-100">
          It takes less than three minutes to register. Your complaint reaches the right officer — and you can track every step.
        </p>
        <div className="relative mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/raise-complaint" className="btn-accent px-8 py-3.5 text-base">
            <FilePlus2 size={18} /> Raise a Complaint
          </Link>
          <Link to={`tel:${district.helpline}`} className="btn border border-white/25 bg-white/10 px-8 py-3.5 text-base text-white hover:bg-white/20">
            <PhoneCall size={18} /> Call {district.helpline}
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
      <QuickActions />
      <Counters />
      <HowItWorks />
      <DepartmentsStrip />
      <Administration />
      <FaqPreview />
      <CtaBand />
    </>
  );
}
