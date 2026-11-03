"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "@/components/ThemeToggle";

const navigation = [
  { href: "/", label: "Overview", icon: "◫" },
  { href: "/appointments", label: "Appointments", icon: "▦" },
  { href: "/clients", label: "Patients", icon: "♧" },
  { href: "/history", label: "History", icon: "◷" },
  { href: "/notifications", label: "Email notifications", icon: "✉" },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return <div className="clinic-app">
    <aside className="clinic-sidebar">
      <Link href="/" className="clinic-brand"><span className="clinic-brand-mark">✳</span><span>wellnest<span>.</span></span></Link>
      <div className="clinic-workspace"><span className="clinic-logo">W</span><div><strong>Willow Creek Clinic</strong><small>Clinic workspace</small></div><span className="workspace-caret">⌄</span></div>
      <div className="sidebar-label">WORKSPACE</div>
      <nav className="clinic-nav" aria-label="Clinic workspace">
        {navigation.map((item) => <Link key={item.href} href={item.href} className={`clinic-nav-link${pathname === item.href ? " active" : ""}`}><span className="nav-glyph">{item.icon}</span><span>{item.label}</span>{item.href === "/appointments" && <span className="nav-badge">4</span>}</Link>)}
      </nav>
      <div className="sidebar-spacer" />
      <div className="sidebar-help"><span>✦</span><strong>Need a hand?</strong><p>Our team is here to help you get set up.</p><button type="button">Visit help center ↗</button></div>
      <div className="admin-profile"><div className="profile-initials">MC</div><div><strong>Michelle Carter</strong><small>Clinic administrator</small></div><button aria-label="Profile menu" type="button">···</button></div>
    </aside>
    <main className="clinic-main">
      <header className="clinic-topbar"><div className="topbar-location"><span>Willow Creek Clinic</span><b>/</b><strong>{navigation.find((item) => item.href === pathname)?.label ?? "Workspace"}</strong></div><div className="topbar-controls"><ThemeToggle/><span className="topbar-divider"/><button className="icon-action" aria-label="Notifications" type="button">♧<i/></button><div className="topbar-avatar">MC</div></div></header>
      {children}
    </main>
  </div>;
}
