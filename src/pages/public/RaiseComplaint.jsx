import React, { useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  Smartphone, ShieldCheck, FileText, CheckCircle2, MapPin, User, Phone,
  ArrowRight, ArrowLeft, Copy, SearchCheck, Clock as ClockIcon,
} from "lucide-react";
import { district, talukas, cities, categories } from "../../data/district";
import { Field, Input, Select, Textarea } from "../../components/ui";
import { AttachmentPicker, PaperclipIcon } from "../../components/attachments";
import { publicApi } from "../../services/publicApi";
import { clsx } from "../../lib/cn";
import { usePreferences } from "../../context/PreferencesContext";

const stepsMeta = [
  { icon: Smartphone, labelKey: "raise.stepVerify", shortKey: "raise.stepVerifyS" },
  { icon: FileText, labelKey: "raise.stepDetails", shortKey: "raise.stepDetailsS" },
  { icon: CheckCircle2, labelKey: "raise.stepDone", shortKey: "raise.stepDoneS" },
];

function Stepper({ step }) {
  const { t } = usePreferences();
  const pct = (step / (stepsMeta.length - 1)) * 100;
  return (
    <div className="mx-auto mt-8 w-full max-w-2xl">
      {/* progress bar */}
      <div className="flex items-center justify-between text-xs font-semibold text-white/80">
        <span>
          {t("raise.stepOf")} {step + 1}/{stepsMeta.length}
        </span>
        <span className="text-royal-200">{t(stepsMeta[step].labelKey)}</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15">
        <div
          className="h-full rounded-full bg-linear-to-r from-flame-400 to-flame-500 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* step chips */}
      <div className="mt-5 flex items-start justify-between rounded-2xl border border-white/10 bg-white/[0.06] px-3 py-3 sm:px-5">
        {stepsMeta.map((s, i) => (
          <React.Fragment key={s.labelKey}>
            <div className="flex flex-col items-center gap-1.5 sm:gap-2">
              <div
                className={clsx(
                  "flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition-all sm:h-11 sm:w-11",
                  i < step && "bg-emerald-500 text-white",
                  i === step && "bg-linear-to-br from-flame-400 to-flame-500 text-white shadow-lift scale-110",
                  i > step && "bg-white/10 text-royal-200"
                )}
              >
                {i < step ? <CheckCircle2 size={18} /> : <s.icon size={17} />}
              </div>
              <span
                className={clsx(
                  "text-[10px] font-semibold sm:text-xs",
                  i <= step ? "text-white" : "text-royal-200/70"
                )}
              >
                <span className="hidden sm:inline">{t(s.labelKey)}</span>
                <span className="sm:hidden">{t(s.shortKey)}</span>
              </span>
            </div>
            {i < stepsMeta.length - 1 && (
              <div
                className={clsx(
                  "mx-1.5 mt-4 h-[3px] flex-1 rounded-full sm:mx-2 sm:mt-5",
                  i < step ? "bg-emerald-400" : "bg-white/15"
                )}
              />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

export default function RaiseComplaint() {
  const { t } = usePreferences();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);

  // step 0: mobile + OTP
  const [mobile, setMobile] = useState("");
  const [mobileErr, setMobileErr] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpErr, setOtpErr] = useState("");

  // step 1: details
  const [form, setForm] = useState({
    name: "", email: "", category: "", taluka: "", village: "",
    landmark: "", title: "", description: "", priority: "Medium",
  });
  const [errors, setErrors] = useState({});
  // optional evidence files: pdf / image / doc, max 2 of 5MB
  const [files, setFiles] = useState([]);

  // step 2: confirmation
  const [complaintId, setComplaintId] = useState("");
  const [copied, setCopied] = useState(false);

  // terms & privacy consent (footer checkbox)
  const [agreed, setAgreed] = useState(false);

  const sendOtp = async () => {
    const digits = mobile.replace(/\D/g, "");
    if (digits.length !== 10) {
      setMobileErr("Enter a valid 10-digit mobile number");
      return;
    }
    setMobileErr("");
    try {
      await publicApi.sendOTP(digits); // POST /public-portal/mobile-verification
      setOtpSent(true);
    } catch (err) {
      setMobileErr(err?.message || "Could not send OTP. Please try again.");
    }
  };

  const verifyOtp = async () => {
    if (otp.replace(/\D/g, "").length !== 6) {
      setOtpErr("Enter the 6-digit OTP");
      return;
    }
    setOtpErr("");
    try {
      await publicApi.verifyOTP(mobile, otp); // POST /public-portal/otp-verify
      setStep(1);
    } catch (err) {
      setOtpErr(err?.message || "OTP verification failed. Please try again.");
    }
  };

  const submitComplaint = async (e) => {
    e.preventDefault();
    const err = {};
    if (!form.name.trim()) err.name = "Name is required";
    if (!form.category) err.category = "Select a category";
    if (!form.taluka) err.taluka = "Select a taluka";
    if (!form.village.trim()) err.village = "Village / city is required";
    if (!form.title.trim()) err.title = "Give your complaint a short title";
    if (form.description.trim().length < 20) err.description = "Please describe the issue (min 20 characters)";
    if (!agreed) err.consent = t("raise.consentErr");
    setErrors(err);
    if (Object.keys(err).length) return;

    // legacy backend payload shape: { personalDetail, mobileNumber, complaintData }
    const payload = {
      personalDetail: {
        applicantName: form.name,
        email: form.email,
        taluka: form.taluka,
        village: form.village,
        landmark: form.landmark,
      },
      mobileNumber: mobile,
      complaintData: {
        complaintTitle: form.title,
        complaintType: form.category,
        departmentName: mapCategoryToDept(form.category),
        subDepartmentName: "",
        areaType: "rural",
        city: form.village,
        panchayatSamiti: form.taluka,
        gramPanchayat: form.village,
        complaintDescription: form.description,
        priority: form.priority,
      },
    };

    try {
      // POST /public-portal/raise-complaint (multipart when files are attached)
      let res;
      if (files.length) {
        const fd = new FormData();
        fd.append("personalDetail", JSON.stringify(payload.personalDetail));
        fd.append("complaintData", JSON.stringify(payload.complaintData));
        fd.append("mobileNumber", payload.mobileNumber);
        files.forEach((f) => fd.append("files", f.file));
        res = await publicApi.raiseComplaint(true, fd);
      } else {
        res = await publicApi.raiseComplaint(false, payload);
      }
      setComplaintId(res?.data?.complaintId || "RNG-2026-XXXX");
      setStep(2);
      window.scrollTo({ top: 0, behavior: "instant" });
    } catch (err) {
      setErrors({ description: err?.message || "Could not register the complaint. Please try again." });
    }
  };

  return (
    <section className="relative overflow-hidden bg-linear-to-br from-royal-900 via-ink-950 to-ink-950 pb-16">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(76,99,245,0.25),transparent_60%)]" />

      <div className="container-x relative pt-10 sm:pt-12">
        <div className="mx-auto max-w-3xl text-center">
          <span className="section-kicker border-white/20 bg-white/10 text-royal-100">{t("raise.kicker")}</span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
            {t("raise.h1")}
          </h1>
          <p className="mt-3 text-base text-white/80 sm:text-lg">{t("raise.sub")}</p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-royal-100/85">
            <span className="flex items-center gap-1.5"><ShieldCheck size={14} className="text-emerald-300" /> {t("hero.free")}</span>
            <span className="flex items-center gap-1.5"><ClockIcon size={14} className="text-emerald-300" /> {t("hero.sla")}</span>
            <span className="flex items-center gap-1.5"><Phone size={14} className="text-emerald-300" /> {t("raise.sms")}</span>
          </div>
        </div>

        <Stepper step={step} />

        {/* Card */}
        <div className="mx-auto mt-8 max-w-3xl rounded-2xl bg-card p-5 shadow-lift sm:rounded-3xl sm:p-8 lg:p-10">
          {/* ---- STEP 0: mobile verification ---- */}
          {step === 0 && (
            <div className="animate-fadeUp">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-royal-50 text-royal-600">
                  <Smartphone size={21} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-ink-900 sm:text-xl">{t("raise.verifyT")}</h2>
                  <p className="text-sm text-ink-500">{t("raise.verifyD")}</p>
                </div>
              </div>

              <div className="mt-8">
                <Field label={<>{t("raise.mobile")} <span className="text-rose-500">*</span></>} error={mobileErr} hint={t("raise.mobileHint")}>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="flex items-center gap-2">
                      <div className="flex h-[46px] shrink-0 items-center rounded-xl border border-ink-200 bg-ink-50 px-3.5 text-sm font-semibold text-ink-600">
                        🇮🇳 +91
                      </div>
                      <Input
                        placeholder="98765 43210"
                        maxLength={10}
                        value={mobile}
                        error={mobileErr}
                        onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
                        disabled={otpSent}
                      />
                    </div>
                    {!otpSent && (
                      <button type="button" onClick={sendOtp} className="btn-primary shrink-0 whitespace-nowrap sm:px-6">
                        {t("raise.sendOtp")}
                      </button>
                    )}
                  </div>
                </Field>
              </div>

              {otpSent && (
                <div className="mt-6 rounded-2xl border border-royal-100 bg-royal-50/60 p-4 animate-fadeUp sm:p-5">
                  <p className="flex items-center gap-2 text-sm font-semibold text-royal-800">
                    <ShieldCheck size={16} /> {t("raise.otpSent")} +91 {mobile}
                  </p>
                  <div className="mt-4">
                    <Field label={<>{t("raise.otp")} <span className="text-rose-500">*</span></>} error={otpErr} hint={t("raise.otpHint")}>
                      <div className="flex flex-col gap-3 sm:flex-row">
                        <Input
                          placeholder="• • • • • •"
                          maxLength={6}
                          className="text-center text-lg font-bold tracking-[0.5em]"
                          value={otp}
                          error={otpErr}
                          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                        />
                        <button type="button" onClick={verifyOtp} className="btn-primary shrink-0 whitespace-nowrap sm:px-6">
                          {t("raise.verifyBtn")}
                        </button>
                      </div>
                    </Field>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                    <button type="button" onClick={sendOtp} className="font-semibold text-royal-600 hover:underline">
                      {t("raise.resend")}
                    </button>
                    <span className="text-ink-300">·</span>
                    <button
                      type="button"
                      onClick={() => { setOtpSent(false); setOtp(""); setOtpErr(""); }}
                      className="font-semibold text-royal-600 hover:underline"
                    >
                      {t("raise.changeNum")}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ---- STEP 1: complaint details ---- */}
          {step === 1 && (
            <form className="animate-fadeUp" onSubmit={submitComplaint} noValidate>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-royal-50 text-royal-600">
                  <FileText size={21} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-ink-900 sm:text-xl">{t("raise.stepDetails")}</h2>
                  <p className="text-sm text-ink-500">
                    {t("raise.mobile")}: <b className="text-royal-700">✓ +91 {mobile}</b>
                  </p>
                </div>
              </div>

              {/* group: about you */}
              <div className="mt-8">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-400">
                  <User size={14} /> {t("raise.aboutYou")}
                </p>
                <div className="mt-4 grid gap-5 sm:grid-cols-2">
                  <Field label={<>{t("raise.fullName")} <span className="text-rose-500">*</span></>} error={errors.name}>
                    <div className="relative">
                      <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
                      <Input className="pl-10" placeholder="Applicant name" value={form.name} error={errors.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })} />
                    </div>
                  </Field>
                  <Field label={t("raise.emailOpt")}>
                    <Input type="email" placeholder="you@example.com" value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })} />
                  </Field>
                </div>
              </div>

              {/* group: complaint */}
              <div className="mt-8 border-t border-ink-100 pt-7">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-400">
                  <FileText size={14} /> {t("raise.complaintSec")}
                </p>
                <div className="mt-4 grid gap-5 sm:grid-cols-2">
                  <Field label={<>{t("raise.category")} <span className="text-rose-500">*</span></>} error={errors.category}>
                    <Select value={form.category} error={errors.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}>
                      <option value="">Select category…</option>
                      {categories.map((c) => <option key={c}>{c}</option>)}
                    </Select>
                  </Field>

                  <div>
                    <p className="mb-1.5 text-sm font-semibold text-ink-700">{t("raise.priority")}</p>
                    <div className="flex gap-2">
                      {["Low", "Medium", "High"].map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setForm({ ...form, priority: p })}
                          className={clsx(
                            "flex-1 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all",
                            form.priority === p
                              ? p === "High"
                                ? "border-rose-300 bg-rose-50 text-rose-700"
                                : p === "Medium"
                                  ? "border-amber-300 bg-amber-50 text-amber-700"
                                  : "border-emerald-300 bg-emerald-50 text-emerald-700"
                              : "border-ink-200 bg-card text-ink-500 hover:border-royal-300 hover:text-royal-700"
                          )}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>

                  <Field label={<>{t("raise.taluka")} <span className="text-rose-500">*</span></>} error={errors.taluka}>
                    <div className="relative">
                      <MapPin size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
                      <Select className="pl-10" value={form.taluka} error={errors.taluka}
                        onChange={(e) => setForm({ ...form, taluka: e.target.value })}>
                        <option value="">Select taluka…</option>
                        {talukas.map((t) => <option key={t}>{t}</option>)}
                      </Select>
                    </div>
                  </Field>
                  <Field label={<>{t("raise.village")} <span className="text-rose-500">*</span></>} error={errors.village}>
                    <Input list="city-list" placeholder="e.g. Malgund" value={form.village} error={errors.village}
                      onChange={(e) => setForm({ ...form, village: e.target.value })} />
                    <datalist id="city-list">
                      {cities.map((c) => <option key={c} value={c} />)}
                    </datalist>
                  </Field>

                  <div className="sm:col-span-2">
                    <Field label={t("raise.landmark")}>
                      <Input placeholder="Near bus stop, ward no., survey no…" value={form.landmark}
                        onChange={(e) => setForm({ ...form, landmark: e.target.value })} />
                    </Field>
                  </div>

                  <div className="sm:col-span-2">
                    <Field label={<>{t("raise.title")} <span className="text-rose-500">*</span></>} error={errors.title}>
                      <Input placeholder="Short summary: e.g. Pipeline leakage near bus stop" value={form.title} error={errors.title}
                        onChange={(e) => setForm({ ...form, title: e.target.value })} />
                    </Field>
                  </div>

                  <div className="sm:col-span-2">
                    <Field label={<>{t("raise.description")} <span className="text-rose-500">*</span></>} error={errors.description}
                      hint={t("raise.descHint")}>
                      <Textarea placeholder="Write at least 20 characters…" value={form.description} error={errors.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })} />
                    </Field>
                  </div>

                  <div className="sm:col-span-2">
                    <p className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-ink-700">
                      <PaperclipIcon size={14} className="text-royal-500" /> {t("file.attach")}
                      <span className="text-xs font-medium text-ink-400">{t("file.optional")}</span>
                    </p>
                    <AttachmentPicker
                      files={files}
                      onChange={setFiles}
                      labels={{
                        attach: t("file.attach"),
                        hint: t("file.hint"),
                        errType: t("file.errType"),
                        errCount: t("file.errCount"),
                        errSize: t("file.errSize"),
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                <button type="button" className="btn-ghost" onClick={() => setStep(0)}>
                  <ArrowLeft size={16} /> {t("raise.back")}
                </button>
                <button type="submit" className="btn-accent px-7 py-3">
                  {t("raise.submit")} <ArrowRight size={16} />
                </button>
              </div>
            </form>
          )}

          {/* ---- STEP 2: confirmation ---- */}
          {step === 2 && (
            <div className="py-4 text-center animate-fadeUp">
              <div className="mx-auto flex h-18 w-18 items-center justify-center rounded-full bg-emerald-100 p-4">
                <CheckCircle2 size={44} className="text-emerald-600" />
              </div>
              <h2 className="mt-6 text-2xl font-bold text-ink-900">{t("raise.successT")}</h2>
              <p className="mx-auto mt-2 max-w-md text-ink-500">
                {t("raise.successD")}
              </p>

              <div className="mx-auto mt-7 max-w-sm rounded-2xl border-2 border-dashed border-royal-300 bg-royal-50/70 px-5 py-5 sm:px-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-royal-600">{t("raise.yourId")}</p>
                <p className="mt-1.5 break-all text-2xl font-bold tracking-wide text-royal-800">{complaintId}</p>
                <button
                  className="btn-soft btn-sm mt-3"
                  onClick={() => {
                    navigator.clipboard?.writeText(complaintId);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1800);
                  }}
                >
                  <Copy size={13} /> {copied ? t("raise.copied") : t("raise.copyId")}
                </button>
              </div>

              <div className="mx-auto mt-8 grid max-w-lg gap-3 text-left sm:grid-cols-2">
                <div className="rounded-xl border border-ink-100 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">{t("raise.nextT")}</p>
                  <p className="mt-1.5 text-sm text-ink-600">
                    {t("raise.nextD")} <b>{mapCategoryToDept(form.category)}</b>.
                  </p>
                </div>
                <div className="rounded-xl border border-ink-100 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">{t("raise.timelineT")}</p>
                  <p className="mt-1.5 text-sm text-ink-600">
                    <b>{form.priority === "High" ? 7 : 30} {t("raise.days")}</b> {t("raise.timelineD")}
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <button className="btn-primary" onClick={() => navigate("/track-complaint")}>
                  <SearchCheck size={16} /> {t("raise.trackBtn")}
                </button>
                <button
                  className="btn-ghost"
                  onClick={() => {
                    setStep(0);
                    setOtpSent(false);
                    setOtp("");
                    setForm({ name: "", email: "", category: "", taluka: "", village: "", landmark: "", title: "", description: "", priority: "Medium" });
                    setFiles([]);
                  }}
                >
                  {t("raise.another")}
                </button>
                <button className="btn-ghost" onClick={() => navigate("/")}>{t("raise.home")}</button>
              </div>
            </div>
          )}

          {/* card footer: terms, privacy and data-use permissions */}
          {step < 2 && (
            <div className="mt-8 border-t border-ink-100 pt-5">
              <div className="flex items-start gap-2.5 text-xs leading-relaxed text-ink-500">
                <ShieldCheck size={18} className="mt-0.5 shrink-0 text-emerald-500" />
                <p>
                  {t("raise.dataNote")}{" "}
                  <Link to="/terms" className="font-semibold text-royal-600 hover:underline">
                    {t("raise.privacyLink")}
                  </Link>
                  {" · "}
                  <Link to="/privacy" className="font-semibold text-royal-600 hover:underline">
                    {t("footer.privacy")}
                  </Link>
                </p>
              </div>

              {step === 1 && (
                <>
                  <label className="mt-4 flex cursor-pointer items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={agreed}
                      onChange={(e) => setAgreed(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-ink-300 text-royal-600 focus:ring-royal-400"
                    />
                    <span className="text-sm text-ink-600">
                      {t("raise.consent")}{" "}
                      <Link to="/terms" className="font-semibold text-royal-600 hover:underline">
                        {t("raise.privacyLink")}
                      </Link>
                      {" · "}
                      <Link to="/privacy" className="font-semibold text-royal-600 hover:underline">
                        {t("footer.privacy")}
                      </Link>
                    </span>
                  </label>
                  {errors.consent && <p className="field-error ml-6">{errors.consent}</p>}
                </>
              )}
            </div>
          )}
        </div>

        {/* helpline strip */}
        <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-royal-100/80">
          {t("raise.offline")}{" "}
          <a href={`tel:${district.helpline}`} className="font-semibold text-flame-300 hover:underline">{district.helpline}</a>{" "}
          {t("raise.offlineEnd")}
        </p>
      </div>
    </section>
  );
}

function mapCategoryToDept(category) {
  const map = {
    "Water Supply": "Water Supply & Sanitation",
    "Roads & Potholes": "Public Works (PWD)",
    "Street Lighting": "Electricity (MSEDCL)",
    "Sanitation & Drainage": "Rural Development",
    "Health Services": "Public Health",
    Education: "School Education",
    Electricity: "Electricity (MSEDCL)",
    "Public Transport": "Transport (MSRTC)",
    "Revenue / 7-12 Extract": "Revenue & Disaster Management",
    "Agriculture Support": "Agriculture",
    "Women & Child Welfare": "Women & Child Development",
    Other: "Revenue & Disaster Management",
  };
  return map[category] || "Revenue & Disaster Management";
}
