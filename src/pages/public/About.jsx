import React from "react";
import { Link } from "react-router";
import { Landmark, MapPin, Users, FileCheck2, Ruler, Waves, Anchor, ExternalLink } from "lucide-react";
import { district, adminTeam, talukas } from "../../data/district";
import { famous, places } from "../../data/i18n";
import { SectionHeading, Avatar, Reveal } from "../../components/ui";
import { usePreferences } from "../../context/PreferencesContext";

const stats = [
  { icon: Landmark, key: "about.stat1", value: "9" },
  { icon: Users, key: "about.stat2", value: "10+" },
  { icon: FileCheck2, key: "about.stat3", value: "2,800+" },
  { icon: MapPin, key: "about.stat4", value: "800+" },
];

const factIcons = [Ruler, Landmark, MapPin, Waves, Users, Anchor];

export default function About() {
  const { t, lang } = usePreferences();
  const facts = [
    { value: "11,765 km²", label: t("about.f1") },
    { value: "Jalgaon", label: t("about.f2") },
    { value: "15", label: t("about.f3") },
    { value: "Tapi & Girna", label: t("about.f4") },
    { value: "4.2 million+", label: t("about.f5") },
    { value: "Nashik", label: t("about.f6") },
  ];
  const famousList = famous[lang] || famous.en;
  const placesList = places[lang] || places.en;
  const valueKeys = ["about.v1", "about.v2", "about.v3", "about.v4"];

  return (
    <>
      {/* Hero: rich royal gradient */}
      <section className="relative overflow-hidden bg-linear-to-br from-royal-800 via-royal-900 to-ink-950">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,116,32,0.18),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(76,99,245,0.28),transparent_60%)]" />
        <div className="container-x relative py-16 lg:py-20">
          <span className="section-kicker border-white/20 bg-white/10 text-royal-100">{t("about.kicker")}</span>
          <h1 className="mt-3 max-w-3xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
            {t("about.h1")}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/80">{t("about.sub")}</p>
        </div>
      </section>

      {/* Mission */}
      <section className="container-x py-16">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading center={false} kicker={t("about.mission.kicker")} title={t("about.mission.title")} />
            <div className="mt-6 space-y-4 text-base leading-relaxed text-ink-600">
              <p>{t("about.mission.p1")}</p>
              <p>{t("about.mission.p2")}</p>
              <p>{t("about.mission.p3")}</p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/raise-complaint" className="btn-primary">{t("cta.raise")}</Link>
              <Link to="/departments" className="btn-ghost">{t("about.btn.depts")}</Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {stats.map((s) => (
              <div key={s.key} className="card p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-royal-50 text-royal-600">
                  <s.icon size={22} />
                </div>
                <p className="mt-4 text-3xl font-bold tracking-tight text-ink-900">{s.value}</p>
                <p className="mt-1 text-sm text-ink-500">{t(s.key)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-linear-to-b from-card to-royal-50/60 py-16">
        <div className="container-x">
          <SectionHeading kicker={t("about.values.kicker")} title={t("about.values.title")} />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {valueKeys.map((k, i) => (
              <div key={k} className="card p-7 transition-all hover:-translate-y-1 hover:shadow-lift">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-royal-500 to-royal-700 text-white">
                  <span className="text-lg font-bold">{i + 1}</span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-ink-900">{t(`${k}.t`)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">{t(`${k}.d`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Know Jalgaon */}
      <section className="container-x py-16">
        <div className="grid items-start gap-12 lg:grid-cols-[1.15fr_.85fr]">
          <div>
            <SectionHeading center={false} kicker={t("about.know.kicker")} title={t("about.know.title")} />
            <div className="mt-6 space-y-4 text-base leading-relaxed text-ink-600">
              <p>{t("about.know.p1")}</p>
              <p>{t("about.know.p2")}</p>
              <p>{t("about.know.p3")}</p>
              <p>{t("about.know.p4")}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {facts.map((f, i) => {
              const Icon = factIcons[i];
              return (
                <div key={f.label} className="card p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-royal-500 to-royal-700 text-white">
                    <Icon size={19} />
                  </div>
                  <p className="mt-3 text-xl font-bold tracking-tight text-ink-900">{f.value}</p>
                  <p className="text-xs font-medium text-ink-500">{f.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Famous things with images */}
      <section className="bg-linear-to-b from-card to-royal-50/60 py-16">
        <div className="container-x">
          <SectionHeading kicker={t("about.famous.kicker")} title={t("about.famous.title")} />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {famousList.map((f) => (
              <div key={f.title} className="card group overflow-hidden transition-all hover:-translate-y-1 hover:shadow-lift">
                <div className="relative h-48 overflow-hidden">
                  <img src={f.img} alt={f.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-linear-to-t from-ink-950/60 via-transparent to-transparent" />
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-ink-900">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-500">{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Places to visit with images */}
      <section className="container-x py-16">
        <SectionHeading kicker={t("about.places.kicker")} title={t("about.places.title")} />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {placesList.map((p) => (
            <div key={p.name} className="card group overflow-hidden transition-all hover:-translate-y-1 hover:shadow-lift">
              <div className="relative h-44 overflow-hidden">
                <img src={p.img} alt={p.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              </div>
              <div className="p-5">
                <h3 className="font-bold text-ink-900">{p.name}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{p.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* District map */}
      <section className="container-x pb-16">
        <SectionHeading kicker={t("map.kicker")} title={t("map.title")} sub={t("map.sub")} />
        <div className="card mt-10 overflow-hidden">
          <img src="/images/jalgaon-map.jpg" alt={t("map.title")} className="w-full bg-white object-contain p-6" />
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-ink-100 px-6 py-4">
            <p className="text-sm text-ink-500">
              {district.name} · Nashik Division · {talukas.length} talukas
            </p>
            <a href="/images/jalgaon-map.jpg" target="_blank" rel="noopener noreferrer" className="btn-ghost !py-2 text-sm">
              <ExternalLink size={15} /> {t("map.full")}
            </a>
          </div>
        </div>
      </section>

      {/* Geography */}
      <section className="container-x pb-16">
        <div className="card overflow-hidden">
          <div className="grid lg:grid-cols-2">
            <div className="bg-linear-to-br from-royal-700 to-royal-900 p-8 text-white sm:p-10">
              <h2 className="text-2xl font-bold">{t("about.geo.title")}</h2>
              <p className="mt-3 leading-relaxed text-royal-100/90">{t("about.geo.text")}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {talukas.map((t2) => (
                  <span key={t2} className="rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm font-medium">
                    {t2}
                  </span>
                ))}
              </div>
            </div>
            <img src="/images/jalgaon-hero-1.jpg" alt="Jalgaon banana farms" className="h-full min-h-[300px] w-full object-cover sm:min-h-[340px]" />
          </div>
        </div>
      </section>

      {/* Admin team */}
      <section className="bg-linear-to-br from-royal-900 via-ink-950 to-royal-900 py-16 text-white">
        <div className="container-x">
          <SectionHeading light kicker={t("about.team.kicker")} title={t("about.team.title")} />
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {adminTeam.map((m) => (
              <div key={m.name} className="rounded-2xl border border-white/10 bg-white/[0.06] p-7">
                <div className="flex items-center gap-4">
                  <Avatar name={m.name} size="lg" />
                  <div>
                    <h3 className="font-bold">{m.name}</h3>
                    <p className="text-sm text-royal-300">{m.designation}</p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-white/75">{m.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
