import { apiRequest, unwrapList } from "@/services/api/http";
import type { Appointment, AppointmentStatus, NewAppointment } from "@/services/api/types";

export async function listAppointments(): Promise<Appointment[]> {
  const response = await apiRequest<unknown>("appointments");
  return unwrapList<unknown>(response, ["appointments"]).map(toAppointment)
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
}

export async function createAppointment(input: NewAppointment): Promise<Appointment> {
  const response = await apiRequest<unknown>("appointments", { method: "POST", body: JSON.stringify(input) });
  const appointment = toAppointment(response);
  notifyAppointmentsChanged();
  return appointment;
}

export async function updateAppointmentStatus(id: string, status: AppointmentStatus): Promise<Appointment> {
  const response = await apiRequest<unknown>(`appointments/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
  const appointment = toAppointment(response);
  notifyAppointmentsChanged();
  return appointment;
}

export function updateClientDetails(email: string, clientName: string, phone: string): Promise<void> {
  return apiRequest<void>("appointments/client-details", {
    method: "PATCH",
    body: JSON.stringify({ email, clientName, phone }),
  }).then(() => { notifyAppointmentsChanged(); });
}

export async function getAvailableSlots(date: string, duration = 30, providerId?: string): Promise<string[]> {
  const query = new URLSearchParams({ date, duration: String(duration) });
  if (providerId) query.set("providerId", providerId);
  const response = await apiRequest<unknown>(`appointments/available-slots?${query.toString()}`);
  if (Array.isArray(response) && response.every((slot) => typeof slot === "string")) return response;
  if (typeof response === "object" && response !== null) {
    const record = response as Record<string, unknown>;
    const slots = record.slots ?? record.availableSlots ?? record.availableTimes ?? record.data;
    if (Array.isArray(slots) && slots.every((slot) => typeof slot === "string")) return slots;
  }
  throw new Error("The API returned an unexpected available-slots response.");
}

function toAppointment(payload: unknown): Appointment {
  if (typeof payload !== "object" || payload === null) throw new Error("The API returned an unexpected appointment response.");
  const record = payload as Record<string, unknown>;
  const source = record.appointment ?? record.data ?? payload;
  if (typeof source !== "object" || source === null) throw new Error("The API returned an unexpected appointment response.");
  const appointment = source as Record<string, unknown>;
  const dateValue = String(appointment.date ?? "");
  const timeValue = String(appointment.time ?? "");
  const rawStatus = String(appointment.status ?? "pending").toLowerCase();
  const status: AppointmentStatus = ["pending", "confirmed", "cancelled", "completed"].includes(rawStatus) ? rawStatus as AppointmentStatus : "pending";
  return {
    id: String(appointment.id ?? ""),
    clientName: String(appointment.clientName ?? ""),
    email: String(appointment.email ?? ""),
    phone: String(appointment.phone ?? ""),
    visitType: String(appointment.visitType ?? ""),
    reason: String(appointment.reason ?? ""),
    date: dateValue.slice(0, 10),
    time: timeValue.includes("T") ? timeValue.slice(11, 16) : timeValue.slice(0, 5),
    duration: Number(appointment.duration ?? 30),
    providerId: String(appointment.providerId ?? ""),
    status,
    createdAt: String(appointment.createdAt ?? ""),
  };
}

function notifyAppointmentsChanged() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("clinic-appointments-change"));
}

export async function getAvailableSlotCount(days = 7): Promise<number> {
  const query = new URLSearchParams({ days: String(days) });
  const response = await apiRequest<unknown>(`appointments/available-slot-count?${query.toString()}`);
  if (typeof response === "number") return response;
  if (typeof response === "object" && response !== null) {
    const record = response as Record<string, unknown>;
    const count = record.count ?? record.availableSlotCount ?? record.data;
    if (typeof count === "number") return count;
  }
  throw new Error("The API returned an unexpected available-slot-count response.");
}
