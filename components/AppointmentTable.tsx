import type { Appointment } from "@/services/api/types";
import { formatDate, formatTime } from "@/services/api/formatters";
import StatusBadge from "@/components/StatusBadge";

export default function AppointmentTable({ appointments, actions, providerNames = {} }: { appointments: Appointment[]; actions?: (appointment: Appointment) => React.ReactNode; providerNames?: Record<string, string> }) {
  return <div className="table-scroll"><table className="clinic-table"><thead><tr><th>PATIENT</th><th>VISIT</th><th>DATE &amp; TIME</th><th>STATUS</th>{actions && <th><span className="sr-only">Actions</span></th>}</tr></thead><tbody>
    {appointments.map((appointment) => <tr key={appointment.id}><td><div className="patient-cell"><span className="patient-avatar">{appointment.clientName.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span><span><strong>{appointment.clientName}</strong><small>{appointment.email}</small></span></div></td><td><strong>{appointment.visitType}</strong><small>{providerNames[appointment.providerId] ?? "Clinician"} · {appointment.duration} min</small><small>{appointment.reason || "No visit notes"}</small></td><td><strong>{formatDate(appointment.date, { month: "short", day: "numeric", year: "numeric" })}</strong><small>{formatTime(appointment.time)}</small></td><td><StatusBadge status={appointment.status}/></td>{actions && <td><div className="row-actions">{actions(appointment)}</div></td>}</tr>)}
    {appointments.length === 0 && <tr><td colSpan={actions ? 5 : 4}><div className="table-empty"><span>◷</span><strong>No appointments here</strong><small>Appointments that match your selection will appear here.</small></div></td></tr>}
  </tbody></table></div>;
}
