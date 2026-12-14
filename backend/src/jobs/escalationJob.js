import cron from "node-cron";
import Complaint from "../models/Complaint.js";
import Notification from "../models/Meta.js";

const SLA_DAYS = 7;

/**
 * Escalate complaints that breached the resolution SLA.
 * Replaces the legacy node-schedule "check-accelated-complaint" job.
 */
export async function runEscalationSweep() {
  const cutoff = new Date(Date.now() - SLA_DAYS * 24 * 60 * 60 * 1000);
  const stale = await Complaint.find({
    complaintStatus: { $in: ["New", "In Progress", "Re-opened"] },
    escalated: false,
    createdAt: { $lt: cutoff },
  }).limit(500);
  let escalated = 0;
  for (const complaint of stale) {
    complaint.escalated = true;
    complaint.escalatedAt = new Date();
    complaint.logs.push({
      label: "Escalated: SLA exceeded",
      date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
      note: `No resolution within ${SLA_DAYS} days, auto-escalated`,
      by: "System",
      action: "escalate",
    });
    await complaint.save();
    await Notification.create({
      title: "Complaint escalated",
      body: `${complaint.complaintId} exceeded ${SLA_DAYS} days without resolution`,
      type: "escalation",
      complaintId: complaint.complaintId,
    });
    escalated += 1;
  }
  if (escalated) console.info(`[escalation] ${escalated} complaint(s) escalated`);
  return escalated;
}

export function startEscalationJob() {
  // every day at 02:00 IST
  cron.schedule("0 2 * * *", () => {
    runEscalationSweep().catch((e) => console.error("[escalation]", e));
  });
  console.info("[jobs] escalation sweep scheduled (daily 02:00)");
}
