import React from "react";
import LegalLayout, { Clause } from "./LegalLayout";

export default function Privacy() {
  return (
    <LegalLayout kicker="Legal" title="Privacy Policy" updated="01 December 2026">
      <Clause n="1" title="Information we collect">
        <p>
          When you register a complaint we collect your name, mobile number, optionally email, the complaint
          description and its location (taluka, village, landmark). For office users we additionally collect
          official designation and department for audit purposes.
        </p>
      </Clause>
      <Clause n="2" title="How we use your information">
        <p>
          Your information is used solely for grievance redressal — routing the complaint to the concerned
          officer, sending status updates via SMS, and generating anonymised district statistics. We do not
          sell or share personal data with any commercial entity.
        </p>
      </Clause>
      <Clause n="3" title="Public display">
        <p>
          Complaint titles, categories, locations and status timelines appear on the public complaint
          register. Mobile numbers are always masked (e.g. 98••••4412) and email addresses are never displayed.
        </p>
      </Clause>
      <Clause n="4" title="Data retention">
        <p>
          Complaint records are retained as per Government of Maharashtra record-retention rules for public
          grievance systems, after which they are anonymised for statistical use.
        </p>
      </Clause>
      <Clause n="5" title="Security">
        <p>
          Access to personal data is restricted to authorised officers through role-based authentication.
          All portal traffic is encrypted in transit. However, no electronic system can be guaranteed 100%
          secure, and citizens are advised not to share sensitive documents unrelated to the complaint.
        </p>
      </Clause>
      <Clause n="6" title="Your choices">
        <p>
          You may request correction of your contact details, or withdrawal of a complaint, by writing to the
          grievance cell with your complaint ID. For questions about this policy contact{" "}
          <b>grievance.ratnagiri@maharashtra.gov.in</b>.
        </p>
      </Clause>
    </LegalLayout>
  );
}
