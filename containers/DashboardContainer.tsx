"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AppointmentTable from "@/components/AppointmentTable";
import PageHeader from "@/components/PageHeader";
import { getAvailableSlotCount, listAppointments, updateAppointmentStatus } from "@/services/api/appointments";
import { defaultClinicSettings, getClinicSettings } from "@/services/api/clinic";
import { formatDate } from "@/services/api/formatters";
import type { Appointment } from "@/services/api/types";

function todayString() { const now = new Date(); return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`; }

export default function DashboardContainer() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [availableSlots, setAvailableSlots] = useState(0);
  const [providerNames, setProviderNames] = useState<Record<string, string>>(() => Object.fromEntries(defaultClinicSettings.providers.map((provider) => [provider.id, provider.name])));
  const [selectedDate, setSelectedDate] = useState(() => todayString());
  const [notice, setNotice] = useState("");
  useEffect(() => {
    void listAppointments().then(setAppointments).catch((caught: unknown) => setNotice(caught instanceof Error ? caught.message : "Could not load appointments."));
    void getAvailableSlotCount().then(setAvailableSlots).catch((caught: unknown) => setNotice(caught instanceof Error ? caught.message : "Could not load availability."));
    void getClinicSettings().then((settings) => setProviderNames(Object.fromEntries(settings.providers.map((provider) => [provider.id, provider.name])))).catch((caught: unknown) => setNotice(caught instanceof Error ? caught.message : "Could not load clinic settings."));
  }, []);
  const today = todayString();
  const todays = appointments.filter((appointment) => appointment.date === today && ["pending", "confirmed"].includes(appointment.status));
  const upcoming = appointments.filter((appointment) => appointment.date >= today && ["pending", "confirmed"].includes(appointment.status)).slice(0, 5);
  const selectedDayAppointments = appointments.filter((appointment) => appointment.date === selectedDate && ["pending", "confirmed"].includes(appointment.status));
  const weekDays = Array.from({ length: 7 }, (_, offset) => {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    return { key, weekday: date.toLocaleDateString("en-US", { weekday: "short" }), day: date.getDate(), hasAppointments: appointments.some((appointment) => appointment.date === key && ["pending", "confirmed"].includes(appointment.status)) };
  });
  const pending = appointments.filter((appointment) => appointment.status === "pending").length;
  const confirm = async (appointment: Appointment) => {
    try {
      await updateAppointmentStatus(appointment.id, "confirmed");
      setAppointments(await listAppointments());
      setNotice(`Appointment for ${appointment.clientName} approved. Confirmation email queued.`);
    } catch (caught) {
      setNotice(caught instanceof Error ? caught.message : "Could not approve appointment.");
    }
    window.setTimeout(() => setNotice(""), 3500);
  };
  return <div className="page-content">
    <PageHeader eyebrow="YOUR CLINIC AT A GLANCE" title="Good morning, Michelle" description="A calmer view of the day ahead at Willow Creek Clinic." action={<Link className="button button-primary" href="/book"><span>＋</span> Preview booking page</Link>} />
    {notice && <div className="inline-notice">✓ {notice}</div>}
    <section className="metric-grid">
      <article className="metric-card"><div className="metric-label">Appointments today <span className="metric-icon lavender">▦</span></div><div className="metric-number">{todays.length.toString().padStart(2, "0")}</div><small>{formatDate(today, { weekday: "long", month: "long", day: "numeric" })}</small><div className="metric-foot"><span className="metric-avatar">OR</span><span className="metric-avatar">PB</span><span className="metric-avatar">+{Math.max(todays.length - 2, 0)}</span><span>on your schedule</span></div></article>
      <article className="metric-card"><div className="metric-label">Needs your review <span className="metric-icon amber">◷</span></div><div className="metric-number">{pending.toString().padStart(2, "0")}</div><small>Appointment requests waiting</small><div className="metric-bottom-link"><Link href="/appointments">Review requests <span>→</span></Link></div></article>
      <article className="metric-card"><div className="metric-label">Patients this month <span className="metric-icon green">♧</span></div><div className="metric-number">{new Set(appointments.map((item) => item.email)).size.toString().padStart(2, "0")}</div><small>Unique patients in your clinic</small><div className="metric-progress"><span style={{ width: "68%" }}/></div><div className="metric-progress-label"><span>Monthly target</span><strong>68%</strong></div></article>
      <article className="metric-card"><div className="metric-label">Available slots <span className="metric-icon blue">✳</span></div><div className="metric-number">{availableSlots}</div><small>Across the next 7 days</small><div className="availability-days"><i/><i/><i/><i/><i/><i/><i/></div><div className="metric-bottom-link"><Link href="/book">View public booking page <span>↗</span></Link></div></article>
    </section>
    <section className="dashboard-columns">
      <div className="content-card appointments-card"><div className="card-heading"><div><h2>Upcoming appointments</h2><p>Your next patient visits.</p></div><Link className="text-link" href="/appointments">See all <span>→</span></Link></div>
        <AppointmentTable appointments={upcoming} providerNames={providerNames} actions={(appointment) => appointment.status === "pending" ? <button className="small-action approve-action" onClick={() => void confirm(appointment)} type="button">Approve</button> : <span className="quiet-action">{appointment.status === "confirmed" ? "Ready" : ""}</span>} />
        <div className="card-bottom"><span>Showing {upcoming.length} upcoming visits</span><Link href="/appointments">Manage schedule <span>→</span></Link></div>
      </div>
      <aside className="content-card day-card"><div className="card-heading"><div><h2>Schedule</h2><p>{formatDate(selectedDate, { weekday: "long", month: "long", day: "numeric" })}</p></div>{selectedDate === today && <span className="today-marker">TODAY</span>}</div>
        <div className="calendar-week-strip">{weekDays.map((day) => <button key={day.key} type="button" className={`week-day${selectedDate === day.key ? " selected" : ""}`} onClick={() => setSelectedDate(day.key)}><span>{day.weekday}</span><strong>{day.day}</strong><i className={day.hasAppointments ? "has-appointments" : ""}/></button>)}</div>
        <div className="schedule-list">{selectedDayAppointments.length ? selectedDayAppointments.map((appointment) => <div className="schedule-row" key={appointment.id}><span className="schedule-time">{appointment.time}</span><span className="schedule-line"><i/></span><div className="schedule-event"><strong>{appointment.clientName}</strong><span>{appointment.visitType}</span></div></div>) : <div className="schedule-empty">No visits scheduled for this day.</div>}</div>
        <div className="schedule-callout"><span>✦</span><div><strong>More room in your day?</strong><p>Patients can book open slots from your public page.</p><Link href="/book">See available times ↗</Link></div></div>
      </aside>
    </section>
    <div className="dashboard-footer"><span>Patient care, with a little more breathing room.</span><Link href="/notifications">View email activity →</Link></div>
  </div>;
}
