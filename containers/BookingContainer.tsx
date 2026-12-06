"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import { createAppointment, getAvailableSlots } from "@/services/api/appointments";
import { defaultClinicSettings, getAccentForeground, getClinicSettings } from "@/services/api/clinic";
import { formatDate, formatTime } from "@/services/api/formatters";
import type { ClinicSettings } from "@/services/api/types";
function localDate(date: Date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`; }

export default function BookingContainer() {
  const today = localDate(new Date());
  const [clinic, setClinic] = useState<ClinicSettings>(defaultClinicSettings);
  const [visitType, setVisitType] = useState(defaultClinicSettings.services[0].name);
  const [providerId, setProviderId] = useState(defaultClinicSettings.providers[0].id);
  const [date, setDate] = useState(today);
  const [slots, setSlots] = useState<string[]>([]);
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<{ name: string; date: string; time: string } | null>(null);
  const activeServices = clinic.services.filter((item) => item.active);
  const activeProviders = clinic.providers.filter((item) => item.active);
  const selectedVisit = activeServices.find((item) => item.name === visitType) ?? activeServices[0] ?? defaultClinicSettings.services[0];
  useEffect(() => { void getClinicSettings().then((saved) => { setClinic(saved); setVisitType(saved.services.find((item) => item.active)?.name ?? ""); setProviderId(saved.providers.find((item) => item.active)?.id ?? ""); }).catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load clinic settings.")); }, []);
  useEffect(() => { void getAvailableSlots(date, selectedVisit.duration, providerId).then((available) => { setSlots(available); setTime((current) => available.includes(current) ? current : available[0] ?? ""); }).catch((caught: unknown) => { setSlots([]); setError(caught instanceof Error ? caught.message : "Could not load available times."); }); }, [date, selectedVisit.duration, providerId]);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    try {
      await createAppointment({ clientName: name.trim(), email: email.trim(), phone: phone.trim(), visitType, reason: reason.trim(), date, time, duration: selectedVisit.duration, providerId });
      setSuccess({ name: name.trim(), date, time });
    } catch (caught) { setError(caught instanceof Error ? caught.message : "We couldn't submit your request. Please try another time."); }
  };

  return <main className="booking-page" style={{ "--accent": clinic.accentColor, "--accent-hover": clinic.accentColor, "--accent-soft": `${clinic.accentColor}20`, "--accent-foreground": getAccentForeground(clinic.accentColor) } as React.CSSProperties}><header className="booking-nav"><Link href="/" className="clinic-brand"><span className="clinic-brand-mark">✳</span><span>{clinic.brandName}<span>.</span></span></Link><div><ThemeToggle/><a href={`tel:${clinic.phone.replace(/[^+\d]/g, "")}`} className="clinic-phone">Questions? <strong>{clinic.phone}</strong></a></div></header>
    {success ? <section className="booking-success"><div className="success-check">✓</div><div className="page-eyebrow">REQUEST RECEIVED</div><h1>Thank you, {success.name.split(" ")[0]}.</h1><p>Your appointment request is on its way to our care team. We&apos;ll email you when it&apos;s confirmed.</p><div className="success-details"><span>Requested appointment</span><strong>{visitType} · {activeProviders.find((item) => item.id === providerId)?.name}</strong><b>{formatDate(success.date, { weekday: "long", month: "long", day: "numeric" })} at {formatTime(success.time)}</b></div><Link className="button button-secondary" href="/book" onClick={() => setSuccess(null)}>Book another appointment</Link><small className="success-note">A confirmation email is queued for {email}.</small></section> : <div className="booking-layout"><section className="booking-intro"><div className="clinic-kicker"><span>✳</span> {clinic.clinicName.toUpperCase()}</div><h1>{clinic.tagline}</h1><p>Choose a visit and a time that works for you. Our team will review your request and send a confirmation by email.</p><div className="clinic-provider"><div className="provider-photo">{activeProviders[0]?.name.split(" ").map((part) => part[0]).slice(-2).join("") ?? "WC"}</div><div><strong>{activeProviders[0]?.name ?? clinic.clinicName}</strong><span>{activeProviders[0]?.specialty ?? "Care team"} · Accepting new patients</span></div></div><div className="booking-trust"><span>✦</span><span>Your information is kept private and secure.</span></div><div className="booking-side-foot"><span>{clinic.address}</span><span>{clinic.openDays.map((day) => ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][day]).join(" · ")} · {formatTime(clinic.openTime)}–{formatTime(clinic.closeTime)}</span></div></section>
      <form className="booking-form" onSubmit={submit}><div className="form-heading"><div className="page-eyebrow">BOOK AN APPOINTMENT</div><h2>Let&apos;s find a time for you.</h2><p>All appointments are reviewed by our care team.</p></div>
        <fieldset className="booking-fieldset"><legend>1 <span>Choose a visit &amp; clinician</span></legend><div className="visit-options">{activeServices.map((item) => <button key={item.id} type="button" className={`visit-option${visitType === item.name ? " selected" : ""}`} onClick={() => setVisitType(item.name)}><span className="visit-option-radio"/><span><strong>{item.name}</strong><small>{item.description}</small></span><b>{item.duration} min</b></button>)}</div><label className="form-control provider-control"><span>Clinician</span><select required value={providerId} onChange={(event) => setProviderId(event.target.value)}>{activeProviders.map((provider) => <option key={provider.id} value={provider.id}>{provider.name} · {provider.specialty}</option>)}</select></label></fieldset>
        <fieldset className="booking-fieldset"><legend>2 <span>Select a date &amp; time</span></legend><label className="form-control date-control"><span>Appointment date</span><input type="date" min={today} value={date} onChange={(event) => setDate(event.target.value)}/></label><div className="slot-title"><strong>Available times</strong><span>Your local time</span></div><div className="slot-grid">{slots.map((slot) => <button type="button" key={slot} className={`slot-button${time === slot ? " selected" : ""}`} onClick={() => setTime(slot)}>{formatTime(slot)}</button>)}{slots.length === 0 && <div className="no-slots">No times left on this day. Choose another date.</div>}</div></fieldset>
        <fieldset className="booking-fieldset patient-fields"><legend>3 <span>Your information</span></legend><label className="form-control"><span>Full name</span><input required value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" placeholder="Your name"/></label><div className="form-two-col"><label className="form-control"><span>Email address</span><input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="you@example.com"/></label><label className="form-control"><span>Phone number</span><input type="tel" required value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" placeholder="(415) 555-0000"/></label></div><label className="form-control"><span>What brings you in? <i>Optional</i></span><textarea rows={3} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Share anything you'd like our care team to know."/></label></fieldset>
        {error && <div className="form-error">{error}</div>}<button className="button button-primary submit-booking" type="submit" disabled={!time || !providerId}>Request appointment <span>→</span></button><p className="booking-terms">By requesting an appointment, you agree to be contacted by {clinic.clinicName} about your visit.</p><div className="booking-form-foot">Need help? Call <a href={`tel:${clinic.phone.replace(/[^+\d]/g, "")}`}>{clinic.phone}</a></div>
      </form></div>}
    <footer className="public-footer"><span>© {new Date().getFullYear()} {clinic.clinicName}</span><span>{clinic.tagline}</span><Link href="/">Clinic admin <span>↗</span></Link></footer>
  </main>;
}
