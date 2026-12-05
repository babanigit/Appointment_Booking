import type { AppointmentStatus } from "@/services/clinicApi";

export default function StatusBadge({ status }: { status: AppointmentStatus }) {
  const labels: Record<AppointmentStatus, string> = {
    pending: "Needs review",
    confirmed: "Confirmed",
    cancelled: "Cancelled",
    completed: "Completed",
  };
  return (
    <span className={`status-badge status-${status}`}>
      <i />
      {labels[status]}
    </span>
  );
}
