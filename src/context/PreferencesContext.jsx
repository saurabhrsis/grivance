import React, { createContext, useContext, useEffect, useState } from "react";

/**
 * Preferences: dark/light theme, font-size multiplier, and language (EN/HI/MR)
 * persisted to localStorage, applied to <html> (theme class + root font-size).
 */

const LANG_KEY = "rng-lang";
const THEME_KEY = "rng-theme";
const FONT_KEY = "rng-font-scale";

export const languages = [
  { id: "en", label: "English", short: "EN" },
  { id: "hi", label: "हिंदी", short: "हि" },
  { id: "mr", label: "मराठी", short: "मरा" },
];

const FONT_SIZES = { sm: "14px", md: "16px", lg: "18px" };

/* ----------------------------- dictionaries ----------------------------- */
const dict = {
  en: {
    "top.gov": "Government of Maharashtra",
    "top.division": "Konkan Division",
    "top.helpline": "Helpline",
    "top.officeLogin": "Office Login",
    "nav.home": "Home",
    "nav.about": "About",
    "nav.departments": "Departments",
    "nav.complaints": "Complaints",
    "nav.faqs": "FAQs",
    "nav.contact": "Contact",
    "cta.raise": "Raise a Complaint",
    "cta.track": "Track Complaint",
    "cta.trackStatus": "Track Status",
    "footer.quick": "Quick Links",
    "footer.links": "Important Links",
    "footer.touch": "Get in Touch",
    "footer.tollfree": "(Toll free)",
    "footer.rights": "District Administration",
    "footer.terms": "Terms & Conditions",
    "footer.privacy": "Privacy Policy",
    "footer.help": "Help",
    "footer.about":
      "An initiative of the Ratnagiri District Administration to make grievance redressal simple, transparent and time-bound for every citizen of the Konkan coast.",
    "hero.tag": "Ratnagiri District · Maharashtra",
    "hero.h1a": "Your voice, heard.",
    "hero.h1b": "Grievances resolved",
    "hero.h1c": "transparently, on time.",
    "hero.sub":
      "The official Public Grievance Redressal System for the citizens of Ratnagiri. Raise an issue, track it live on a timeline, and see district-wide resolution statistics, all in one place.",
    "hero.free": "Free & secure",
    "hero.sla": "7–21 day resolution SLA",
    "hero.served": "citizens served",
    "qa.raise.t": "Raise a Complaint",
    "qa.raise.d": "Register a new grievance with mobile OTP verification.",
    "qa.track.t": "Track Complaint",
    "qa.track.d": "See live status and timeline of your complaint.",
    "qa.dept.t": "Departments",
    "qa.dept.d": "Browse the departments handling public grievances.",
    "qa.help.t": "Help & Contact",
    "qa.help.d": "Toll-free helpline and taluka office contacts.",
    "qa.open": "Open",
    "stats.kicker": "District at a glance",
    "stats.title": "Grievance statistics, updated live",
    "stats.sub": "Real-time counters of every complaint registered across the nine talukas of Ratnagiri district.",
    "stats.total": "Total Registered",
    "stats.progress": "In Progress",
    "stats.resolved": "Resolved",
    "stats.closed": "Closed",
    "stats.rate": "Overall Resolution Rate",
    "stats.view": "Track your complaint",
    "how.kicker": "How it works",
    "how.title": "Four simple steps to resolution",
    "how.sub": "Every complaint follows a transparent, time-bound workflow, from registration to citizen-verified closure.",
    "how.s1.t": "Register Grievance",
    "how.s1.d": "Verify your mobile number and describe your issue with location and category.",
    "how.s2.t": "Auto Routing",
    "how.s2.d": "The complaint is routed to the concerned department and taluka officer instantly.",
    "how.s3.t": "Track Progress",
    "how.s3.d": "Follow every update on a live timeline: action taken remarks, officer names and dates.",
    "how.s4.t": "Get Resolution",
    "how.s4.d": "Receive the resolution with closure remarks. Reopen within 15 days if unsatisfied.",
    "cta.title": "Have an issue in your neighbourhood?",
    "cta.sub": "It takes less than three minutes to register. Your complaint reaches the right officer and you can track every step.",
    "cta.call": "Call",
    "lang.label": "Language",
    "theme.light": "Light theme",
    "theme.dark": "Dark theme",
    "font.label": "Font size",
  },
  hi: {
    "top.gov": "महाराष्ट्र शासन",
    "top.division": "कोंकण विभाग",
    "top.helpline": "हेल्पलाइन",
    "top.officeLogin": "कार्यालय लॉगिन",
    "nav.home": "मुख्यपृष्ठ",
    "nav.about": "हमारे बारे में",
    "nav.departments": "विभाग",
    "nav.complaints": "शिकायतें",
    "nav.faqs": "सामान्य प्रश्न",
    "nav.contact": "संपर्क",
    "cta.raise": "शिकायत दर्ज करें",
    "cta.track": "शिकायत ट्रैक करें",
    "cta.trackStatus": "स्थिति देखें",
    "footer.quick": "त्वरित लिंक",
    "footer.links": "महत्वपूर्ण लिंक",
    "footer.touch": "संपर्क करें",
    "footer.tollfree": "(टोल फ्री)",
    "footer.rights": "जिला प्रशासन",
    "footer.terms": "नियम व शर्तें",
    "footer.privacy": "गोपनीयता नीति",
    "footer.help": "सहायता",
    "footer.about":
      "कोंकण तट के हर नागरिक के लिए शिकायत निवारण को सरल, पारदर्शी और समयबद्ध बनाने की रत्नागिरी जिला प्रशासन की पहल।",
    "hero.tag": "रत्नागिरी जिला · महाराष्ट्र",
    "hero.h1a": "आपकी आवाज़, सुनी गई।",
    "hero.h1b": "शिकायतों का समाधान",
    "hero.h1c": "पारदर्शी, समय पर।",
    "hero.sub":
      "रत्नागिरी के नागरिकों के लिए आधिकारिक लोक शिकायत निवारण प्रणाली। शिकायत दर्ज करें, लाइव टाइमलाइन पर ट्रैक करें और जिले भर के आंकड़े देखें।",
    "hero.free": "निःशुल्क और सुरक्षित",
    "hero.sla": "7 से 21 दिन में समाधान",
    "hero.served": "नागरिक लाभान्वित",
    "qa.raise.t": "शिकायत दर्ज करें",
    "qa.raise.d": "मोबाइल OTP सत्यापन के साथ नई शिकायत दर्ज करें।",
    "qa.track.t": "शिकायत ट्रैक करें",
    "qa.track.d": "अपनी शिकायत की लाइव स्थिति और टाइमलाइन देखें।",
    "qa.dept.t": "विभाग",
    "qa.dept.d": "जन शिकायतें संभालने वाले विभाग देखें।",
    "qa.help.t": "सहायता व संपर्क",
    "qa.help.d": "टोल फ्री हेल्पलाइन और तालुका कार्यालय संपर्क।",
    "qa.open": "खोलें",
    "stats.kicker": "जिले की एक झलक",
    "stats.title": "लाइव शिकायत आंकड़े",
    "stats.sub": "रत्नागिरी जिले के नौ तालुकों में दर्ज हर शिकायत के वास्तविक समय के आंकड़े।",
    "stats.total": "कुल पंजीकृत",
    "stats.progress": "प्रगति में",
    "stats.resolved": "समाधान हुए",
    "stats.closed": "बंद हुए",
    "stats.rate": "कुल समाधान दर",
    "stats.view": "अपनी शिकायत ट्रैक करें",
    "how.kicker": "कैसे काम करता है",
    "how.title": "समाधान तक चार आसान चरण",
    "how.sub": "हर शिकायत पंजीकरण से नागरिक-सत्यापित समाधान तक पारदर्शी, समयबद्ध प्रक्रिया से गुजरती है।",
    "how.s1.t": "शिकायत दर्ज करें",
    "how.s1.d": "मोबाइल नंबर सत्यापित करें और स्थान व श्रेणी के साथ समस्या बताएं।",
    "how.s2.t": "स्वतः रूटिंग",
    "how.s2.d": "शिकायत संबंधित विभाग और तालुका अधिकारी तक तुरंत पहुँचती है।",
    "how.s3.t": "प्रगति ट्रैक करें",
    "how.s3.d": "लाइव टाइमलाइन पर हर अपडेट देखें: की गई कार्रवाई, अधिकारी के नाम और तारीख़ें।",
    "how.s4.t": "समाधान पाएं",
    "how.s4.d": "समाधान और समापन टिप्पणियाँ प्राप्त करें। असंतुष्ट होने पर 15 दिन में फिर खोलें।",
    "cta.title": "क्या आपके इलाके में कोई समस्या है?",
    "cta.sub": "पंजीकरण में तीन मिनट से भी कम समय लगता है। आपकी शिकायत सही अधिकारी तक पहुँचती है और आप हर कदम ट्रैक कर सकते हैं।",
    "cta.call": "कॉल करें",
    "lang.label": "भाषा",
    "theme.light": "लाइट थीम",
    "theme.dark": "डार्क थीम",
    "font.label": "फ़ॉन्ट आकार",
  },
  mr: {
    "top.gov": "महाराष्ट्र शासन",
    "top.division": "कोंकण विभाग",
    "top.helpline": "हेल्पलाइन",
    "top.officeLogin": "कार्यालय लॉगिन",
    "nav.home": "मुख्यपृष्ठ",
    "nav.about": "आमच्याविषयी",
    "nav.departments": "विभाग",
    "nav.complaints": "तक्रारी",
    "nav.faqs": "वारंवार विचारले जाणारे प्रश्न",
    "nav.contact": "संपर्क",
    "cta.raise": "तक्रार नोंदवा",
    "cta.track": "तक्रार पाहा",
    "cta.trackStatus": "स्थिती पहा",
    "footer.quick": "द्रुत दुवे",
    "footer.links": "महत्त्वाचे दुवे",
    "footer.touch": "संपर्क साधा",
    "footer.tollfree": "(टोल फ्री)",
    "footer.rights": "जिल्हा प्रशासन",
    "footer.terms": "अटी व शर्ती",
    "footer.privacy": "गोपनीयता धोरण",
    "footer.help": "मदत",
    "footer.about":
      "कोंकण किनारपट्टीच्या प्रत्येक नागरिकासाठी तक्रार निवारण सोपे, पारदर्शक आणि वेळेत झाले म्हणून रत्नागिरी जिल्हा प्रशासनाचा उपक्रम।",
    "hero.tag": "रत्नागिरी जिल्हा · महाराष्ट्र",
    "hero.h1a": "तुमचा आवाज, ऐकला गेला.",
    "hero.h1b": "तक्रारींचे निवारण",
    "hero.h1c": "पारदर्शक, वेळेत.",
    "hero.sub":
      "रत्नागिरीच्या नागरिकांसाठी अधिकृत लोक तक्रार निवारण प्रणाली. तक्रार नोंदवा, लाईव्ह टाइमलाइनवर पाहा आणि जिल्ह्यातील आकडेवारी पहा.",
    "hero.free": "मोफत आणि सुरक्षित",
    "hero.sla": "7 ते 21 दिवसांत निवारण",
    "hero.served": "नागरिक लाभान्वित",
    "qa.raise.t": "तक्रार नोंदवा",
    "qa.raise.d": "मोबाइल OTP पडताळणीसह नवीन तक्रार नोंदवा.",
    "qa.track.t": "तक्रार पाहा",
    "qa.track.d": "तुमच्या तक्रारीची लाईव्ह स्थिती आणि टाइमलाइन पहा.",
    "qa.dept.t": "विभाग",
    "qa.dept.d": "सार्वजनिक तक्रारी हाताळणारे विभाग पहा.",
    "qa.help.t": "मदत व संपर्क",
    "qa.help.d": "टोल फ्री हेल्पलाइन आणि तालुका कार्यालय संपर्क.",
    "qa.open": "उघडा",
    "stats.kicker": "जिल्ह्याचा आढावा",
    "stats.title": "लाईव्ह तक्रार आकडेवारी",
    "stats.sub": "रत्नागिरी जिल्ह्यातील नऊ तालुक्यांतील प्रत्येक नोंदणीकृत तक्रारीची थेट आकडेवारी.",
    "stats.total": "एकूण नोंदणी",
    "stats.progress": "प्रगतीत",
    "stats.resolved": "निवारण झालेले",
    "stats.closed": "बंद झालेले",
    "stats.rate": "एकूण निवारण दर",
    "stats.view": "तुमची तक्रार पाहा",
    "how.kicker": "हे कसे काम करते",
    "how.title": "निवारणापर्यंत चार सोपे पायऱ्या",
    "how.sub": "प्रत्येक तक्रार नोंदणीपासून नागरिक-पडताळून मिळालेल्या निवारणापर्यंत पारदर्शक, वेळेत प्रक्रियेतून जाते.",
    "how.s1.t": "तक्रार नोंदवा",
    "how.s1.d": "मोबाइल क्रमांक पडताळा आणि ठिकाण व श्रेणीसह समस्या सांगा.",
    "how.s2.t": "स्वयंचलित रूटिंग",
    "how.s2.d": "तक्रार संबंधित विभाग आणि तालुका अधिकाऱ्यापर्यंत लगेच पोहोचते.",
    "how.s3.t": "प्रगती पाहा",
    "how.s3.d": "लाईव्ह टाइमलाइनवर प्रत्येक अपडेट पहा: कारवाई, अधिकाऱ्याचे नाव आणि तारखा.",
    "how.s4.t": "निवारण मिळवा",
    "how.s4.d": "निवारण आणि निष्कर्ष टीपा मिळवा. असंतुष्ट असल्यास 15 दिवसांत पुन्हा उघडा.",
    "cta.title": "तुमच्या परिसरात काही समस्या आहे का?",
    "cta.sub": "नोंदणीला तीन मिनिटांही लागत नाही. तुमची तक्रार योग्य अधिकाऱ्यापर्यंत पोहोचते आणि तुम्ही प्रत्येक पायरी पाहू शकता.",
    "cta.call": "कॉल करा",
    "lang.label": "भाषा",
    "theme.light": "लाइट थीम",
    "theme.dark": "डार्क थीम",
    "font.label": "फॉन्ट आकार",
  },
};

/* ------------------------------ context ------------------------------ */
const PreferencesCtx = createContext(null);

function read(key, fallback) {
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

export function PreferencesProvider({ children }) {
  const [theme, setTheme] = useState(() => read(THEME_KEY, "light"));
  const [fontScale, setFontScale] = useState(() => read(FONT_KEY, "md"));
  const [lang, setLang] = useState(() => read(LANG_KEY, "en"));

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.fontSize = FONT_SIZES[fontScale] || "16px";
    localStorage.setItem(FONT_KEY, fontScale);
  }, [fontScale]);

  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem(LANG_KEY, lang);
  }, [lang]);

  const t = (key) => dict[lang]?.[key] ?? dict.en[key] ?? key;

  return (
    <PreferencesCtx.Provider
      value={{
        theme,
        setTheme,
        toggleTheme: () => setTheme((x) => (x === "dark" ? "light" : "dark")),
        fontScale,
        setFontScale,
        lang,
        setLang,
        languages,
        t,
      }}
    >
      {children}
    </PreferencesCtx.Provider>
  );
}

export function usePreferences() {
  return useContext(PreferencesCtx);
}
