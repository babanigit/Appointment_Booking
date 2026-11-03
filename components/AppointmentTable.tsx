import type { Appointment } from "@/services/clinicApi";
import { formatDate, formatTime } from "@/services/clinicApi";
import StatusBadge from "@/components/StatusBadge";

export default function AppointmentTable({ appointments, actions }: { appointments: Appointment[]; actions?: (appointment: Appointment) => React.ReactNode }) {
  return <div className="table-scroll"><table className="clinic-table"><thead><tr><th>PATIENT</th><th>VISIT</th><th>DATE &amp; TIME</th><th>STATUS</th>{actions && <th><span className="sr-only">Actions</span></th>}</tr></thead><tbody>
    {appointments.map((appointment) => <tr key={appointment.id}><td><div className="patient-cell"><span className="patient-avatar">{appointment.clientName.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span><span><strong>{appointment.clientName}</strong><small>{appointment.email}</small></span></div></td><td><strong>{appointment.visitType}</strong><small>{appointment.duration} min · {appointment.reason}</small></td><td><strong>{formatDate(appointment.date, { month: "short", day: "numeric", year: "numeric" })}</strong><small>{formatTime(appointment.time)}</small></td><td><StatusBadge status={appointment.status}/></td>{actions && <td><div className="row-actions">{actions(appointment)}</div></td>}</tr>)}
    {appointments.length === 0 && <tr><td colSpan={actions ? 5 : 4}><div className="table-empty"><span>◷</span><strong>No appointments here</strong><small>Appointments that match your selection will appear here.</small></div></td></tr>}
  </tbody></table></div>;
}
