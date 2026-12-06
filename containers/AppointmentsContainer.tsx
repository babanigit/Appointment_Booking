"use client";

import { useEffect, useMemo, useState } from "react";
import AppointmentTable from "@/components/AppointmentTable";
import PageHeader from "@/components/PageHeader";
import { listAppointments, updateAppointmentStatus } from "@/services/api/appointments";
import { defaultClinicSettings, getClinicSettings } from "@/services/api/clinic";
import type { Appointment, AppointmentStatus } from "@/services/api/types";

const filters = ["All", "Needs review", "Confirmed", "Cancelled"] as const;
type Filter = typeof filters[number];

export default function AppointmentsContainer() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [providerNames, setProviderNames] = useState<Record<string, string>>(() => Object.fromEntries(defaultClinicSettings.providers.map((provider) => [provider.id, provider.name])));
  const [filter, setFilter] = useState<Filter>("All");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(() => {
    void listAppointments().then(setAppointments).catch((caught: unknown) => setNotice(caught instanceof Error ? caught.message : "Could not load appointments."));
    void getClinicSettings().then((settings) => setProviderNames(Object.fromEntries(settings.providers.map((provider) => [provider.id, provider.name])))).catch((caught: unknown) => setNotice(caught instanceof Error ? caught.message : "Could not load clinic settings."));
  }, []);
  const visible = useMemo(() => appointments.filter((appointment) => {
    const matchesFilter = filter === "All" || (filter === "Needs review" ? appointment.status === "pending" : appointment.status === filter.toLowerCase());
    return matchesFilter && `${appointment.clientName} ${appointment.email} ${appointment.visitType} ${appointment.reason}`.toLowerCase().includes(query.toLowerCase());
  }), [appointments, filter, query]);
  const changeStatus = async (appointment: Appointment, status: AppointmentStatus) => {
    try {
      await updateAppointmentStatus(appointment.id, status);
      setAppointments(await listAppointments());
      setNotice(status === "confirmed" ? `Confirmation email queued for ${appointment.clientName}.` : status === "cancelled" ? `Cancellation email queued for ${appointment.clientName}.` : "Appointment marked as completed.");
    } catch (caught) {
      setNotice(caught instanceof Error ? caught.message : "Could not update appointment.");
    }
    window.setTimeout(() => setNotice(""), 3500);
  };
  return <div className="page-content"><PageHeader eyebrow="SCHEDULE MANAGEMENT" title="Appointments" description="Review requests and keep your clinic schedule up to date." action={<a className="button button-secondary" href="/book" target="_blank" rel="noreferrer">↗ Public booking page</a>}/>
    {notice && <div className="inline-notice">✓ {notice}</div>}
    <section className="content-card full-table-card"><div className="list-toolbar"><div className="filter-tabs">{filters.map((item) => <button type="button" key={item} className={filter === item ? "selected" : ""} onClick={() => setFilter(item)}>{item}<span>{item === "Needs review" ? appointments.filter((a) => a.status === "pending").length : item === "All" ? appointments.length : appointments.filter((a) => a.status === item.toLowerCase()).length}</span></button>)}</div><label className="clinic-search"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search patients or visit type" aria-label="Search appointments"/></label></div>
      <AppointmentTable appointments={visible} providerNames={providerNames} actions={(appointment) => <>{appointment.status === "pending" && <button className="small-action approve-action" type="button" onClick={() => void changeStatus(appointment, "confirmed")}>Approve</button>}{appointment.status === "confirmed" && <button className="small-action complete-action" type="button" onClick={() => void changeStatus(appointment, "completed")}>Complete</button>}{["pending", "confirmed"].includes(appointment.status) && <button className="small-action cancel-action" type="button" onClick={() => void changeStatus(appointment, "cancelled")}>Cancel</button>}</>}/>
      <div className="card-bottom"><span>{visible.length} appointment{visible.length === 1 ? "" : "s"}</span><span>Changes are saved in this browser.</span></div>
    </section>
  </div>;
}
