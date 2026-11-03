export type AppointmentStatus = "pending" | "confirmed" | "cancelled" | "completed";

export type Appointment = {
  id: string;
  clientName: string;
  email: string;
  phone: string;
  visitType: string;
  reason: string;
  date: string;
  time: string;
  duration: number;
  status: AppointmentStatus;
  createdAt: string;
};

export type NewAppointment = Omit<Appointment, "id" | "status" | "createdAt">;

export type EmailNotification = {
  id: string;
  recipient: string;
  subject: string;
  appointmentId: string;
  createdAt: string;
  delivery: "Queued";
};

const APPOINTMENTS_KEY = "slotly-clinic-appointments";
const EMAILS_KEY = "slotly-clinic-email-queue";

function dateOffset(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function seedAppointments(): Appointment[] {
  const now = new Date().toISOString();
  return [
    { id: "apt-1001", clientName: "Olivia Rhye", email: "olivia.rhye@email.com", phone: "+1 (415) 555-0132", visitType: "General consultation", reason: "Annual check-up", date: dateOffset(0), time: "09:30", duration: 30, status: "confirmed", createdAt: now },
    { id: "apt-1002", clientName: "Phoenix Baker", email: "phoenix.baker@email.com", phone: "+1 (415) 555-0184", visitType: "Follow-up visit", reason: "Review recent test results", date: dateOffset(0), time: "11:00", duration: 20, status: "pending", createdAt: now },
    { id: "apt-1003", clientName: "Lana Steiner", email: "lana.steiner@email.com", phone: "+1 (415) 555-0167", visitType: "General consultation", reason: "Persistent headaches", date: dateOffset(0), time: "13:30", duration: 30, status: "confirmed", createdAt: now },
    { id: "apt-1004", clientName: "Demi Wilkinson", email: "demi.wilkinson@email.com", phone: "+1 (415) 555-0116", visitType: "New patient visit", reason: "First visit", date: dateOffset(1), time: "10:00", duration: 45, status: "pending", createdAt: now },
    { id: "apt-1005", clientName: "Candice Wu", email: "candice.wu@email.com", phone: "+1 (415) 555-0173", visitType: "Follow-up visit", reason: "Medication check-in", date: dateOffset(-2), time: "14:00", duration: 20, status: "completed", createdAt: now },
    { id: "apt-1006", clientName: "Natali Craig", email: "natali.craig@email.com", phone: "+1 (415) 555-0154", visitType: "General consultation", reason: "Seasonal allergies", date: dateOffset(-1), time: "15:00", duration: 30, status: "cancelled", createdAt: now },
  ];
}

function readAppointments(): Appointment[] {
  if (typeof window === "undefined") return [];
  const saved = localStorage.getItem(APPOINTMENTS_KEY);
  if (saved) {
    try { return JSON.parse(saved) as Appointment[]; } catch { localStorage.removeItem(APPOINTMENTS_KEY); }
  }
  const initial = seedAppointments();
  localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(initial));
  return initial;
}

function writeAppointments(appointments: Appointment[]) {
  localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(appointments));
}

function queueEmail(appointment: Appointment, kind: "requested" | "approved" | "cancelled") {
  const notifications = readNotifications();
  const subjects = {
    requested: "We received your appointment request",
    approved: "Your appointment is confirmed",
    cancelled: "Your appointment has been cancelled",
  };
  const notification: EmailNotification = {
    id: `email-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    recipient: appointment.email,
    subject: subjects[kind],
    appointmentId: appointment.id,
    createdAt: new Date().toISOString(),
    delivery: "Queued",
  };
  localStorage.setItem(EMAILS_KEY, JSON.stringify([notification, ...notifications]));
}

export async function listAppointments(): Promise<Appointment[]> {
  return readAppointments().sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
}

export async function createAppointment(input: NewAppointment): Promise<Appointment> {
  const appointments = readAppointments();
  const start = (time: string) => {
    const [hour, minute] = time.split(":").map(Number);
    return hour * 60 + minute;
  };
  const requestedStart = start(input.time);
  const conflict = appointments.some((appointment) => {
    if (appointment.date !== input.date || appointment.status === "cancelled") return false;
    const existingStart = start(appointment.time);
    return requestedStart < existingStart + appointment.duration && requestedStart + input.duration > existingStart;
  });
  if (conflict) throw new Error("That time was just booked. Please choose another slot.");
  const appointment: Appointment = { ...input, id: `apt-${Date.now()}`, status: "pending", createdAt: new Date().toISOString() };
  writeAppointments([appointment, ...appointments]);
  queueEmail(appointment, "requested");
  return appointment;
}

export async function updateAppointmentStatus(id: string, status: AppointmentStatus): Promise<Appointment> {
  const appointments = readAppointments();
  const target = appointments.find((appointment) => appointment.id === id);
  if (!target) throw new Error("Appointment not found.");
  const updated = { ...target, status };
  writeAppointments(appointments.map((appointment) => appointment.id === id ? updated : appointment));
  if (status === "confirmed") queueEmail(updated, "approved");
  if (status === "cancelled") queueEmail(updated, "cancelled");
  return updated;
}

export async function getAvailableSlots(date: string, duration = 30): Promise<string[]> {
  const occupied = readAppointments().filter((appointment) => appointment.date === date && appointment.status !== "cancelled").map((appointment) => {
    const [hour, minute] = appointment.time.split(":").map(Number);
    const start = hour * 60 + minute;
    return { start, end: start + appointment.duration };
  });
  const slots: string[] = [];
  for (let minutes = 9 * 60; minutes <= 16 * 60 + 30; minutes += 30) {
    const time = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
    const overlaps = occupied.some((appointment) => minutes < appointment.end && minutes + duration > appointment.start);
    if (minutes + duration <= 17 * 60 && !overlaps) slots.push(time);
  }
  return slots;
}

export async function listNotifications(): Promise<EmailNotification[]> {
  return readNotifications().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function readNotifications(): EmailNotification[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(EMAILS_KEY) ?? "[]") as EmailNotification[]; } catch { return []; }
}

export function formatDate(date: string, options: Intl.DateTimeFormatOptions = { weekday: "short", month: "short", day: "numeric" }) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", options);
}

export function formatTime(time: string) {
  const [hour, minute] = time.split(":").map(Number);
  return new Date(2000, 0, 1, hour, minute).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}
