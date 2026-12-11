import React, { useState, useEffect } from "react";
import { NavLink, Link, Outlet, useLocation } from "react-router";
import { district, importantLinks } from "../data/district";
import { clsx } from "../lib/cn";

function Logo({ light = false }) {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-linear-to-br from-ocean-500 to-ocean-700 shadow-soft">
        <svg width="22" height="22" viewBox="0 0 64 64" fill="none">
          <path d="M18 40c6-16 22-16 28 0" stroke="#fb7d38" strokeWidth="6" strokeLinecap="round" />
          <circle cx="32" cy="23" r="7" fill="#fff" />
          <path d="M20 48h24" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".85" />
        </svg>
      </span>
      <span className="leading-tight">
        <span className={clsx("block text-[15px] font-bold tracking-tight", light ? "text-white" : "text-ink-900")}>
          {district.portalName}
        </span>
        <span className={clsx("block text-[11px] font-medium", light ? "text-ocean-100" : "text-ink-400")}>
          {district.portalNameMr} · {district.name}
        </span>
      </span>
    </Link>
  );
}

const navItems = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/departments", label: "Departments" },
  { to: "/complaints", label: "Complaints" },
  { to: "/faq", label: "FAQs" },
  { to: "/contact", label: "Contact" },
];

export default function PublicLayout() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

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
      <div className="hidden bg-ink-950 text-ink-100 md:block">
        <div className="container-x flex items-center justify-between py-1.5 text-xs">
          <p className="flex items-center gap-2 opacity-80">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Government of Maharashtra · {district.division} · District {district.name}
          </p>
          <div className="flex items-center gap-4 opacity-80">
            <a href={`tel:${district.helpline}`} className="hover:text-sunset-300">
              Helpline {district.helpline}
            </a>
            <span className="h-3 w-px bg-white/20" />
            <NavLink to="/login" className="font-semibold text-sunset-300 hover:text-sunset-200">
              Office Login
            </NavLink>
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
        <div className="container-x flex h-[68px] items-center justify-between gap-4">
          <Logo />

          <nav className="hidden items-center gap-1 lg:flex">
            {navItems.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.to === "/"} className={({ isActive }) => clsx("nav-link", isActive && "active")}>
                {n.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link to="/track-complaint" className="btn-ghost btn-sm hidden sm:inline-flex">
              Track Complaint
            </Link>
            <Link to="/raise-complaint" className="btn-accent btn-sm">
              Raise a Complaint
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
          <nav className="border-t border-ink-100 bg-white px-4 py-3 lg:hidden animate-fadeUp">
            {navItems.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to === "/"}
                className={({ isActive }) =>
                  clsx(
                    "block rounded-xl px-4 py-2.5 text-sm font-medium",
                    isActive ? "bg-ocean-50 text-ocean-700" : "text-ink-600 hover:bg-ink-50"
                  )
                }
              >
                {n.label}
              </NavLink>
            ))}
            <NavLink to="/track-complaint" className="mt-2 block rounded-xl bg-ink-50 px-4 py-2.5 text-sm font-semibold text-ink-700">
              Track Complaint
            </NavLink>
          </nav>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="relative mt-16 bg-ink-950 text-ink-100">
        <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-ocean-500 via-sunset-400 to-ocean-500" />
        <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo light />
            <p className="mt-4 text-sm leading-relaxed text-ink-300">
              An initiative of the {district.name} District Administration to make grievance redressal
              simple, transparent and time-bound for every citizen of the Konkan coast.
            </p>
            <p className="mt-4 text-xs text-ink-400">{district.collectorate}</p>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Quick Links</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              {navItems.map((n) => (
                <li key={n.to}>
                  <NavLink to={n.to} className="text-ink-300 transition-colors hover:text-sunset-300">
                    {n.label}
                  </NavLink>
                </li>
              ))}
              <li>
                <NavLink to="/login" className="text-ink-300 transition-colors hover:text-sunset-300">
                  Office Login
                </NavLink>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Important Links</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              {importantLinks.slice(0, 5).map((l) => (
                <li key={l.label}>
                  <a href={l.url} target="_blank" rel="noreferrer" className="text-ink-300 transition-colors hover:text-sunset-300">
                    {l.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Get in Touch</h4>
            <ul className="mt-4 space-y-3 text-sm text-ink-300">
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 text-ocean-400">◉</span>
                {district.collectorate}
              </li>
              <li className="flex items-center gap-2.5">
                <span className="text-ocean-400">☎</span>
                <a href={`tel:${district.helpline}`} className="hover:text-sunset-300">{district.helpline}</a>
                <span className="text-ink-500">(Toll free)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="text-ocean-400">✉</span>
                <a href={`mailto:${district.email}`} className="hover:text-sunset-300">{district.email}</a>
              </li>
            </ul>
            <div className="mt-5 flex gap-2">
              {["Twitter", "Facebook", "YouTube", "Instagram"].map((s) => (
                <a
                  key={s}
                  href="#"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 text-xs font-semibold text-ink-300 transition-all hover:border-sunset-400 hover:text-sunset-300"
                >
                  {s[0]}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="container-x flex flex-col items-center justify-between gap-3 py-5 text-xs text-ink-400 sm:flex-row">
            <p>
              © {new Date().getFullYear()} {district.portalName} · District Administration, {district.name}
            </p>
            <div className="flex items-center gap-4">
              <NavLink to="/terms" className="hover:text-white">Terms & Conditions</NavLink>
              <NavLink to="/privacy" className="hover:text-white">Privacy Policy</NavLink>
              <NavLink to="/faq" className="hover:text-white">Help</NavLink>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
