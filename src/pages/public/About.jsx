import React from "react";
import { Link } from "react-router";
import { Landmark, MapPin, Users, FileCheck2, Ruler, Waves, Anchor, ExternalLink } from "lucide-react";
import { district, adminTeam, talukas, divisionDistricts, divisionalCommissioner, districtCollector, officialSources } from "../../data/district";
import { famous, places } from "../../data/i18n";
import { SectionHeading, Avatar } from "../../components/ui";
import { usePreferences } from "../../context/PreferencesContext";
import PlaceArtwork from "../../components/PlaceArtwork";

const stats = [
  { icon: Landmark, key: "about.stat1", value: "14" },
  { icon: Users, key: "about.stat2", value: "7" },
  { icon: FileCheck2, key: "about.stat3", value: "13" },
  { icon: MapPin, key: "about.stat4", value: "776*" },
];

const factIcons = [Ruler, Landmark, MapPin, Waves, Users, Anchor];

export default function About() {
  const { t, lang } = usePreferences();
  const facts = [
    { value: `${district.areaKm2.toLocaleString("en-IN")} km²`, label: t("about.f1") },
    { value: district.name, label: t("about.f2") },
    { value: String(talukas.length), label: t("about.f3") },
    { value: "Nag · Kanhan · Pench", label: t("about.f4") },
    { value: district.population2011.toLocaleString("en-IN"), label: t("about.f5") },
    { value: district.division, label: t("about.f6") },
  ];
  const famousList = famous[lang] || famous.en;
  const placesList = places[lang] || places.en;
  const valueKeys = ["about.v1", "about.v2", "about.v3", "about.v4"];

  return (
    <>
      <section className="relative overflow-hidden bg-linear-to-br from-royal-800 via-royal-900 to-ink-950">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,116,32,0.18),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(76,99,245,0.28),transparent_60%)]" />
        <div className="container-x relative py-16 lg:py-20">
          <span className="section-kicker border-white/20 bg-white/10 text-royal-100">{t("about.kicker")}</span>
          <h1 className="mt-3 max-w-3xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">{t("about.h1")}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/80">{t("about.sub")}</p>
        </div>
      </section>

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
            {stats.map((item) => (
              <div key={item.key} className="card p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-royal-50 text-royal-600"><item.icon size={22} /></div>
                <p className="mt-4 text-3xl font-bold tracking-tight text-ink-900">{item.value}</p>
                <p className="mt-1 text-sm text-ink-500">{t(item.key)}</p>
              </div>
            ))}
            <p className="col-span-2 text-xs leading-relaxed text-ink-400">* The district profile lists 776 Gram Panchayats; Zilla Parishad sources publish different totals. Confirm the source and year before using this figure operationally.</p>
          </div>
        </div>
      </section>

      <section className="bg-linear-to-b from-card to-royal-50/60 py-16">
        <div className="container-x">
          <SectionHeading kicker={t("about.values.kicker")} title={t("about.values.title")} />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {valueKeys.map((key, index) => (
              <div key={key} className="card p-7 transition-all hover:-translate-y-1 hover:shadow-lift">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-royal-500 to-royal-700 text-white"><span className="text-lg font-bold">{index + 1}</span></div>
                <h3 className="mt-4 text-lg font-bold text-ink-900">{t(`${key}.t`)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">{t(`${key}.d`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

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
            {facts.map((fact, index) => {
              const Icon = factIcons[index];
              return (
                <div key={fact.label} className="card p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-royal-500 to-royal-700 text-white"><Icon size={19} /></div>
                  <p className="mt-3 text-xl font-bold tracking-tight text-ink-900">{fact.value}</p>
                  <p className="text-xs font-medium text-ink-500">{fact.label}</p>
                </div>
              );
            })}
            <p className="col-span-2 text-xs text-ink-400">Population and literacy are Census 2011 figures from the district profile. Gram Panchayat totals vary between district and ZP sources.</p>
          </div>
        </div>
      </section>

      <section className="bg-linear-to-b from-card to-royal-50/60 py-16">
        <div className="container-x">
          <SectionHeading kicker={t("about.famous.kicker")} title={t("about.famous.title")} />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {famousList.map((item) => (
              <article key={item.title} className="card group overflow-hidden transition-all hover:-translate-y-1 hover:shadow-lift">
                <PlaceArtwork art={item.art} title={item.title} className="h-48 transition-transform duration-500 group-hover:scale-[1.02]" />
                <div className="p-6">
                  <h3 className="text-lg font-bold text-ink-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-500">{item.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-16">
        <SectionHeading kicker={t("about.places.kicker")} title={t("about.places.title")} />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {placesList.map((place) => (
            <article key={place.name} className="card group overflow-hidden transition-all hover:-translate-y-1 hover:shadow-lift">
              <PlaceArtwork art={place.art} title={place.name} compact className="h-44 transition-transform duration-500 group-hover:scale-[1.02]" />
              <div className="p-5">
                <h3 className="font-bold text-ink-900">{place.name}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{place.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="container-x pb-16">
        <SectionHeading kicker={t("map.kicker")} title={t("map.title")} sub={t("map.sub")} />
        <div className="card mt-10 grid overflow-hidden md:grid-cols-[0.8fr_1.2fr]">
          <div className="flex min-h-60 flex-col items-center justify-center bg-linear-to-br from-royal-700 via-royal-800 to-ink-950 p-8 text-center text-white">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10"><MapPin size={29} /></div>
            <p className="mt-4 text-xl font-bold">{district.name} District</p>
            <p className="mt-1 text-sm text-royal-100">{talukas.length} talukas · {district.division}</p>
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-white/70">Taluka list only — not a boundary map or location-accurate depiction.</p>
          </div>
          <div className="flex flex-col justify-center p-7 sm:p-10">
            <h3 className="text-xl font-bold text-ink-900">Official district reference</h3>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-500">For the published district map, administrative boundaries and current office information, use the Government of Maharashtra’s Nagpur district website. This prototype does not reproduce a third-party map.</p>
            <a href={district.mapUrl} target="_blank" rel="noreferrer" className="btn-primary mt-5 w-fit"><ExternalLink size={15} /> Open official map page</a>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {officialSources.map((source) => (
            <a key={source.url} href={source.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-royal-700 hover:underline">{source.label} <ExternalLink size={13} /></a>
          ))}
        </div>
      </section>

      <section className="container-x pb-16">
        <div className="card overflow-hidden">
          <div className="grid lg:grid-cols-2">
            <div className="bg-linear-to-br from-royal-700 to-royal-900 p-8 text-white sm:p-10">
              <h2 className="text-2xl font-bold">{t("about.geo.title")}</h2>
              <p className="mt-3 leading-relaxed text-royal-100/90">{t("about.geo.text")}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {talukas.map((taluka) => <span key={taluka} className="rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm font-medium">{taluka}</span>)}
              </div>
            </div>
            <PlaceArtwork art="zero-mile" title="Zero Mile Stone · Nagpur" className="h-full min-h-[300px] sm:min-h-[340px]" />
          </div>
        </div>
      </section>

      <section className="bg-linear-to-br from-royal-900 via-ink-950 to-royal-900 py-16 text-white">
        <div className="container-x">
          <SectionHeading light kicker={t("about.team.kicker")} title={t("about.team.title")} />
          <article className="mt-10 rounded-3xl border border-white/10 bg-white/[0.06] p-6 sm:p-8">
            <div className="grid items-center gap-6 md:grid-cols-[auto_1fr]">
              <div className="flex h-32 w-32 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-3xl font-bold text-white" aria-label="Official profile link; no portrait reproduced">VPB</div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-royal-300">{divisionalCommissioner.designation}</p>
                <h3 className="mt-2 text-2xl font-bold">{divisionalCommissioner.honorificName}</h3>
                <p className="mt-2 text-sm text-white/75">{divisionalCommissioner.batch} · {divisionalCommissioner.cadre}</p>
                <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/75">Nagpur Division covers {divisionDistricts.join(", ")}. The portal prototype presents Nagpur District only. It does not claim to have been authored, commissioned, or endorsed by the Divisional Commissioner or Government of Maharashtra.</p>
                <a href={divisionalCommissioner.profileUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-flame-300 hover:text-flame-200">Official divisional profile <ExternalLink size={14} /></a>
              </div>
            </div>
          </article>
          <h3 className="mt-10 text-sm font-semibold uppercase tracking-wider text-royal-300">District-level offices · separate from divisional leadership</h3>
          <div className="mt-5 grid gap-6 lg:grid-cols-2">
            {adminTeam.map((member) => (
              <article key={member.name} className="rounded-2xl border border-white/10 bg-white/[0.06] p-7">
                <div className="flex items-center gap-4">
                  <Avatar name={member.name} size="lg" />
                  <div><h4 className="font-bold">{member.name}</h4><p className="text-sm text-royal-300">{member.designation}</p></div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-white/75">{member.note}</p>
                <a href={member.profileUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-flame-300 hover:text-flame-200">Official district information <ExternalLink size={14} /></a>
              </article>
            ))}
          </div>
          <p className="mt-5 text-xs text-white/55">District Collector: {districtCollector.name} · {districtCollector.designation}</p>
        </div>
      </section>
    </>
  );
}
