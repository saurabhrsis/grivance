import React, { useState, useEffect } from "react";
import { NavLink, Link, Outlet, useLocation } from "react-router";
import { Sun, Moon, Minus, Plus, Type, Globe, MapPin, Phone, Mail } from "lucide-react";
import { district, importantLinks } from "../data/district";
import { usePreferences } from "../context/PreferencesContext";
import { clsx } from "../lib/cn";
import InstallAppButton from "./InstallAppButton";

function RatnagiriLogo({ size = "md" }) {
  const box = size === "sm" ? "h-10" : "h-11";
  return <img src="/images/ratnagiri-logo.png" alt="Ratnagiri Nagar Parishad emblem" className={clsx("w-auto object-contain", box)} />;
}

function Logo({ light = false }) {
  const { t } = usePreferences();
  return (
    <Link to="/" className="flex min-w-0 items-center gap-2 sm:gap-2.5">
      <span className="shrink-0">
        <RatnagiriLogo />
      </span>
      <span className="min-w-0 leading-tight">
        <span
          className={clsx(
            "block truncate text-[13px] font-bold tracking-tight sm:text-[15px]",
            light ? "text-white" : "text-ink-900"
          )}
        >
          {district.portalName}
        </span>
        <span
          className={clsx(
            "block truncate text-[10px] font-medium sm:text-[11px]",
            light ? "text-white/70" : "text-ink-400"
          )}
        >
          {district.portalNameMr} · {district.name}
        </span>
      </span>
    </Link>
  );
}

const navItems = [
  { to: "/", labelKey: "nav.home", label: "Home" },
  { to: "/about", labelKey: "nav.about", label: "About" },
  { to: "/departments", labelKey: "nav.departments", label: "Departments" },
  { to: "/gallery", labelKey: "nav.gallery", label: "Gallery" },
  { to: "/faq", labelKey: "nav.faqs", label: "FAQs" },
  { to: "/contact", labelKey: "nav.contact", label: "Contact" },
];

/* -------- preference controls (theme, font size, language) -------- */
export function PreferenceControls({ compact = false }) {
  const { theme, toggleTheme, fontScale, setFontScale, lang, setLang, languages, t } = usePreferences();
  return (
    <div className={clsx("flex items-center gap-1.5", compact && "flex-wrap")}>
      {/* font size */}
      <div className="flex items-center rounded-lg border border-ink-200 bg-card">
        <button
          onClick={() => setFontScale("sm")}
          className={clsx("px-2 py-1.5 text-xs font-bold", fontScale === "sm" ? "bg-royal-600 text-white rounded-l-lg" : "text-ink-500 hover:text-royal-700")}
          title={t("font.label")}
        >
          A-
        </button>
        <button
          onClick={() => setFontScale("md")}
          className={clsx("px-2 py-1.5 text-xs font-bold", fontScale === "md" ? "bg-royal-600 text-white" : "text-ink-500 hover:text-royal-700")}
          title={t("font.label")}
        >
          A
        </button>
        <button
          onClick={() => setFontScale("lg")}
          className={clsx("px-2 py-1.5 text-xs font-bold", fontScale === "lg" ? "bg-royal-600 text-white rounded-r-lg" : "text-ink-500 hover:text-royal-700")}
          title={t("font.label")}
        >
          A+
        </button>
      </div>

      {/* language */}
      <div className="flex items-center rounded-lg border border-ink-200 bg-card">
        <Globe size={13} className="ml-2 text-ink-400" />
        <select
          value={lang}
          onChange={(e) => setLang(e.target.value)}
          className="cursor-pointer bg-transparent px-1.5 py-1.5 text-xs font-semibold text-ink-600 outline-none"
          title={t("lang.label")}
        >
          {languages.map((l) => (
            <option key={l.id} value={l.id}>
              {l.label}
            </option>
          ))}
        </select>
      </div>

      {/* theme */}
      <button
        onClick={toggleTheme}
        className="flex items-center gap-1.5 rounded-lg border border-ink-200 bg-card px-2.5 py-1.5 text-xs font-semibold text-ink-600 transition-colors hover:border-royal-300 hover:text-royal-700"
        title={theme === "dark" ? t("theme.light") : t("theme.dark")}
      >
        {theme === "dark" ? <Sun size={14} className="text-gold-400" /> : <Moon size={14} className="text-royal-600" />}
        {!compact && <span>{theme === "dark" ? "Light" : "Dark"}</span>}
      </button>
    </div>
  );
}

