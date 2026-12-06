"use client";

import { useEffect, useState } from "react";
import AppointmentTable from "@/components/AppointmentTable";
import PageHeader from "@/components/PageHeader";
import { listAppointments } from "@/services/api/appointments";
import type { Appointment } from "@/services/api/types";

export default function HistoryContainer() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [filter, setFilter] = useState<"all" | "completed" | "cancelled">("all");
  const [error, setError] = useState("");
  useEffect(() => { void listAppointments().then(setAppointments).catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load appointment history.")); }, []);
  const history = appointments.filter((appointment) => ["completed", "cancelled"].includes(appointment.status) && (filter === "all" || appointment.status === filter));
  const completed = appointments.filter((appointment) => appointment.status === "completed").length;
  const cancelled = appointments.filter((appointment) => appointment.status === "cancelled").length;
  return <div className="page-content"><PageHeader eyebrow="PAST VISITS" title="Appointment history" description="A clear record of completed and cancelled patient visits."/>
    {error && <div className="settings-error" role="alert">{error}</div>}
    <div className="history-summary"><div><span className="summary-icon green">✓</span><span><small>Completed visits</small><strong>{completed}</strong></span></div><div><span className="summary-icon gray">×</span><span><small>Cancelled visits</small><strong>{cancelled}</strong></span></div><div><span className="summary-icon lavender">◷</span><span><small>Total history</small><strong>{completed + cancelled}</strong></span></div></div>
    <section className="content-card full-table-card"><div className="list-toolbar"><div className="filter-tabs compact-tabs">{([["all", "All history"], ["completed", "Completed"], ["cancelled", "Cancelled"]] as const).map(([key, label]) => <button type="button" key={key} className={filter === key ? "selected" : ""} onClick={() => setFilter(key)}>{label}</button>)}</div><span className="history-note">Recent patient visits</span></div><AppointmentTable appointments={history}/><div className="card-bottom"><span>{history.length} past appointment{history.length === 1 ? "" : "s"}</span><span>History remains available for your records.</span></div></section>
  </div>;
}
