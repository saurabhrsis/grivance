import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Search, ChevronDown, LifeBuoy, MessageCircleQuestion, FilePlus2, SearchCheck } from "lucide-react";
import { faqs } from "../../data/district";
import { SectionHeading } from "../../components/ui";
import { clsx } from "../../lib/cn";

const topics = [
  { icon: FilePlus2, title: "Filing a Complaint", text: "OTP verification, categories, attachments and counter filing." },
  { icon: SearchCheck, title: "Tracking & Updates", text: "Complaint ID, status timeline, SMS alerts and feedback." },
  { icon: MessageCircleQuestion, title: "Escalation & Appeals", text: "SLA breaches, reopening complaints and collector review." },
];

export default function Faq() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(0);

  const filtered = faqs.filter(
    (f) =>
      f.q.toLowerCase().includes(query.toLowerCase()) ||
      f.a.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-ocean-700 via-ocean-600 to-ocean-800">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.12),transparent_60%)]" />
        <div className="container-x relative py-16 text-center">
          <span className="section-kicker border-white/20 bg-white/10 text-ocean-100">
            <LifeBuoy size={13} /> Help centre
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Frequently asked questions
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-ocean-100/90">
            Quick answers about filing, tracking and resolving grievances on the portal.
          </p>
          <div className="relative mx-auto mt-8 max-w-xl">
            <Search size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              className="input rounded-full py-3.5 pl-12 pr-5 shadow-lift"
              placeholder="Search a question…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
      </section>

      <section className="container-x grid gap-10 py-16 lg:grid-cols-[1fr_320px]">
        <div>
          <SectionHeading center={false} title="Popular questions" subtitle={`Showing ${filtered.length} of ${faqs.length} questions`} />
          <div className="mt-8 space-y-3">
            {filtered.map((f, i) => (
              <div
                key={f.q}
                className={clsx(
                  "card overflow-hidden transition-all",
                  open === i && "ring-1 ring-ocean-200"
                )}
              >
                <button
                  onClick={() => setOpen(open === i ? -1 : i)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <span className="font-semibold text-ink-800">{f.q}</span>
                  <ChevronDown
                    size={19}
                    className={clsx(
                      "shrink-0 text-ocean-500 transition-transform duration-300",
                      open === i && "rotate-180"
                    )}
                  />
                </button>
                {open === i && (
                  <p className="border-t border-ink-100 bg-sand-50/60 px-6 py-5 text-sm leading-relaxed text-ink-600 animate-fadeUp">
                    {f.a}
                  </p>
                )}
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="card py-14 text-center">
                <p className="text-ink-500">No questions match “{query}”. Try different keywords or contact support.</p>
              </div>
            )}
          </div>
        </div>

        <aside className="space-y-5">
          {topics.map((t) => (
            <div key={t.title} className="card p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ocean-50 text-ocean-600">
                <t.icon size={19} />
              </div>
              <h3 className="mt-3 font-bold text-ink-900">{t.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-500">{t.text}</p>
            </div>
          ))}
          <div className="rounded-2xl bg-gradient-to-br from-sunset-400 to-sunset-500 p-6 text-white shadow-card">
            <h3 className="text-lg font-bold">Still stuck?</h3>
            <p className="mt-1.5 text-sm text-white/90">
              Our helpline is open Mon–Sat, 8 AM to 8 PM. Or write to the grievance cell directly.
            </p>
            <Link to="/contact" className="btn mt-4 w-full bg-white text-sunset-600 hover:bg-white/90">
              Contact support
            </Link>
          </div>
        </aside>
      </section>
    </>
  );
}
