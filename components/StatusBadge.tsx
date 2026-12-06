import type { AppointmentStatus } from "@/services/api/types";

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
