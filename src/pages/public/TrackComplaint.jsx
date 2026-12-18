import React, { useState } from "react";
import { Link } from "react-router";
import { SearchCheck, Smartphone, FileSearch, ArrowRight, AlertCircle, Inbox } from "lucide-react";
import { publicApi } from "../../services/publicApi";
import { StatusBadge, PriorityBadge, Timeline, Field, Input } from "../../components/ui";
import { AttachmentChips, PaperclipIcon } from "../../components/attachments";
import { usePreferences } from "../../context/PreferencesContext";

export default function TrackComplaint() {
  const { t } = usePreferences();
  const [id, setId] = useState("");
  const [mobile, setMobile] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [searched, setSearched] = useState(false);

  const search = async (e) => {
    e.preventDefault();
    setSearched(true);
    setError("");
    try {
      // POST /public-portal/get-complaint-by-id
      const res = await publicApi.getComplaintById(id.trim());
      const d = res?.data || {};
      const found = d.complaintDetails || null;
      if (!found || d.status === "NOT_FOUND") {
        setError("No sample record found with this ID. Check the NGP sample ID and try again.");
        setResult(null);
        return;
      }
      if (mobile.trim() && mobile.trim().toUpperCase() !== "SAMPLE") {
        setError("Sample records have no real phone number. Enter SAMPLE or leave this field blank; this is not identity verification.");
        setResult(null);
        return;
      }
      setResult(found);
    } catch (err) {
      setError(err?.message || "Could not reach the tracking service. Please try again.");
      setResult(null);
    }
  };

  return (
    <section className="relative overflow-hidden bg-linear-to-br from-royal-900 via-ink-950 to-ink-950 pb-16">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,116,32,0.14),transparent_60%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(76,99,245,0.22),transparent_60%)]" />

      <div className="container-x relative pt-12">
        <div className="mx-auto max-w-2xl text-center">
          <span className="section-kicker border-white/20 bg-white/10 text-royal-100">
            <FileSearch size={13} /> {t("track.kicker")}
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {t("track.h1")}
          </h1>
          <p className="mt-3 text-lg text-white/80">{t("track.sub")}</p>
        </div>

        {/* Search card */}
        <div className="mx-auto mt-9 max-w-2xl rounded-3xl bg-card p-5 shadow-lift sm:p-8">
          <form onSubmit={search} noValidate>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t("track.id")}>
                <div className="relative">
                  <FileSearch size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
                  <Input className="pl-10" placeholder="e.g. NGP-2026-0142" value={id}
                    onChange={(e) => setId(e.target.value)} />
                </div>
              </Field>
              <Field label={t("track.mobileOpt")} hint={t("track.mobileHint")}>
                <div className="relative">
                  <Smartphone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
                  <Input className="pl-10" placeholder="SAMPLE · or leave blank" value={mobile}
                    onChange={(e) => setMobile(e.target.value)} />
                </div>
              </Field>
            </div>

            {error && (
              <p className="mt-4 flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-600">
                <AlertCircle size={16} /> {error}
              </p>
            )}

            <button type="submit" className="btn-primary mt-6 w-full py-3">
              <SearchCheck size={17} /> {t("track.btn")}
            </button>
            <p className="mt-3 text-center text-xs text-ink-400">
              Try the sample ID <button type="button" className="font-semibold text-royal-600 hover:underline"
                onClick={() => { setId("NGP-2026-0142"); setMobile(""); }}>NGP-2026-0142</button>
            </p>
          </form>
        </div>

        {/* Result */}
        {result && (
          <div className="mx-auto mt-8 max-w-4xl rounded-3xl bg-card shadow-lift overflow-hidden animate-fadeUp">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink-100 bg-linear-to-r from-royal-50 to-sand-50 px-5 py-5 sm:px-8 sm:py-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-royal-600">{result.id}</p>
                <h2 className="mt-1 text-xl font-bold text-ink-900">{result.title}</h2>
                <p className="mt-1 text-sm text-ink-500">
                  {result.category} · {result.village}, {result.taluka} taluka
                </p>
              </div>
              <div className="flex items-center gap-2">
                <PriorityBadge priority={result.priority} />
                <StatusBadge status={result.status} />
              </div>
            </div>

            <div className="grid gap-8 px-5 py-6 sm:px-8 sm:py-8 lg:grid-cols-2">
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-ink-400">{t("track.timeline")}</h3>
                <div className="mt-5">
                  <Timeline items={result.timeline} />
                </div>
              </div>

              <div className="space-y-5">
                {result.attachments?.length > 0 && (
                  <div>
                    <h3 className="flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wider text-ink-400">
                      <PaperclipIcon size={13} /> {t("track.attachments")}
                    </h3>
                    <AttachmentChips items={result.attachments} />
                  </div>
                )}
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-ink-400">Details</h3>
                  <dl className="mt-4 divide-y divide-ink-100 rounded-2xl border border-ink-100">
                    {[
                      ["Applicant", result.applicant],
                      ["Department", result.department],
                      ["Registered on", result.createdAt],
                      [t("track.exampleDays"), `${result.slaDays} days`],
                      ["Days elapsed", `${result.daysElapsed} days`],
                    ].map(([k, v]) => (
                      <div key={k} className="flex items-center justify-between px-5 py-3">
                        <dt className="text-sm text-ink-500">{k}</dt>
                        <dd className="text-sm font-semibold text-ink-800">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-ink-400">Description</h3>
                  <p className="mt-3 rounded-2xl bg-sand-50 p-5 text-sm leading-relaxed text-ink-600">
                    {result.description}
                  </p>
                </div>

                <div className="rounded-2xl border border-royal-100 bg-royal-50/60 p-5">
                  <p className="text-sm font-semibold text-royal-800">Prototype tracking only</p>
                  <p className="mt-1 text-sm text-royal-700/80">
                    This sample cannot accept follow-up information or send SMS. For official services, use the Nagpur District Administration website.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {searched && !result && !error && (
          <div className="mx-auto mt-8 max-w-2xl rounded-3xl bg-card p-12 text-center shadow-lift">
            <Inbox size={40} className="mx-auto text-ink-300" />
            <p className="mt-4 text-ink-500">Enter a complaint ID to begin.</p>
          </div>
        )}

        <div className="mx-auto mt-10 max-w-2xl text-center">
          <p className="text-sm text-royal-100/80">
            Don’t have a complaint yet?{" "}
            <Link to="/raise-complaint" className="inline-flex items-center gap-1 font-semibold text-flame-300 hover:underline">
              Raise a new complaint <ArrowRight size={14} />
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
