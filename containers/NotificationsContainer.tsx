"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import { listNotifications } from "@/services/api/notifications";
import { formatDate, formatTime } from "@/services/api/formatters";
import type { EmailNotification } from "@/services/api/types";

export default function NotificationsContainer() {
  const [notifications, setNotifications] = useState<EmailNotification[]>([]);
  const [error, setError] = useState("");
  useEffect(() => { void listNotifications().then(setNotifications).catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not load email activity.")); }, []);
  return <div className="page-content"><PageHeader eyebrow="PATIENT COMMUNICATIONS" title="Email activity" description="A record of appointment emails queued for patients."/>
    {error && <div className="settings-error" role="alert">{error}</div>}
    <div className="notification-info"><span>✉</span><div><strong>Queued email notifications</strong><p>Notifications are read from the API after booking, approval, and cancellation actions.</p></div><span className="demo-pill">API QUEUE</span></div>
    <section className="content-card full-table-card"><div className="list-toolbar"><div><h2 className="toolbar-title">Recent email activity <span>{notifications.length}</span></h2><p className="toolbar-caption">Messages created by appointment updates.</p></div></div>
      <div className="table-scroll"><table className="clinic-table email-table"><thead><tr><th>RECIPIENT</th><th>SUBJECT</th><th>CREATED</th><th>DELIVERY</th></tr></thead><tbody>{notifications.map((item) => <tr key={item.id}><td><strong>{item.recipient}</strong><small>Appointment {item.appointmentId}</small></td><td><strong>{item.subject}</strong><small>Willow Creek Clinic</small></td><td><strong>{formatDate(item.createdAt.slice(0, 10), { month: "short", day: "numeric" })}</strong><small>{formatTime(item.createdAt.slice(11, 16))}</small></td><td><span className="status-badge status-pending"><i/>Queued</span></td></tr>)}{notifications.length === 0 && <tr><td colSpan={4}><div className="table-empty"><span>✉</span><strong>No email activity yet</strong><small>New booking requests will add email events here.</small></div></td></tr>}</tbody></table></div><div className="card-bottom"><span>{notifications.length} notification{notifications.length === 1 ? "" : "s"}</span><span>Delivery is not configured.</span></div>
    </section>
  </div>;
}
