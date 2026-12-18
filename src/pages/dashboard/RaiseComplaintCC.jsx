import React, { useState } from "react";
import { useNavigate } from "react-router";
import {
  Smartphone, ShieldCheck, FileText, CheckCircle2, MapPin, User, ArrowRight,
  ArrowLeft, Copy, SearchCheck, Headphones,
} from "lucide-react";
import { talukas, cities, categories, departmentForCategory } from "../../data/district";
import { Field, Input, Select, Textarea } from "../../components/ui";
import { AttachmentPicker, PaperclipIcon } from "../../components/attachments";
import { officeApi } from "../../services/officeApi";
import { withFallback, mockResponse } from "../../services/httpClient";
import { createSampleComplaint } from "../../data/store";
import { clsx } from "../../lib/cn";

export default function RaiseComplaintCC() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [mobile, setMobile] = useState("");
  const [mobileErr, setMobileErr] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpErr, setOtpErr] = useState("");
  const [form, setForm] = useState({
    name: "", category: "", taluka: "", village: "", landmark: "",
    title: "", description: "", priority: "Medium",
  });
  // optional evidence files: pdf / image / doc, max 2 of 5MB
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const [complaintId, setComplaintId] = useState("");
  const [copied, setCopied] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const err = {};
    if (!form.name.trim()) err.name = "Name is required";
    if (!form.category) err.category = "Select a category";
    if (!form.taluka) err.taluka = "Select a taluka";
    if (!form.village.trim()) err.village = "Village / city is required";
    if (!form.title.trim()) err.title = "Title is required";
    if (form.description.trim().length < 20) err.description = "Description (min 20 characters) is required";
    setErrors(err);
    if (Object.keys(err).length) return;

    // legacy backend payload shape: { personalDetail, mobileNumber, complaintData }
    const payload = {
      personalDetail: {
        applicantName: form.name,
        taluka: form.taluka,
        village: form.village,
        landmark: form.landmark,
      },
      mobileNumber: mobile,
      complaintData: {
        complaintTitle: form.title,
        complaintType: form.category,
        departmentName: departmentForCategory(form.category),
        subDepartmentName: "",
        areaType: ["Nagpur Urban", "Kamptee"].includes(form.taluka) || ["Nagpur", "Kamptee", "Wadi", "Butibori", "Koradi", "Wanadongri"].includes(form.village) ? "urban" : "rural",
        city: form.village,
        panchayatSamiti: form.taluka,
        gramPanchayat: form.village,
        complaintDescription: form.description,
        priority: form.priority,
      },
    };

    try {
      // POST /complaint-management/raise-complaint (customer care desk, multipart when files attached)
      const res = await withFallback(
        () => officeApi.complaint.raise(payload, files.map((f) => f.file)),
        () => {
          const id = createSampleComplaint({
            title: form.title,
            category: form.category,
            department: departmentForCategory(form.category),
            taluka: form.taluka,
            village: form.village,
            applicant: form.name,
            mobile,
            priority: form.priority,
            description: form.description,
            registeredBy: "Synthetic local entry via the sample customer-care flow",
          });
          return mockResponse({ complaintId: id, message: "Sample record created locally; not submitted" });
        }
      );
      setComplaintId(res?.data?.complaintId || `NGP-${new Date().getFullYear()}-SAMPLE`);
      setStep(2);
      window.scrollTo({ top: 0, behavior: "instant" });
    } catch (err) {
      setErrors({ description: err?.message || "Could not register the complaint. Please try again." });
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3.5">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-flame-400 to-flame-500 text-white shadow-soft">
          <Headphones size={22} />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-900">Create a Sample Record · Citizen Desk</h1>
          <p className="mt-0.5 text-sm text-ink-500">
            Independent prototype only. No SMS is sent, no government office is notified, and no real officer is assigned. Use invented test details.
          </p>
        </div>
      </div>

      {/* Stepper */}
      <div className="card p-6">
        <div className="flex items-center justify-between">
          {["Verify Citizen", "Complaint Details", "Confirmation"].map((label, i) => (
            <React.Fragment key={label}>
              <div className="flex flex-col items-center gap-1.5">
                <div
                  className={clsx(
                    "flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold",
                    i < step && "bg-emerald-500 text-white",
                    i === step && "bg-linear-to-br from-royal-500 to-royal-700 text-white shadow-soft",
                    i > step && "bg-ink-100 text-ink-400"
                  )}
                >
                  {i < step ? <CheckCircle2 size={17} /> : i + 1}
                </div>
                <span className={clsx("text-xs font-semibold", i <= step ? "text-ink-800" : "text-ink-400")}>{label}</span>
              </div>
              {i < 2 && <div className={clsx("mx-3 mb-5 h-[2px] flex-1 rounded", i < step ? "bg-emerald-400" : "bg-ink-100")} />}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Step content */}
      <div className="card p-8">
        {step === 0 && (
          <div className="animate-fadeUp">
            <h2 className="text-lg font-bold text-ink-900">Step 1: Mobile verification</h2>
            <p className="mt-1 text-sm text-ink-500">This local sample simulates a phone step only. No OTP or SMS is sent; use an invented test number.</p>

            <div className="mt-6">
              <Field label="Sample mobile number" error={mobileErr} hint="Use a fictional 10-digit number only">
                <div className="flex gap-3">
                  <div className="flex items-center rounded-xl border border-ink-200 bg-ink-50 px-4 text-sm font-semibold text-ink-600">+91</div>
                  <Input placeholder="fictional test number" maxLength={10} value={mobile} error={mobileErr} disabled={otpSent}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))} />
                  {!otpSent && (
                    <button className="btn-primary whitespace-nowrap" onClick={() => {
                      if (mobile.length !== 10) return setMobileErr("Enter a 10-digit fictional test number");
                      setMobileErr(""); setOtpSent(true);
                    }}>
                      Start sample step
                    </button>
                  )}
                </div>
              </Field>
            </div>

            {otpSent && (
              <div className="mt-5 rounded-2xl border border-royal-100 bg-royal-50/60 p-5 animate-fadeUp">
                <p className="flex items-center gap-2 text-sm font-semibold text-royal-800">
                  <ShieldCheck size={16} /> Sample OTP step active for +91 {mobile}; no message was sent
                </p>
                <div className="mt-4">
                  <Field label="Enter OTP" error={otpErr} hint="Any six digits continue this local sample; this is not identity verification">
                    <div className="flex gap-3">
                      <Input placeholder="• • • • • •" maxLength={6}
                        className="text-center text-lg font-bold tracking-[0.5em]"
                        value={otp} error={otpErr} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} />
                      <button className="btn-primary whitespace-nowrap" onClick={() => {
                        if (otp.length !== 6) return setOtpErr("Enter the 6-digit OTP");
                        setOtpErr(""); setStep(1);
                      }}>
                        Continue sample
                      </button>
                    </div>
                  </Field>
                </div>
              </div>
            )}
          </div>
        )}

        {step === 1 && (
          <form className="animate-fadeUp" onSubmit={submit} noValidate>
            <h2 className="text-lg font-bold text-ink-900">Step 2: Sample details</h2>
            <p className="mt-1 text-sm text-ink-500">
              Sample number (not verified): <b className="text-royal-700">+91 {mobile}</b>
            </p>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <Field label="Sample name" error={errors.name}>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
                  <Input className="pl-10" placeholder="Sample Citizen" value={form.name} error={errors.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
              </Field>
              <Field label="Category" error={errors.category}>
                <Select value={form.category} error={errors.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  <option value="">Select category…</option>
                  {categories.map((c) => <option key={c}>{c}</option>)}
                </Select>
              </Field>
              <Field label="Taluka" error={errors.taluka}>
                <div className="relative">
                  <MapPin size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
                  <Select className="pl-10" value={form.taluka} error={errors.taluka}
                    onChange={(e) => setForm({ ...form, taluka: e.target.value })}>
                    <option value="">Select taluka…</option>
                    {talukas.map((t) => <option key={t}>{t}</option>)}
                  </Select>
                </div>
              </Field>
              <Field label="Village / City" error={errors.village}>
                <Input list="cc-city-list" placeholder="e.g. Nagpur" value={form.village} error={errors.village}
                  onChange={(e) => setForm({ ...form, village: e.target.value })} />
                <datalist id="cc-city-list">
                  {cities.map((c) => <option key={c} value={c} />)}
                </datalist>
              </Field>
              <Field label="Priority">
                <Select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                  <option>Low</option><option>Medium</option><option>High</option>
                </Select>
              </Field>
              <Field label="Landmark (optional)">
                <Input placeholder="Near bus stop, ward no…" value={form.landmark}
                  onChange={(e) => setForm({ ...form, landmark: e.target.value })} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Complaint title" error={errors.title}>
                  <Input placeholder="Short summary" value={form.title} error={errors.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })} />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Description" error={errors.description}>
                  <Textarea placeholder="Enter invented sample text only…" value={form.description} error={errors.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <p className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-ink-700">
                  <PaperclipIcon size={14} className="text-royal-500" /> Attach files
                  <span className="text-xs font-medium text-ink-400">(optional · photo, PDF or DOC)</span>
                </p>
                <AttachmentPicker files={files} onChange={setFiles} />
              </div>
            </div>

            <div className="mt-7 flex items-center justify-between">
              <button type="button" className="btn-ghost" onClick={() => setStep(0)}>
                <ArrowLeft size={15} /> Back
              </button>
              <button type="submit" className="btn-accent px-8">
                Register complaint <ArrowRight size={15} />
              </button>
            </div>
          </form>
        )}

        {step === 2 && (
          <div className="py-4 text-center animate-fadeUp">
            <div className="mx-auto flex h-18 w-18 items-center justify-center rounded-full bg-emerald-100 p-4">
              <CheckCircle2 size={40} className="text-emerald-600" />
            </div>
            <h2 className="mt-5 text-xl font-bold text-ink-900">Sample record created · not submitted</h2>
            <p className="mt-2 text-sm text-ink-500">
              This record is synthetic and local to the prototype. No government office was notified and no real complaint was registered.
            </p>
            <div className="mx-auto mt-6 max-w-xs rounded-2xl border-2 border-dashed border-royal-300 bg-royal-50/70 px-6 py-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-royal-600">Complaint ID</p>
              <p className="mt-1.5 text-2xl font-bold tracking-wide text-royal-800">{complaintId}</p>
              <button className="btn-soft btn-sm mt-3" onClick={() => {
                navigator.clipboard?.writeText(complaintId);
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              }}>
                <Copy size={13} /> {copied ? "Copied!" : "Copy ID"}
              </button>
            </div>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <button className="btn-primary" onClick={() => navigate("/dashboard/complaints")}>
                <SearchCheck size={15} /> Go to complaint queue
              </button>
              <button className="btn-ghost" onClick={() => {
                setStep(0); setOtpSent(false); setOtp("");
                setForm({ name: "", category: "", taluka: "", village: "", landmark: "", title: "", description: "", priority: "Medium" });
              }}>
                File another complaint
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
