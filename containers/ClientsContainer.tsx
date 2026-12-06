"use client";

import { useEffect, useMemo, useState } from "react";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import { listAppointments, updateClientDetails } from "@/services/api/appointments";
import { formatDate, formatTime } from "@/services/api/formatters";
import type { Appointment } from "@/services/api/types";

type ClientRecord = { name: string; email: string; phone: string; visits: Appointment[] };

export default function ClientsContainer() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [query, setQuery] = useState("");
  const [selectedEmail, setSelectedEmail] = useState("");
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(() => { void listAppointments().then(setAppointments).catch((caught: unknown) => setNotice(caught instanceof Error ? caught.message : "Could not load patient records.")); }, []);
  const clients = useMemo(() => {
    const records = new Map<string, ClientRecord>();
    for (const appointment of appointments) {
      const record = records.get(appointment.email) ?? { name: appointment.clientName, email: appointment.email, phone: appointment.phone, visits: [] };
      record.visits.push(appointment);
      records.set(appointment.email, record);
    }
    return [...records.values()].filter((client) => `${client.name} ${client.email} ${client.phone}`.toLowerCase().includes(query.toLowerCase())).sort((a, b) => a.name.localeCompare(b.name));
  }, [appointments, query]);
  const selectedClient = clients.find((client) => client.email === selectedEmail);
  const openDetails = (client: ClientRecord) => {
    setSelectedEmail(client.email);
    setEditName(client.name);
    setEditPhone(client.phone);
  };
  const saveDetails = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await updateClientDetails(selectedEmail, editName.trim(), editPhone.trim());
      setAppointments(await listAppointments());
      setSelectedEmail("");
      setNotice("Patient details updated across their appointment record.");
      window.setTimeout(() => setNotice(""), 3000);
    } catch (caught) {
      setNotice(caught instanceof Error ? caught.message : "Could not update patient details.");
    }
  };
  return <div className="page-content"><PageHeader eyebrow="PATIENT DIRECTORY" title="Patients" description="Patient contact details and appointment history in one place."/>
    {notice && <div className="inline-notice">✓ {notice}</div>}
    <section className="content-card full-table-card"><div className="list-toolbar"><div><h2 className="toolbar-title">All patients <span>{clients.length}</span></h2><p className="toolbar-caption">Contact information is collected from booking requests.</p></div><label className="clinic-search"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search patients" aria-label="Search patients"/></label></div>
      <div className="table-scroll"><table className="clinic-table client-table"><thead><tr><th>PATIENT</th><th>CONTACT</th><th>VISITS</th><th>LAST APPOINTMENT</th><th><span className="sr-only">Details</span></th></tr></thead><tbody>{clients.map((client) => { const last = [...client.visits].sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`))[0]; return <tr key={client.email}><td><div className="patient-cell"><span className="patient-avatar">{client.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span><span><strong>{client.name}</strong><small>Patient since {formatDate(client.visits[client.visits.length - 1].date, { month: "short", year: "numeric" })}</small></span></div></td><td><strong>{client.email}</strong><small>{client.phone}</small></td><td><span className="visit-count">{client.visits.length} visit{client.visits.length === 1 ? "" : "s"}</span></td><td><strong>{formatDate(last.date, { month: "short", day: "numeric", year: "numeric" })}</strong><small>{last.visitType}</small></td><td><button className="small-action approve-action" type="button" onClick={() => openDetails(client)}>View details</button></td></tr>; })}{clients.length === 0 && <tr><td colSpan={5}><div className="table-empty"><span>♧</span><strong>No patients found</strong><small>Try another search.</small></div></td></tr>}</tbody></table></div>
      <div className="card-bottom"><span>{clients.length} patient records</span><span>Patients are grouped by email address.</span></div>
    </section>
    {selectedClient && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedEmail(""); }}><section className="patient-modal" role="dialog" aria-modal="true" aria-labelledby="patient-dialog-title"><div className="patient-modal-head"><span className="patient-avatar patient-avatar-large">{selectedClient.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span><div><div className="page-eyebrow">PATIENT RECORD</div><h2 id="patient-dialog-title">{selectedClient.name}</h2><p>{selectedClient.visits.length} appointment{selectedClient.visits.length === 1 ? "" : "s"} on file</p></div><button className="patient-modal-close" type="button" aria-label="Close patient details" onClick={() => setSelectedEmail("")}>×</button></div><form onSubmit={(event) => void saveDetails(event)}><label className="setting-control"><span>Full name</span><input required value={editName} onChange={(event) => setEditName(event.target.value)}/></label><label className="setting-control"><span>Email address</span><input readOnly value={selectedClient.email}/></label><label className="setting-control"><span>Phone number</span><input type="tel" value={editPhone} onChange={(event) => setEditPhone(event.target.value)}/></label><div className="patient-history"><strong>Appointment history</strong>{[...selectedClient.visits].sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`)).map((appointment) => <div className="patient-history-row" key={appointment.id}><span><b>{formatDate(appointment.date, { month: "short", day: "numeric", year: "numeric" })}</b><small>{formatTime(appointment.time)} · {appointment.visitType}</small></span><StatusBadge status={appointment.status}/></div>)}</div><div className="patient-modal-actions"><button className="button button-secondary" type="button" onClick={() => setSelectedEmail("")}>Close</button><button className="button button-primary" type="submit">Save patient details</button></div></form></section></div>}
  </div>;
}
