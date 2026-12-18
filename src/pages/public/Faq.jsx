import React, { useState } from "react";
import { Link } from "react-router";
import { Search, ChevronDown, LifeBuoy, MessageCircleQuestion, FilePlus2, SearchCheck } from "lucide-react";
import { SectionHeading } from "../../components/ui";
import { clsx } from "../../lib/cn";
import { usePreferences } from "../../context/PreferencesContext";
import { faqs as i18nFaqs } from "../../data/i18n";

const topics = [
  { icon: FilePlus2, title: "Sample filing flow", text: "Local sample form, fictional details and no SMS delivery or government submission." },
  { icon: SearchCheck, title: "Sample tracking", text: "Fictional IDs and timelines only; there are no live updates or SMS alerts." },
  { icon: MessageCircleQuestion, title: "Workflow examples", text: "Illustrative timing and reopening steps, not official rules or district review." },
];

export default function Faq() {
  const { t, lang } = usePreferences();
  const faqList = i18nFaqs[lang] || i18nFaqs.en;
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(0);

  const filtered = faqList.filter(
    (f) =>
      f.q.toLowerCase().includes(query.toLowerCase()) ||
      f.a.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <>
      <section className="relative overflow-hidden bg-linear-to-br from-royal-700 via-royal-600 to-royal-800">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.12),transparent_60%)]" />
        <div className="container-x relative py-16 text-center">
          <span className="section-kicker border-white/20 bg-white/10 text-royal-100">
            <LifeBuoy size={13} /> {t("faq.kicker")}
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {t("faq.h1")}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-royal-100/90">{t("faq.sub")}</p>
          <div className="relative mx-auto mt-8 max-w-xl">
            <Search size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              className="input rounded-full py-3.5 pl-12 pr-5 shadow-lift"
              placeholder={t("faq.h1")}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
      </section>

      <section className="container-x grid gap-10 py-16 lg:grid-cols-[1fr_320px]">
        <div>
          <SectionHeading center={false} title={t("faq.h1")} subtitle={`${filtered.length} / ${faqList.length}`} />
          <div className="mt-8 space-y-3">
            {filtered.map((f, i) => (
              <div
                key={f.q}
                className={clsx(
                  "card overflow-hidden transition-all",
                  open === i && "ring-1 ring-royal-200"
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
                      "shrink-0 text-royal-500 transition-transform duration-300",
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
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-royal-50 text-royal-600">
                <t.icon size={19} />
              </div>
              <h3 className="mt-3 font-bold text-ink-900">{t.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-500">{t.text}</p>
            </div>
          ))}
          <div className="rounded-2xl bg-linear-to-br from-flame-400 to-flame-500 p-6 text-white shadow-card">
            <h3 className="text-lg font-bold">Still stuck?</h3>
            <p className="mt-1.5 text-sm text-white/90">
              This prototype does not provide a live grievance channel. Use the official Nagpur District Administration contact links to confirm current procedures.
            </p>
            <Link to="/contact" className="btn mt-4 w-full bg-card text-flame-600 hover:bg-white/90">
              Official contact information
            </Link>
          </div>
        </aside>
      </section>
    </>
  );
}
