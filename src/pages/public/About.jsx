import React from "react";
import { Link } from "react-router";
import {
  Target, Eye, HeartHandshake, Landmark, MapPin, Users, FileCheck2, ShieldCheck,
  Leaf, Waves, Castle, Mountain, UtensilsCrossed, Sun, Ship, Camera, Flower2,
  BookOpen, Anchor, Ruler,
} from "lucide-react";
import { district, adminTeam, talukas } from "../../data/district";
import { SectionHeading, Avatar } from "../../components/ui";

const values = [
  { icon: Target, title: "Time-bound Redressal", text: "Every complaint carries a service-level timeline of 7–21 days, enforced by automatic escalation." },
  { icon: Eye, title: "Total Transparency", text: "Citizens see the same live timeline as officers: remarks, dates and action taken at every stage." },
  { icon: HeartHandshake, title: "Citizen First", text: "Free for all, accessible in simple language, and supported by taluka help counters and CSCs." },
  { icon: ShieldCheck, title: "Data Protection", text: "Personal details are used only for redressal. Complaint data is never listed publicly." },
];

const stats = [
  { icon: Landmark, label: "Talukas covered", value: "9" },
  { icon: Users, label: "Departments onboard", value: "10+" },
  { icon: FileCheck2, label: "Complaints resolved", value: "2,800+" },
  { icon: MapPin, label: "Gram Panchayats", value: "800+" },
];

const districtFacts = [
  { icon: Ruler, label: "Area", value: "8,208 km²" },
  { icon: Landmark, label: "District HQ", value: "Ratnagiri" },
  { icon: MapPin, label: "Talukas", value: "9" },
  { icon: Waves, label: "Coastline", value: "220 km" },
  { icon: Users, label: "Population", value: "1.6 million+" },
  { icon: Anchor, label: "Division", value: "Konkan" },
];

const famousFor = [
  {
    icon: Leaf,
    title: "Alphonso (Hapus) Mango",
    text: "Ratnagiri's GI-tagged Alphonso mango is called the king of mangoes, exported across the world every summer from the orchards of Devgad, Rajapur and Sangameshwar.",
  },
  {
    icon: Flower2,
    title: "Cashew & Kokum",
    text: "Cashew processing and kokum cultivation are part of everyday Konkan life. Kokum sherbat and sol kadhi are famous coolers enjoyed far beyond the district.",
  },
  {
    icon: Waves,
    title: "Konkan Beaches",
    text: "From Ganpatipule and Bhatye to Velneshwar and Guhagar, the district has some of Maharashtra's cleanest and most scenic beaches along the Arabian Sea.",
  },
  {
    icon: Castle,
    title: "Sea Forts & Heritage",
    text: "Ratnadurg, Jaigad, Bankot and Sumargad stand guard over the coast, echoing the naval legacy of Shivaji Maharaj and the Maratha empire.",
  },
  {
    icon: UtensilsCrossed,
    title: "Konkan Cuisine",
    text: "Kombdi vade, sol kadhi, modak, amboli and fresh seafood make Ratnagiri's cuisine one of the most loved in Maharashtra.",
  },
  {
    icon: Sun,
    title: "Temples & Spirituality",
    text: "The Swayambhu Ganpati at Ganpatipule, the cave shrine of Marleshwar, Pawas and Kunkeshwar draw lakhs of devotees and travellers every year.",
  },
];

const places = [
  { icon: Sun, name: "Ganpatipule", text: "Swayambhu Ganpati temple set right on a pristine beach; one of India's most revered coastal shrines." },
  { icon: Castle, name: "Ratnadurg Fort", text: "Sea fort with a lighthouse and sweeping views of the Arabian Sea, home to the Bhagwati temple." },
  { icon: Anchor, name: "Jaigad Fort", text: "Dramatic sea fort at the Shastri river estuary, with a lighthouse and beautiful backwaters." },
  { icon: Mountain, name: "Marleshwar", text: "Cave temple of Lord Shiva reached through the hills, with a scenic waterfall popular in the monsoon." },
  { icon: Flower2, name: "Pawas", text: "Serene ashram of Swami Swaroopanand, a major spiritual centre of the Konkan." },
  { icon: Waves, name: "Bhatye Beach", text: "A long, quiet stretch of flat golden sand close to Ratnagiri city, loved by morning walkers." },
  { icon: Sun, name: "Kunkeshwar", text: "Ancient Shiva temple beside a pristine beach in Devgad taluka, famous for its peace and sunsets." },
  { icon: Landmark, name: "Thibaw Palace", text: "Heritage residence of Thibaw, the exiled last king of Burma, who lived in Ratnagiri." },
  { icon: Camera, name: "Velneshwar", text: "Calm coconut-grove beach with an old Shiva temple, perfect for a quiet weekend." },
  { icon: Waves, name: "Guhagar", text: "Known for its long virgin beach, coconut plantations and the ancient Vyadeshwar temple." },
  { icon: BookOpen, name: "Tilak Ali Museum", text: "The ancestral home of freedom fighter Lokmanya Tilak in Ratnagiri city, now a memorial museum." },
  { icon: Ship, name: "Anjarle", text: "The Kadyawarcha Ganpati temple stands on a hillock by the beach, with panoramic sea views." },
];

