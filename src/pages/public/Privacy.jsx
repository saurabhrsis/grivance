import React from "react";
import LegalLayout, { Clause } from "./LegalLayout";

export default function Privacy() {
  return (
    <LegalLayout kicker="Prototype notice" title="Privacy Notice" updated="18 December 2026">
      <Clause n="1" title="Do not enter real personal data">
        <p>This Nagpur District grievance portal is an independent workflow prototype, not an official government service. Use invented test details only. Do not submit real names, mobile numbers, email addresses, locations, complaint evidence, identity documents, health information, or other personal or sensitive information.</p>
      </Clause>
      <Clause n="2" title="What the prototype may process">
        <p>When you explore the forms, the interface may temporarily process the values you type. Depending on the configuration, sample entries may be saved in your browser’s local storage, a development database, or a local in-memory API. Attachments may be forwarded to a configured development API. This prototype has not been approved for production personal-data processing.</p>
      </Clause>
      <Clause n="3" title="OTP and contact form">
        <p>No SMS delivery provider is configured. A development API may generate and log a test OTP in its server console; mock mode may accept a test code. The contact form only displays a local preview and does not transmit an email or message. Do not interpret this behavior as secure identity verification or official communication.</p>
      </Clause>
      <Clause n="4" title="Sample data and privacy controls">
        <p>Bundled complaint records, dashboard statistics, notifications and sample accounts are synthetic. They are not live government data and must not be combined with real personal information. Complaint tracking and access controls in this prototype have not been assessed as a production privacy or security system.</p>
      </Clause>
      <Clause n="5" title="Third-party links and media">
        <p>Links to official-government pages open those respective sites, which apply their own privacy terms. The homepage bundles two locally served, attributed Wikimedia Commons photographs; see the asset notes. No map or video is embedded, and the official Divisional Commissioner portrait is not reproduced. The local vector illustrations and custom logo are also described in the asset attribution notes.</p>
      </Clause>
      <Clause n="6" title="Retention and deletion">
        <p>This repository does not define an approved government retention schedule. Local sample data can remain in browser storage or a developer-configured database until cleared. The app discards legacy district-specific session and sample records rather than carrying them into this Nagpur prototype.</p>
      </Clause>
      <Clause n="7" title="Official privacy enquiries">
        <p>This prototype is not operated by Nagpur District Administration or the Nagpur Divisional Commissioner’s Office and cannot process official privacy requests. For official government services or privacy matters, contact the relevant authority through its published website.</p>
      </Clause>
    </LegalLayout>
  );
}
