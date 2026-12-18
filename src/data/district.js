// Nagpur District edition. Facts are sourced from the official district/division sites;
// image and source notes are kept in public/images/ATTRIBUTION.md.
export const district = {
  name: "Nagpur",
  state: "Maharashtra",
  region: "Vidarbha",
  division: "Nagpur Division",
  portalName: "Nagpur Grievance Workflow Prototype",
  portalNameMr: "स्वतंत्र प्रोटोटाइप · नागपूर",
  tagline: "Citizen grievance-redressal prototype",
  collectorate: "Office of the District Collector, Civil Lines, Nagpur – 440001",
  helpline: "155300",
  phone: "0712-2564973",
  email: "collector.nagpur@maharashtra.gov.in",
  website: "https://nagpur.gov.in/",
  divisionWebsite: "https://divcomnagpur.maharashtra.gov.in/en/",
  mapUrl: "https://nagpur.gov.in/map-of-district/",
  disasterHelpline: "0712-2562668",
  areaKm2: 9892,
  population2011: 4653171,
  literacy2011: "89.52%",
  subdivisions: 7,
  panchayatSamitis: 13,
  gramPanchayats: 776,
  isSample: true,
};

// The district administration lists 14 talukas. Display spellings are normalized
// to the district's English usage; city/village suggestions below are not exhaustive.
export const talukas = [
  "Nagpur Urban",
  "Nagpur Rural",
  "Hingna",
  "Kamptee",
  "Katol",
  "Narkhed",
  "Saoner",
  "Kalmeshwar",
  "Ramtek",
  "Parseoni",
  "Mouda",
  "Umred",
  "Bhiwapur",
  "Kuhi",
];

export const cities = [
  "Nagpur",
  "Kamptee",
  "Kanhan",
  "Hingna",
  "Butibori",
  "Koradi",
  "Khapri",
  "Wanadongri",
  "Wadi",
  "Mouda",
  "Parseoni",
  "Katol",
  "Narkhed",
  "Saoner",
  "Kalmeshwar",
  "Ramtek",
  "Khindsi",
  "Umred",
  "Bhiwapur",
  "Kuhi",
  "Khapa",
  "Mohpa",
];

// Optional locality suggestions only; citizens may enter any accurate address.
export const gramPanchayats = [
  "Butibori",
  "Koradi",
  "Khapri",
  "Wanadongri",
  "Wadi",
  "Pardi",
  "Beltarodi",
  "Sawangi",
  "Dhapewada",
  "Manori",
  "Kondhali",
  "Kelwad",
  "Khindsi",
];

// Verified district/division and national emergency contacts. These do not replace 112.
export const helplines = [
  { key: "citizen", number: "155300" },
  { key: "disaster", number: "0712-2562668" },
  { key: "emergency", number: "112" },
];

export const divisionDistricts = [
  "Nagpur",
  "Wardha",
  "Bhandara",
  "Gondia",
  "Chandrapur",
  "Gadchiroli",
];

export const divisionalCommissioner = {
  name: "Vijayalakshmi Prasanna Bidari, IAS",
  honorificName: "Smt. Vijayalakshmi Prasanna Bidari, IAS",
  designation: "Divisional Commissioner, Nagpur Division",
  batch: "2001 batch",
  cadre: "Maharashtra cadre",
  profileUrl: "https://divcomnagpur.maharashtra.gov.in/en/whos-who/",
  officeUrl: "https://divcomnagpur.maharashtra.gov.in/en/",
  phone: "0712-2532123",
  email: "divcom.nagpur@maharashtra.gov.in",
  note: "The official Nagpur Division website lists Smt. Bidari as Divisional Commissioner. This prototype is configured for Nagpur District, within the division; it does not imply her personal authorship, official commissioning, or government endorsement.",
};

export const districtCollector = {
  name: "Kumar Ashirwad, IAS",
  designation: "Collector & District Magistrate, Nagpur",
  office: "Civil Lines, Nagpur – 440001",
  phone: district.phone,
  email: district.email,
  profileUrl: "https://nagpur.gov.in/divisions/collector-office/",
};

