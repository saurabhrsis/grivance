import React from "react";
import LegalLayout, { Clause } from "./LegalLayout";

export default function Terms() {
  return (
    <LegalLayout kicker="Legal" title="Terms & Conditions" updated="01 December 2026">
      <Clause n="1" title="Acceptance of terms">
        <p>
          By accessing or using the Ratnagiri Grievance Portal (“the Portal”), operated by the District
          Administration, Ratnagiri, you agree to be bound by these Terms & Conditions. If you do not agree,
          please do not use the Portal.
        </p>
      </Clause>
      <Clause n="2" title="Purpose of the Portal">
        <p>
          The Portal is a facility for citizens to register, track and obtain resolution of public
          grievances concerning district departments. It does not replace statutory remedies, RTI
          applications, or emergency services (for emergencies dial 112).
        </p>
      </Clause>
      <Clause n="3" title="User responsibilities">
        <p>
          You agree to provide accurate information while filing a complaint. Complaints containing
          abusive language, false claims, or matters sub judice may be rejected with recorded reasons.
          One complaint should cover one issue; duplicates may be linked or closed.
        </p>
      </Clause>
      <Clause n="4" title="Service timelines">
        <p>
          Every complaint is assigned a service-level timeline and is resolved within 30 days. Complaints where action stalls are automatically escalated.
          Timelines exclude days when site inspection depends on weather or third-party records. Time-barred
          complaints are escalated to the District Grievance Redressal Committee.
        </p>
      </Clause>
      <Clause n="5" title="Resolution & closure">
        <p>
          A complaint is marked resolved by the concerned department with action remarks. If no citizen
          response is received within 15 days, the complaint is auto-closed. Citizens may reopen a complaint
          within the same 15-day window if the resolution is unsatisfactory.
        </p>
      </Clause>
      <Clause n="6" title="Limitation of liability">
        <p>
          The District Administration endeavours to keep the Portal available and accurate but shall not be
          liable for interruptions, delays caused by circumstances beyond reasonable control, or actions
          taken by third-party departments based on complaint information.
        </p>
      </Clause>
      <Clause n="7" title="Governing law">
        <p>
          These terms are governed by the laws of India and the State of Maharashtra. Disputes fall within
          the exclusive jurisdiction of courts at Ratnagiri, Maharashtra.
        </p>
      </Clause>
    </LegalLayout>
  );
}
