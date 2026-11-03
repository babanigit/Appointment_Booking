"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import { createAppointment, formatDate, formatTime, getAvailableSlots } from "@/services/clinicApi";

const visitTypes = [
  { name: "General consultation", duration: 30, description: "For new concerns, check-ups, or general care." },
  { name: "Follow-up visit", duration: 20, description: "A shorter visit to review your care plan." },
  { name: "New patient visit", duration: 45, description: "A longer first appointment to get to know you." },
];
function localDate(date: Date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`; }

export default function BookingContainer() {
  const today = localDate(new Date());
  const [visitType, setVisitType] = useState(visitTypes[0].name);
  const [date, setDate] = useState(today);
  const [slots, setSlots] = useState<string[]>([]);
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<{ name: string; date: string; time: string } | null>(null);
  const selectedVisit = visitTypes.find((item) => item.name === visitType) ?? visitTypes[0];
  useEffect(() => { void getAvailableSlots(date, selectedVisit.duration).then((available) => { setSlots(available); setTime((current) => available.includes(current) ? current : available[0] ?? ""); }); }, [date, selectedVisit.duration]);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    try {
      await createAppointment({ clientName: name.trim(), email: email.trim(), phone: phone.trim(), visitType, reason: reason.trim(), date, time, duration: selectedVisit.duration });
      setSuccess({ name: name.trim(), date, time });
    } catch (caught) { setError(caught instanceof Error ? caught.message : "We couldn't submit your request. Please try another time."); }
  };

  return <main className="booking-page"><header className="booking-nav"><Link href="/" className="clinic-brand"><span className="clinic-brand-mark">✳</span><span>wellnest<span>.</span></span></Link><div><ThemeToggle/><a href="tel:+14155550100" className="clinic-phone">Questions? <strong>(415) 555-0100</strong></a></div></header>
    {success ? <section className="booking-success"><div className="success-check">✓</div><div className="page-eyebrow">REQUEST RECEIVED</div><h1>Thank you, {success.name.split(" ")[0]}.</h1><p>Your appointment request is on its way to our care team. We&apos;ll email you when it&apos;s confirmed.</p><div className="success-details"><span>Requested appointment</span><strong>{visitType}</strong><b>{formatDate(success.date, { weekday: "long", month: "long", day: "numeric" })} at {formatTime(success.time)}</b></div><Link className="button button-secondary" href="/book" onClick={() => setSuccess(null)}>Book another appointment</Link><small className="success-note">A confirmation email is queued for {email}.</small></section> : <div className="booking-layout"><section className="booking-intro"><div className="clinic-kicker"><span>✳</span> WILLOW CREEK CLINIC</div><h1>Care that starts with a little more time.</h1><p>Choose a visit and a time that works for you. Our team will review your request and send a confirmation by email.</p><div className="clinic-provider"><div className="provider-photo">MC</div><div><strong>Dr. Michelle Carter</strong><span>Family medicine · Accepting new patients</span></div></div><div className="booking-trust"><span>✦</span><span>Your information is kept private and secure.</span></div><div className="booking-side-foot"><span>Willow Creek Clinic</span><span>Mon–Fri, 9:00 AM–5:00 PM</span></div></section>
      <form className="booking-form" onSubmit={submit}><div className="form-heading"><div className="page-eyebrow">BOOK AN APPOINTMENT</div><h2>Let&apos;s find a time for you.</h2><p>All appointments are reviewed by our care team.</p></div>
        <fieldset className="booking-fieldset"><legend>1 <span>Choose a visit type</span></legend><div className="visit-options">{visitTypes.map((item) => <button key={item.name} type="button" className={`visit-option${visitType === item.name ? " selected" : ""}`} onClick={() => setVisitType(item.name)}><span className="visit-option-radio"/><span><strong>{item.name}</strong><small>{item.description}</small></span><b>{item.duration} min</b></button>)}</div></fieldset>
        <fieldset className="booking-fieldset"><legend>2 <span>Select a date &amp; time</span></legend><label className="form-control date-control"><span>Appointment date</span><input type="date" min={today} value={date} onChange={(event) => setDate(event.target.value)}/></label><div className="slot-title"><strong>Available times</strong><span>Your local time</span></div><div className="slot-grid">{slots.map((slot) => <button type="button" key={slot} className={`slot-button${time === slot ? " selected" : ""}`} onClick={() => setTime(slot)}>{formatTime(slot)}</button>)}{slots.length === 0 && <div className="no-slots">No times left on this day. Choose another date.</div>}</div></fieldset>
        <fieldset className="booking-fieldset patient-fields"><legend>3 <span>Your information</span></legend><label className="form-control"><span>Full name</span><input required value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" placeholder="Your name"/></label><div className="form-two-col"><label className="form-control"><span>Email address</span><input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="you@example.com"/></label><label className="form-control"><span>Phone number</span><input type="tel" required value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" placeholder="(415) 555-0000"/></label></div><label className="form-control"><span>What brings you in? <i>Optional</i></span><textarea rows={3} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Share anything you'd like our care team to know."/></label></fieldset>
        {error && <div className="form-error">{error}</div>}<button className="button button-primary submit-booking" type="submit" disabled={!time}>Request appointment <span>→</span></button><p className="booking-terms">By requesting an appointment, you agree to be contacted by Willow Creek Clinic about your visit.</p><div className="booking-form-foot">Need help? Call <a href="tel:+14155550100">(415) 555-0100</a></div>
      </form></div>}
    <footer className="public-footer"><span>© {new Date().getFullYear()} Willow Creek Clinic</span><span>Thoughtful care, close to home.</span><Link href="/">Clinic admin <span>↗</span></Link></footer>
  </main>;
}