export const adminTeam = [
  {
    name: districtCollector.name,
    designation: districtCollector.designation,
    note: "District-level leadership for Nagpur District; distinct from the Divisional Commissioner’s role across the six districts of Nagpur Division.",
    initials: "KA",
    profileUrl: districtCollector.profileUrl,
  },
  {
    name: "Nagpur District Collector Office",
    designation: "Civil Lines, Nagpur",
    note: "Official contact details and citizen-service information are published by the Nagpur district administration.",
    initials: "NG",
    profileUrl: "https://nagpur.gov.in/contact-us/",
  },
];

export const faqs = [
  {
    q: "Does this prototype submit an official grievance?",
    a: "No. The frontend keeps this workflow local and uses synthetic sample records. Do not enter real personal, sensitive, or complaint information.",
  },
  {
    q: "How can I explore the tracking flow?",
    a: "Use an NGP sample ID to view a fictional record and timeline in this prototype; it is not a government complaint.",
  },
  {
    q: "Is the illustrated timeline an official service guarantee?",
    a: "No. The 30-day and escalation examples are interface examples only, not notified service standards or guarantees.",
  },
  {
    q: "Does the mobile step send an OTP?",
    a: "No. OTP is simulated locally, no SMS provider is configured, and this is not identity verification.",
  },
  {
    q: "Are officers actually assigned to sample records?",
    a: "No. Department routing, status history, escalation and outcomes are synthetic UI examples; no real officer is assigned or notified.",
  },
  {
    q: "Is this an official government service?",
    a: "No. This is an independent Nagpur District workflow prototype, not operated, commissioned or endorsed by a government office.",
  },
];

export const howItWorks = [
  {
    step: "01",
    title: "Preview a sample entry",
    text: "Use fictional details to explore the local form; nothing is sent to a government office.",
  },
  {
    step: "02",
    title: "View sample routing",
    text: "The interface displays fictional category-to-department mapping; no officer receives an assignment.",
  },
  {
    step: "03",
    title: "Review sample progress",
    text: "Explore synthetic status updates, remarks and dates in a prototype timeline.",
  },
  {
    step: "04",
    title: "View a sample outcome",
    text: "See a fictional resolution and optional reopening step; this is not a government decision.",
  },
];

export const categories = [
  "Water Supply",
  "Roads & Potholes",
  "Street Lighting",
  "Sanitation & Drainage",
  "Health Services",
  "Education",
  "Electricity",
  "Public Transport",
  "Revenue / 7-12 Extract",
  "Agriculture Support",
  "Women & Child Welfare",
  "Other",
];

export const departmentForCategory = (category) => {
  const routes = {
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
  return routes[category] || routes.Other;
};

export const importantLinks = [
  { label: "Nagpur District Administration", url: "https://nagpur.gov.in/" },
  { label: "Divisional Commissioner, Nagpur", url: "https://divcomnagpur.maharashtra.gov.in/en/" },
  { label: "Government of Maharashtra", url: "https://maharashtra.gov.in" },
  { label: "Aaple Sarkar (RTS)", url: "https://aaplesarkar.mahaonline.gov.in" },
  { label: "Right to Information", url: "https://rtionline.maharashtra.gov.in" },
  { label: "MahaDBT: Scholarships & Benefits", url: "https://mahadbt.maharashtra.gov.in" },
  { label: "Zilla Parishad, Nagpur", url: "https://zpnagpur.maharashtra.gov.in" },
  { label: "Nagpur Municipal Corporation", url: "https://nmcnagpur.gov.in/" },
];

export const officialSources = [
  { label: "Nagpur district profile and administration", url: "https://nagpur.gov.in/about-district/" },
  { label: "Nagpur Collector Office", url: "https://nagpur.gov.in/divisions/collector-office/" },
  { label: "Divisional Commissioner Office, Nagpur", url: "https://divcomnagpur.maharashtra.gov.in/en/" },
  { label: "Nagpur district tourist places", url: "https://nagpur.gov.in/tourist-places/" },
  { label: "Nagpur district map page", url: district.mapUrl },
];