export default function PublicLayout() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { t } = usePreferences();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-sand-50">
      {/* Top utility strip */}
      <div className="hidden bg-ink-950 md:block">
        <div className="container-x flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-1.5 text-xs">
          <p className="flex items-center gap-2.5 text-white/80">
            <img
              src="/images/maharashtra-mudra.jpg"
              alt="Government of Maharashtra emblem"
              className="h-8 rounded-md border border-white/10 object-cover"
            />
            <span>
              {t("top.gov")} · {t("top.division")} · {district.name}
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <a href={`tel:${district.helpline}`} className="text-white/75 transition-colors hover:text-flame-300">
              {t("top.helpline")} {district.helpline}
            </a>
            <span className="h-3 w-px bg-white/20" />
            <NavLink to="/login" className="font-semibold text-flame-300 transition-colors hover:text-flame-200">
              {t("top.officeLogin")}
            </NavLink>
            <PreferenceControls compact />
          </div>
        </div>
      </div>

      {/* Header */}
      <header
        className={clsx(
          "glass sticky top-0 z-50 border-b transition-all duration-300",
          scrolled ? "border-ink-100 shadow-soft" : "border-transparent"
        )}
      >
        <div className="container-x flex h-16 items-center justify-between gap-2 sm:h-[68px] sm:gap-4">
          <Logo />

          <nav className="hidden items-center gap-1 lg:flex">
            {navItems.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.to === "/"} className={({ isActive }) => clsx("nav-link", isActive && "active")}>
                {t(n.labelKey)}
              </NavLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <Link to="/track-complaint" className="btn-ghost btn-sm hidden sm:inline-flex">
              {t("cta.track")}
            </Link>
            <Link to="/raise-complaint" className="btn-accent btn-sm px-3 sm:px-4">
              <span className="sm:hidden">Raise</span>
              <span className="hidden sm:inline">{t("cta.raise")}</span>
            </Link>
            <button
              onClick={() => setOpen(!open)}
              className="ml-1 rounded-xl border border-ink-200 p-2 text-ink-600 lg:hidden"
              aria-label="Menu"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {open ? <path d="M18 6L6 18M6 6l12 12" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {open && (
          <nav className="border-t border-ink-100 bg-card px-4 py-3 lg:hidden animate-fadeUp">
            {navItems.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to === "/"}
                className={({ isActive }) =>
                  clsx(
                    "block rounded-xl px-4 py-2.5 text-sm font-medium",
                    isActive ? "bg-royal-50 text-royal-700" : "text-ink-600 hover:bg-ink-50"
                  )
                }
              >
                {t(n.labelKey)}
              </NavLink>
            ))}
            <NavLink to="/track-complaint" className="mt-2 block rounded-xl bg-ink-50 px-4 py-2.5 text-sm font-semibold text-ink-700">
              {t("cta.track")}
            </NavLink>
            <div className="mt-3 border-t border-ink-100 pt-3">
              <PreferenceControls compact />
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="relative mt-16 bg-ink-950 text-white">
        <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-royal-500 via-flame-400 to-royal-500" />
        <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo light />
            <p className="mt-3 text-base font-bold">
              <span className="bg-linear-to-r from-royal-300 to-flame-300 bg-clip-text text-transparent">
                {t("tagline")}
              </span>
            </p>
            <p className="mt-4 text-sm leading-relaxed text-white/70">{t("footer.about")}</p>
            <p className="mt-4 text-xs text-white/50">{district.collectorate}</p>
            <img
              src="/images/maharashtra-mudra.jpg"
              alt="Government of Maharashtra emblem"
              className="mt-5 h-14 rounded-xl border border-white/10 object-cover"
            />
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">{t("footer.quick")}</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              {navItems.map((n) => (
                <li key={n.to}>
                  <NavLink to={n.to} className="text-white/70 transition-colors hover:text-flame-300">
                    {t(n.labelKey)}
                  </NavLink>
                </li>
              ))}
              <li>
                <NavLink to="/login" className="text-white/70 transition-colors hover:text-flame-300">
                  {t("top.officeLogin")}
                </NavLink>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">{t("footer.links")}</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              {importantLinks.slice(0, 5).map((l) => (
                <li key={l.label}>
                  <a href={l.url} target="_blank" rel="noreferrer" className="text-white/70 transition-colors hover:text-flame-300">
                    {l.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">{t("footer.touch")}</h4>
            <ul className="mt-4 space-y-3 text-sm text-white/70">
              <li className="flex items-start gap-2.5">
                <MapPin size={15} className="mt-0.5 shrink-0 text-royal-300" />
                {district.collectorate}
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={15} className="text-royal-300" />
                <a href={`tel:${district.helpline}`} className="hover:text-flame-300">
                  {district.helpline}
                </a>
                <span className="text-white/50">{t("footer.tollfree")}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={15} className="text-royal-300" />
                <a href={`mailto:${district.email}`} className="hover:text-flame-300">
                  {district.email}
                </a>
              </li>
            </ul>
            <div className="mt-5 flex gap-2">
              {["Twitter", "Facebook", "YouTube", "Instagram"].map((s) => (
                <a
                  key={s}
                  href="#"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 text-xs font-semibold text-white/70 transition-all hover:border-flame-400 hover:text-flame-300"
                >
                  {s[0]}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="container-x flex flex-col items-center justify-between gap-3 py-5 text-xs text-white/50 sm:flex-row">
            <p>
              © {new Date().getFullYear()} {district.portalName} · {t("footer.rights")}, {district.name}
            </p>
            <div className="flex items-center gap-4">
              <NavLink to="/terms" className="hover:text-white">
                {t("footer.terms")}
              </NavLink>
              <NavLink to="/privacy" className="hover:text-white">
                {t("footer.privacy")}
              </NavLink>
              <NavLink to="/faq" className="hover:text-white">
                {t("footer.help")}
              </NavLink>
              <InstallAppButton variant="footer" label={t("pwa.install")} />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
