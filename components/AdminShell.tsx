"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import { defaultClinicSettings, getAccentForeground, getClinicSettings } from "@/services/api/clinic";
import { listAppointments } from "@/services/api/appointments";
import type { ClinicSettings } from "@/services/api/types";

const navigation = [
  { href: "/", label: "Overview", icon: "◫" },
  { href: "/appointments", label: "Appointments", icon: "▦" },
  { href: "/clients", label: "Patients", icon: "♧" },
  { href: "/history", label: "History", icon: "◷" },
  { href: "/notifications", label: "Email notifications", icon: "✉" },
  { href: "/settings", label: "Clinic settings", icon: "⚙" },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [clinic, setClinic] = useState<ClinicSettings>(defaultClinicSettings);
  const [pendingCount, setPendingCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    void getClinicSettings().then(setClinic).catch(() => undefined);
    void listAppointments().then((appointments) => setPendingCount(appointments.filter((appointment) => appointment.status === "pending").length)).catch(() => undefined);
    const refreshSettings = () => { void getClinicSettings().then(setClinic).catch(() => undefined); };
    const refreshAppointments = () => { void listAppointments().then((appointments) => setPendingCount(appointments.filter((appointment) => appointment.status === "pending").length)).catch(() => undefined); };
    window.addEventListener("clinic-settings-change", refreshSettings);
    window.addEventListener("clinic-appointments-change", refreshAppointments);
    return () => {
      window.removeEventListener("clinic-settings-change", refreshSettings);
      window.removeEventListener("clinic-appointments-change", refreshAppointments);
    };
  }, []);
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    closeButtonRef.current?.focus();
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileMenuOpen]);

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    menuButtonRef.current?.focus();
  };

  return <div className="clinic-app" style={{ "--accent": clinic.accentColor, "--accent-soft": `${clinic.accentColor}20`, "--accent-foreground": getAccentForeground(clinic.accentColor) } as React.CSSProperties}>
    <aside className="clinic-sidebar">
      <Link href="/" className="clinic-brand"><span className="clinic-brand-mark">✳</span><span>{clinic.brandName}<span>.</span></span></Link>
      <div className="clinic-workspace"><span className="clinic-logo">{clinic.clinicName.charAt(0)}</span><div><strong>{clinic.clinicName}</strong><small>Clinic workspace</small></div><span className="workspace-caret">⌄</span></div>
      <div className="sidebar-label">WORKSPACE</div>
      <nav className="clinic-nav" aria-label="Clinic workspace">
        {navigation.map((item) => <Link key={item.href} href={item.href} className={`clinic-nav-link${pathname === item.href ? " active" : ""}`}><span className="nav-glyph">{item.icon}</span><span>{item.label}</span>{item.href === "/appointments" && pendingCount > 0 && <span className="nav-badge">{pendingCount}</span>}</Link>)}
      </nav>
      <div className="sidebar-spacer" />
      <div className="sidebar-help"><span>✦</span><strong>Need a hand?</strong><p>Our team is here to help you get set up.</p><button type="button">Visit help center ↗</button></div>
      <div className="admin-profile"><div className="profile-initials">MC</div><div><strong>Aniket Panchal</strong><small>Clinic administrator</small></div><button aria-label="Profile menu" type="button">···</button></div>
    </aside>
    <main className="clinic-main">
      <header className="clinic-topbar"><button ref={menuButtonRef} className="mobile-menu-button" type="button" aria-label="Open navigation menu" aria-expanded={mobileMenuOpen} aria-controls="mobile-navigation-drawer" onClick={() => setMobileMenuOpen(true)}><span/><span/><span/></button><div className="topbar-location"><span>{clinic.clinicName}</span><b>/</b><strong>{navigation.find((item) => item.href === pathname)?.label ?? "Workspace"}</strong></div><div className="topbar-controls"><ThemeToggle/><span className="topbar-divider"/><Link className="icon-action" aria-label="Email notifications" href="/notifications">✉{pendingCount > 0 && <i/>}</Link><div className="topbar-avatar">MC</div></div></header>
      {children}
    </main>
    {mobileMenuOpen && <div className="mobile-drawer-layer">
      <button className="mobile-drawer-backdrop" type="button" aria-label="Close navigation menu" onClick={closeMobileMenu}/>
      <aside id="mobile-navigation-drawer" className="mobile-navigation-drawer" role="dialog" aria-modal="true" aria-label="Clinic navigation">
        <div className="mobile-drawer-heading"><Link href="/" className="clinic-brand" onClick={closeMobileMenu}><span className="clinic-brand-mark">✳</span><span>{clinic.brandName}<span>.</span></span></Link><button ref={closeButtonRef} className="mobile-drawer-close" type="button" aria-label="Close navigation menu" onClick={closeMobileMenu}>×</button></div>
        <div className="mobile-drawer-workspace"><span className="clinic-logo">{clinic.clinicName.charAt(0)}</span><div><strong>{clinic.clinicName}</strong><small>Clinic workspace</small></div></div>
        <div className="mobile-drawer-label">WORKSPACE</div>
        <nav className="mobile-drawer-nav" aria-label="Clinic workspace">
          {navigation.map((item) => <Link key={item.href} href={item.href} className={`mobile-drawer-link${pathname === item.href ? " active" : ""}`} aria-current={pathname === item.href ? "page" : undefined} onClick={closeMobileMenu}><span className="nav-glyph">{item.icon}</span><span>{item.label}</span>{item.href === "/appointments" && pendingCount > 0 && <span className="nav-badge">{pendingCount}</span>}</Link>)}
        </nav>
        <div className="mobile-drawer-profile"><div className="profile-initials">MC</div><div><strong>Aniket Panchal</strong><small>Clinic administrator</small></div></div>
      </aside>
    </div>}
  </div>;
}
