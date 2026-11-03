"use client";

import { useEffect, useMemo, useState } from "react";
import PageHeader from "@/components/PageHeader";
import { formatDate, listAppointments, type Appointment } from "@/services/clinicApi";

type ClientRecord = { name: string; email: string; phone: string; visits: Appointment[] };

export default function ClientsContainer() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [query, setQuery] = useState("");
  useEffect(() => { void listAppointments().then(setAppointments); }, []);
  const clients = useMemo(() => {
    const records = new Map<string, ClientRecord>();
    for (const appointment of appointments) {
      const record = records.get(appointment.email) ?? { name: appointment.clientName, email: appointment.email, phone: appointment.phone, visits: [] };
      record.visits.push(appointment);
      records.set(appointment.email, record);
    }
    return [...records.values()].filter((client) => `${client.name} ${client.email} ${client.phone}`.toLowerCase().includes(query.toLowerCase())).sort((a, b) => a.name.localeCompare(b.name));
  }, [appointments, query]);
  return <div className="page-content"><PageHeader eyebrow="PATIENT DIRECTORY" title="Patients" description="Patient contact details and appointment history in one place."/>
    <section className="content-card full-table-card"><div className="list-toolbar"><div><h2 className="toolbar-title">All patients <span>{clients.length}</span></h2><p className="toolbar-caption">Contact information is collected from booking requests.</p></div><label className="clinic-search"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search patients" aria-label="Search patients"/></label></div>
      <div className="table-scroll"><table className="clinic-table client-table"><thead><tr><th>PATIENT</th><th>CONTACT</th><th>VISITS</th><th>LAST APPOINTMENT</th></tr></thead><tbody>{clients.map((client) => { const last = [...client.visits].sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`))[0]; return <tr key={client.email}><td><div className="patient-cell"><span className="patient-avatar">{client.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span><span><strong>{client.name}</strong><small>Patient since {formatDate(client.visits[client.visits.length - 1].date, { month: "short", year: "numeric" })}</small></span></div></td><td><strong>{client.email}</strong><small>{client.phone}</small></td><td><span className="visit-count">{client.visits.length} visit{client.visits.length === 1 ? "" : "s"}</span></td><td><strong>{formatDate(last.date, { month: "short", day: "numeric", year: "numeric" })}</strong><small>{last.visitType}</small></td></tr>; })}{clients.length === 0 && <tr><td colSpan={4}><div className="table-empty"><span>♧</span><strong>No patients found</strong><small>Try another search.</small></div></td></tr>}</tbody></table></div>
      <div className="card-bottom"><span>{clients.length} patient records</span><span>Patients are grouped by email address.</span></div>
    </section>
  </div>;
}