export default function About() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink-950">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(76,99,245,0.22),transparent_55%)]" />
        <div className="container-x relative py-16 lg:py-20">
          <span className="section-kicker border-white/20 bg-white/10 text-royal-100">About the portal</span>
          <h1 className="mt-3 max-w-3xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
            Building a responsive, accountable <span className="text-royal-300">{district.name}</span>: one resolved grievance at a time.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/75">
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
                workflow built around a single question: <em className="text-royal-700">“What is the status of my complaint?”</em>
              </p>
              <p>
                Each grievance is auto-routed to the concerned department and taluka officer, monitored
                against service-level timelines, and escalated to the District Collector when deadlines
                lapse. Closure requires citizen feedback: so “resolved” truly means resolved.
              </p>
              <p>
                The platform supports online filing, counter-assisted filing at taluka help desks and
                Common Service Centres, and private tracking with complaint ID and mobile OTP.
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
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-royal-50 text-royal-600">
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
      <section className="bg-linear-to-b from-card to-royal-50/60 py-16">
        <div className="container-x">
          <SectionHeading kicker="What we stand for" title="Principles guiding the redressal system" />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v) => (
              <div key={v.title} className="card p-7 transition-all hover:-translate-y-1 hover:shadow-lift">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-royal-500 to-royal-700 text-white">
                  <v.icon size={22} />
                </div>
                <h3 className="mt-4 text-lg font-bold text-ink-900">{v.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Know Ratnagiri */}
      <section className="container-x py-16">
        <div className="grid items-start gap-12 lg:grid-cols-[1.15fr_.85fr]">
          <div>
            <SectionHeading center={false} kicker="Know your district" title="Ratnagiri: the jewel of the Konkan" />
            <div className="mt-6 space-y-4 text-base leading-relaxed text-ink-600">
              <p>
                Ratnagiri is a coastal district in the Konkan division of Maharashtra, tucked between
                the green ridges of the Sahyadri hills and the blue waters of the Arabian Sea. Its nine
                talukas, from Guhagar in the north to Rajapur in the south, are threaded together by
                rivers, mango orchards and a 220-kilometre coastline of beaches, creeks and sea forts.
              </p>
              <p>
                The district is world famous for its <b className="text-ink-800">Alphonso (Hapus) mango</b>,
                as well as cashew, kokum and coconut. Agriculture, fishing, horticulture and trade
                sustain its rural economy, while its ports and jetties connect the Konkan coast.
              </p>
              <p>
                History stands tall in its sea forts. The last king of Burma, King Thibaw, spent his
                years of exile here, and freedom fighter Lokmanya Tilak's ancestral home still stands
                in Ratnagiri city. Spiritual landmarks like Ganpatipule, Marleshwar and Pawas welcome
                visitors all year round, making tourism a growing part of the district's identity.
              </p>
              <p>
                Rivers such as the Shastri, Vashishti, Savitri and Karli flow west from the Sahyadris
                to the sea, feeding the rice fields, orchards and villages that make the Konkan one of
                India's greenest regions.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {districtFacts.map((f) => (
              <div key={f.label} className="card p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-royal-500 to-royal-700 text-white">
                  <f.icon size={19} />
                </div>
                <p className="mt-3 text-xl font-bold tracking-tight text-ink-900">{f.value}</p>
                <p className="text-xs font-medium text-ink-500">{f.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Famous for */}
      <section className="bg-linear-to-b from-card to-royal-50/60 py-16">
        <div className="container-x">
          <SectionHeading kicker="Famous things" title="What makes Ratnagiri famous" />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {famousFor.map((f) => (
              <div key={f.title} className="card p-7 transition-all hover:-translate-y-1 hover:shadow-lift">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-flame-400 to-flame-500 text-white">
                  <f.icon size={22} />
                </div>
                <h3 className="mt-4 text-lg font-bold text-ink-900">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Places to visit */}
      <section className="container-x py-16">
        <SectionHeading kicker="Places to visit" title="Landmarks across the district" />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {places.map((p) => (
            <div key={p.name} className="card group p-6 transition-all hover:-translate-y-1 hover:shadow-lift">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-royal-50 text-royal-600 transition-transform group-hover:scale-110">
                  <p.icon size={20} />
                </div>
                <h3 className="font-bold text-ink-900">{p.name}</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink-500">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Geography */}
      <section className="container-x pb-16">
        <div className="card overflow-hidden">
          <div className="grid lg:grid-cols-2">
            <div className="bg-linear-to-br from-royal-700 to-royal-900 p-8 text-white sm:p-10">
              <h2 className="text-2xl font-bold">Nine talukas, one connected district</h2>
              <p className="mt-3 leading-relaxed text-royal-100/90">
                From the beaches of Guhagar and the hills of Mandangad to the mango orchards of
                Rajapur and the ports of Ratnagiri: every corner of the district is covered by the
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
            <img src="/images/hero-konkan-coast.jpg" alt="Ratnagiri coastline" className="h-full min-h-[300px] w-full object-cover sm:min-h-[340px]" />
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
