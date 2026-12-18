import React from "react";
import LegalLayout, { Clause } from "./LegalLayout";

export default function Terms() {
  return (
    <LegalLayout kicker="Prototype notice" title="Terms of Use" updated="18 December 2026">
      <Clause n="1" title="Independent demonstration">
        <p>This Nagpur District grievance portal is an independent software prototype. It is not an official Government of Maharashtra website, district service, divisional initiative, or live grievance channel. No government office, including the Office of the Divisional Commissioner, has been represented as its author, commissioner, or endorser.</p>
      </Clause>
      <Clause n="2" title="Sample workflows only">
        <p>Complaint IDs, sample accounts, department routing, status histories, charts, notifications and resolution timelines are demonstration data. An NGP-prefixed ID does not create or submit a government complaint. The illustrative 30-day timeline, escalation and 15-day reopening window are not official service standards or guarantees.</p>
      </Clause>
      <Clause n="3" title="Do not submit real information">
        <p>Use invented test data only. Do not enter real names, phone numbers, email addresses, addresses, complaint evidence, identity documents, health information, or other personal or sensitive details. In development mode, data may be stored in browser storage, a configured test database, or a local in-memory API.</p>
      </Clause>
      <Clause n="4" title="No actual message or SMS delivery">
        <p>The contact form only previews its input locally and does not send an email. OTP behavior is demonstrative: no SMS provider is configured; a locally running API may log test OTPs to its server console. Do not treat any on-screen confirmation as receipt by an official department.</p>
      </Clause>
      <Clause n="5" title="Not an emergency or statutory channel">
        <p>This prototype does not replace official grievance systems, statutory remedies, Right to Information requests, or emergency services. For emergencies in India, use the official emergency number 112. For public services, follow contact details and instructions published by the relevant government authority.</p>
      </Clause>
      <Clause n="6" title="External content and availability">
        <p>External links open third-party websites that apply their own terms. This prototype includes no third-party map or video embed and no third-party photographs or portraits. Its local artwork is illustrative, not documentary or official branding.</p>
      </Clause>
      <Clause n="7" title="No official advice or service commitment">
        <p>District facts are presented for orientation and link to official sources where available. Figures may be tied to a particular year and some administrative totals differ between official sources. Verify current facts, contacts and rules with the relevant authority before relying on them.</p>
      </Clause>
    </LegalLayout>
  );
}
