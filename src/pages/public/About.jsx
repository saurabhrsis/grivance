import React from "react";
import { Link } from "react-router-dom";
import { Target, Eye, HeartHandshake, Landmark, MapPin, Users, FileCheck2, ShieldCheck } from "lucide-react";
import { district, adminTeam, talukas } from "../../data/district";
import { SectionHeading, Avatar } from "../../components/ui";

const values = [
  { icon: Target, title: "Time-bound Redressal", text: "Every complaint carries a service-level timeline of 7–21 days, enforced by automatic escalation." },
  { icon: Eye, title: "Total Transparency", text: "Citizens see the same live timeline as officers — remarks, dates and action taken at every stage." },
  { icon: HeartHandshake, title: "Citizen First", text: "Free for all, accessible in simple language, and supported by taluka help counters and CSCs." },
  { icon: ShieldCheck, title: "Data Protection", text: "Personal details are used only for redressal. Public listings always mask contact information." },
];

const stats = [
  { icon: Landmark, label: "Talukas covered", value: "9" },
  { icon: Users, label: "Departments onboard", value: "10+" },
  { icon: FileCheck2, label: "Complaints resolved", value: "2,800+" },
  { icon: MapPin, label: "Gram Panchayats", value: "800+" },
];

export default function About() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink-950">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(24,158,154,0.22),transparent_55%)]" />
        <div className="container-x relative py-16 lg:py-20">
          <span className="section-kicker border-white/20 bg-white/10 text-ocean-100">About the portal</span>
          <h1 className="mt-3 max-w-3xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
            Building a responsive, accountable <span className="text-ocean-300">{district.name}</span> — one resolved grievance at a time.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-200">
            The {district.portalName} is the district administration’s unified platform for receiving,
            routing, monitoring and closing public grievances across all nine talukas of the Konkan division.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="container-x py-16">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading center={false} kicker="Our mission" title="Grievance redressal that citizens can trust" />
            <div className="mt-6 space-y-4 text-base leading-relaxed text-ink-600">
              <p>
                For too long, filing a government complaint meant paper forms, repeated visits to offices
                and no way to know what happened next. This portal replaces that with a simple digital
                workflow built around a single question — <em className="text-ocean-700">“What is the status of my complaint?”</em>
              </p>
              <p>
                Each grievance is auto-routed to the concerned department and taluka officer, monitored
                against service-level timelines, and escalated to the District Collector when deadlines
                lapse. Closure requires citizen feedback — so “resolved” truly means resolved.
              </p>
              <p>
                The platform supports online filing, counter-assisted filing at taluka help desks and
                Common Service Centres, and public tracking with complaint ID and mobile OTP.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/raise-complaint" className="btn-primary">Raise a Complaint</Link>
              <Link to="/departments" className="btn-ghost">Explore Departments</Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {stats.map((s) => (
              <div key={s.label} className="card p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-ocean-50 text-ocean-600">
                  <s.icon size={22} />
                </div>
                <p className="mt-4 text-3xl font-bold tracking-tight text-ink-900">{s.value}</p>
                <p className="mt-1 text-sm text-ink-500">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-gradient-to-b from-white to-ocean-50/60 py-16">
        <div className="container-x">
          <SectionHeading kicker="What we stand for" title="Principles guiding the redressal system" />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v) => (
              <div key={v.title} className="card p-7 transition-all hover:-translate-y-1 hover:shadow-lift">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-ocean-500 to-ocean-700 text-white">
                  <v.icon size={22} />
                </div>
                <h3 className="mt-4 text-lg font-bold text-ink-900">{v.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Geography */}
      <section className="container-x py-16">
        <div className="card overflow-hidden">
          <div className="grid lg:grid-cols-2">
            <div className="bg-gradient-to-br from-ocean-700 to-ocean-900 p-10 text-white">
              <h2 className="text-2xl font-bold">Nine talukas, one connected district</h2>
              <p className="mt-3 leading-relaxed text-ocean-100/90">
                From the beaches of Guhagar and the hills of Mandangad to the mango orchards of
                Rajapur and the ports of Ratnagiri — every corner of the district is covered by the
                same transparent grievance workflow.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {talukas.map((t) => (
                  <span key={t} className="rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm font-medium">
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <img src="/images/hero-ratnagiri.jpg" alt="Ratnagiri landscape" className="h-full min-h-[340px] w-full object-cover" />
          </div>
        </div>
      </section>

      {/* Admin team */}
      <section className="bg-ink-950 py-16 text-white">
        <div className="container-x">
          <SectionHeading light kicker="Leadership" title="District Grievance Redressal Committee" />
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {adminTeam.map((m) => (
              <div key={m.name} className="rounded-2xl border border-white/10 bg-white/[0.06] p-7">
                <div className="flex items-center gap-4">
                  <Avatar name={m.name} size="lg" />
                  <div>
                    <h3 className="font-bold">{m.name}</h3>
                    <p className="text-sm text-ocean-300">{m.designation}</p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-ink-200">{m.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
