import React, { useState } from "react";
import { NavLink, Outlet, Link, useNavigate, useLocation } from "react-router";
import {
  LayoutDashboard, Inbox, Building2, Network, Briefcase, Users, UserCog, Bell,
  BarChart3, FilePlus2, LogOut, ChevronDown, Menu, X, SearchCheck, AlertTriangle, UserRound,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { list } from "../../data/store";
import { district } from "../../data/district";
import { PreferenceControls } from "../../components/PublicLayout";
import { Avatar } from "../../components/ui";
import InstallAppButton from "../../components/InstallAppButton";
import { clsx as cx } from "../../lib/cn";

const menus = {
  Admin: [
    {
      section: "Overview",
      items: [
        { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard", end: true },
        { to: "/dashboard/notifications", icon: Bell, label: "Notifications", badge: true },
      ],
    },
    {
      section: "Complaints",
      items: [
        { to: "/dashboard/complaints", icon: Inbox, label: "Complaint Lookups" },
        { to: "/dashboard/escalated", icon: AlertTriangle, label: "Escalated Complaints" },
      ],
    },
    {
      section: "Master Data",
      items: [
        { to: "/dashboard/departments", icon: Building2, label: "Departments" },
        { to: "/dashboard/sub-departments", icon: Network, label: "Sub Departments" },
        { to: "/dashboard/posts", icon: Briefcase, label: "Post Names" },
      ],
    },
    {
      section: "Administration",
      items: [
        { to: "/dashboard/users", icon: Users, label: "User Management" },
        { to: "/dashboard/super-users", icon: UserCog, label: "Super Users" },
        { to: "/dashboard/reports", icon: BarChart3, label: "Reports" },
        { to: "/dashboard/profile", icon: UserRound, label: "My Profile" },
      ],
    },
  ],
  "Department User": [
    {
      section: "Overview",
      items: [{ to: "/dashboard", icon: LayoutDashboard, label: "Dashboard", end: true }],
    },
    {
      section: "My Work",
      items: [
        { to: "/dashboard/complaints", icon: Inbox, label: "Department Complaints" },
        { to: "/dashboard/escalated", icon: AlertTriangle, label: "Escalated" },
        { to: "/dashboard/notifications", icon: Bell, label: "Notifications", badge: true },
      ],
    },
    {
      section: "Insights",
      items: [
        { to: "/dashboard/reports", icon: BarChart3, label: "Department Report" },
        { to: "/dashboard/profile", icon: UserRound, label: "My Profile" },
      ],
    },
  ],
  "Customer Care": [
    {
      section: "Overview",
      items: [{ to: "/dashboard", icon: LayoutDashboard, label: "Dashboard", end: true }],
    },
    {
      section: "Citizen Desk",
      items: [
        { to: "/dashboard/raise-complaint", icon: FilePlus2, label: "Raise Complaint" },
        { to: "/dashboard/complaints", icon: Inbox, label: "All Complaints" },
        { to: "/dashboard/complaints/resolved", icon: SearchCheck, label: "Resolved Complaints" },
        { to: "/dashboard/notifications", icon: Bell, label: "Notifications", badge: true },
      ],
    },
    {
      section: "Account",
      items: [{ to: "/dashboard/profile", icon: UserRound, label: "My Profile" }],
    },
  ],
  "Super User": [
    {
      section: "Overview",
      items: [
        { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard", end: true },
        { to: "/dashboard/notifications", icon: Bell, label: "Notifications", badge: true },
      ],
    },
    {
      section: "Complaints",
      items: [
        { to: "/dashboard/complaints", icon: Inbox, label: "Department Complaints" },
        { to: "/dashboard/escalated", icon: AlertTriangle, label: "Escalated Review" },
      ],
    },
    {
      section: "Oversight",
      items: [
        { to: "/dashboard/assigned-departments", icon: Building2, label: "Assigned Departments" },
        { to: "/dashboard/reports", icon: BarChart3, label: "Department Report" },
      ],
    },
    {
      section: "Account",
      items: [{ to: "/dashboard/profile", icon: UserRound, label: "My Profile" }],
    },
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const unread = list("notifications").filter((n) => !n.read).length;
  const roleMenus = menus[user?.role] || menus.Admin;

  return (
    <div className="flex min-h-screen bg-sand-50">
      {/* Sidebar */}
      <aside
        className={cx(
          "fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col bg-ink-950 transition-transform duration-300 lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* brand */}
        <div className="flex items-center gap-2.5 border-b border-white/10 px-5 py-4">
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/images/nagpur-logo.svg" alt="Custom Nagpur prototype mark; not an official seal" className="h-11 w-11 object-contain" />
            <span>
              <span className="block text-sm font-bold text-white">{district.portalName}</span>
              <span className="block text-[11px] text-royal-300">Sample Dashboard</span>
            </span>
          </Link>
          <button className="ml-auto text-white/60 lg:hidden" onClick={() => setSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>

        {/* role chip */}
        <div className="mx-4 mt-4 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-royal-300">Signed in as</p>
          <p className="mt-0.5 text-sm font-semibold text-white">{user?.role}</p>
          <p className="text-xs text-white/70">{user?.department}</p>
        </div>

        {/* nav */}
        <nav className="mt-4 flex-1 space-y-6 overflow-y-auto px-3 pb-6">
          {roleMenus.map((group) => (
            <div key={group.section}>
              <p className="px-3.5 pb-2 text-[10px] font-semibold uppercase tracking-wider text-white/45">
                {group.section}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) => cx("sidebar-link", isActive && "active")}
                  >
                    <item.icon size={18} />
                    <span>{item.label}</span>
                    {item.badge && unread > 0 && (
                      <span className="ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full bg-flame-500 px-1.5 text-[10px] font-bold text-white">
                        {unread}
                      </span>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* footer */}
        <div className="border-t border-white/10 p-4">
          <button
            onClick={() => { logout(); navigate("/login"); }}
            className="flex w-full items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-rose-300"
          >
            <LogOut size={17} /> Sign out
          </button>
        </div>
      </aside>

      {/* overlay for mobile */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-ink-950/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div role="note" className="border-b border-amber-300 bg-amber-50 px-4 py-2 text-center text-xs font-semibold leading-relaxed text-amber-950 lg:px-8">
          Independent prototype dashboard · synthetic sample users, complaints, assignments, notifications and outcomes only · no live government workflow
        </div>
        {/* Topbar */}
        <header className="glass sticky top-0 z-30 border-b border-ink-100">
          <div className="flex min-h-[68px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5 lg:px-8">
            <button className="rounded-xl border border-ink-200 p-2 text-ink-600 lg:hidden"
              onClick={() => setSidebarOpen(true)}>
              <Menu size={20} />
            </button>

            <div className="hidden flex-1 items-center gap-2 rounded-xl border border-ink-200 bg-card px-4 py-2 md:flex max-w-md">
              <SearchCheck size={16} className="text-ink-400" />
              <input
                placeholder="Search complaint ID, name or village…"
                className="w-full text-sm outline-none placeholder:text-ink-400"
                onKeyDown={(e) => {
                  if (e.key === "Enter") navigate("/dashboard/complaints");
                }}
              />
            </div>

            <div className="ml-auto flex items-center gap-2.5">
              <InstallAppButton variant="header" />
              <PreferenceControls compact />
              <Link to="/dashboard/notifications" className="relative rounded-xl border border-ink-200 bg-card p-2.5 text-ink-600 transition-colors hover:border-royal-300 hover:text-royal-600">
                <Bell size={18} />
                {unread > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-flame-500 px-1 text-[10px] font-bold text-white">
                    {unread}
                  </span>
                )}
              </Link>

              {/* profile dropdown */}
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2.5 rounded-xl border border-ink-200 bg-card py-1.5 pl-1.5 pr-3 transition-colors hover:border-royal-300"
                >
                  <Avatar name={user?.name} size="sm" />
                  <span className="hidden text-left sm:block">
                    <span className="block text-xs font-semibold text-ink-800">{user?.name}</span>
                    <span className="block text-[10px] text-ink-400">{user?.role}</span>
                  </span>
                  <ChevronDown size={15} className="text-ink-400" />
                </button>

                {profileOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
                    <div className="absolute right-0 z-20 mt-2 w-56 rounded-2xl border border-ink-100 bg-card p-2 shadow-lift animate-pop">
                      <div className="border-b border-ink-100 px-3 py-2.5">
                        <p className="text-sm font-semibold text-ink-800">{user?.name}</p>
                        <p className="text-xs text-ink-400">{user?.email}</p>
                      </div>
                      <Link to="/dashboard/profile" onClick={() => setProfileOpen(false)}
                        className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-ink-600 hover:bg-royal-50 hover:text-royal-700">
                        <UserRound size={16} /> My Profile
                      </Link>
                      <button
                        onClick={() => { logout(); navigate("/login"); }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-rose-600 hover:bg-rose-50"
                      >
                        <LogOut size={16} /> Sign out
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 px-5 py-7 lg:px-8">
          <Outlet />
        </main>

        <footer className="border-t border-ink-100 px-8 py-4">
          <p className="text-xs text-ink-400">
            © {new Date().getFullYear()} {district.portalName} · Independent prototype · Synthetic data only
          </p>
        </footer>
      </div>
    </div>
  );
}
