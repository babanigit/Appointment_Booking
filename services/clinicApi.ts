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
  providerId: string;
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

export type ClinicService = { id: string; name: string; duration: number; description: string; active: boolean };
export type ClinicProvider = { id: string; name: string; specialty: string; active: boolean };
export type ClinicSettings = {
  clinicName: string;
  brandName: string;
  tagline: string;
  phone: string;
  address: string;
  accentColor: string;
  openDays: number[];
  openTime: string;
  closeTime: string;
  slotInterval: number;
  services: ClinicService[];
  providers: ClinicProvider[];
};

const APPOINTMENTS_KEY = "slotly-clinic-appointments";
const EMAILS_KEY = "slotly-clinic-email-queue";
const SETTINGS_KEY = "slotly-clinic-settings";

export const defaultClinicSettings: ClinicSettings = {
  clinicName: "Willow Creek Clinic",
  brandName: "wellnest",
  tagline: "Thoughtful care, close to home.",
  phone: "(415) 555-0100",
  address: "248 Willow Creek Road, San Francisco, CA",
  accentColor: "#527f6d",
  openDays: [1, 2, 3, 4, 5],
  openTime: "09:00",
  closeTime: "17:00",
  slotInterval: 30,
  services: [
    { id: "general", name: "General consultation", duration: 30, description: "For new concerns, check-ups, or general care.", active: true },
    { id: "follow-up", name: "Follow-up visit", duration: 20, description: "A shorter visit to review your care plan.", active: true },
    { id: "new-patient", name: "New patient visit", duration: 45, description: "A longer first appointment to get to know you.", active: true },
  ],
  providers: [
    { id: "dr-carter", name: "Dr. Michelle Carter", specialty: "Family medicine", active: true },
    { id: "dr-lee", name: "Dr. Jordan Lee", specialty: "Primary care", active: true },
  ],
};

export function getAccentForeground(color: string) {
  const hex = color.replace("#", "");
  if (!/^[\da-f]{6}$/i.test(hex)) return "#ffffff";
  const [red, green, blue] = [0, 2, 4].map((index) => parseInt(hex.slice(index, index + 2), 16) / 255);
  const linear = [red, green, blue].map((channel) => channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4);
  const luminance = .2126 * linear[0] + .7152 * linear[1] + .0722 * linear[2];
  return luminance > .48 ? "#24322b" : "#ffffff";
}

function dateOffset(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function seedAppointments(): Appointment[] {
  const now = new Date().toISOString();
  return [
    { id: "apt-1001", clientName: "Olivia Rhye", email: "olivia.rhye@email.com", phone: "+1 (415) 555-0132", visitType: "General consultation", reason: "Annual check-up", date: dateOffset(0), time: "09:30", duration: 30, providerId: "dr-carter", status: "confirmed", createdAt: now },
    { id: "apt-1002", clientName: "Phoenix Baker", email: "phoenix.baker@email.com", phone: "+1 (415) 555-0184", visitType: "Follow-up visit", reason: "Review recent test results", date: dateOffset(0), time: "11:00", duration: 20, providerId: "dr-lee", status: "pending", createdAt: now },
    { id: "apt-1003", clientName: "Lana Steiner", email: "lana.steiner@email.com", phone: "+1 (415) 555-0167", visitType: "General consultation", reason: "Persistent headaches", date: dateOffset(0), time: "13:30", duration: 30, providerId: "dr-carter", status: "confirmed", createdAt: now },
    { id: "apt-1004", clientName: "Demi Wilkinson", email: "demi.wilkinson@email.com", phone: "+1 (415) 555-0116", visitType: "New patient visit", reason: "First visit", date: dateOffset(1), time: "10:00", duration: 45, providerId: "dr-lee", status: "pending", createdAt: now },
    { id: "apt-1005", clientName: "Candice Wu", email: "candice.wu@email.com", phone: "+1 (415) 555-0173", visitType: "Follow-up visit", reason: "Medication check-in", date: dateOffset(-2), time: "14:00", duration: 20, providerId: "dr-carter", status: "completed", createdAt: now },
    { id: "apt-1006", clientName: "Natali Craig", email: "natali.craig@email.com", phone: "+1 (415) 555-0154", visitType: "General consultation", reason: "Seasonal allergies", date: dateOffset(-1), time: "15:00", duration: 30, providerId: "dr-lee", status: "cancelled", createdAt: now },
  ];
}

function readAppointments(): Appointment[] {
  if (typeof window === "undefined") return [];
  const saved = localStorage.getItem(APPOINTMENTS_KEY);
  if (saved) {
    try { return (JSON.parse(saved) as Appointment[]).map((appointment) => ({ ...appointment, providerId: appointment.providerId ?? "dr-carter" })); } catch { localStorage.removeItem(APPOINTMENTS_KEY); }
  }
  const initial = seedAppointments();
  localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(initial));
  return initial;
}

function writeAppointments(appointments: Appointment[]) {
  localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(appointments));
  window.dispatchEvent(new Event("clinic-appointments-change"));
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
  const settings = await getClinicSettings();
  const service = settings.services.find((item) => item.active && item.name === input.visitType && item.duration === input.duration);
  if (!service) throw new Error("That appointment type is no longer available. Refresh and choose another service.");
  if (!settings.providers.some((provider) => provider.active && provider.id === input.providerId)) throw new Error("That clinician is no longer available. Refresh and choose another clinician.");
  if (input.date < dateOffset(0)) throw new Error("Choose a date from today onward.");
  const openWeekday = new Date(`${input.date}T12:00:00`).getDay();
  if (!settings.openDays.includes(openWeekday)) throw new Error("The clinic is closed on the selected day.");
  const [inputHour, inputMinute] = input.time.split(":").map(Number);
  const requestedStart = inputHour * 60 + inputMinute;
  const [openHour, openMinute] = settings.openTime.split(":").map(Number);
  const [closeHour, closeMinute] = settings.closeTime.split(":").map(Number);
  const opening = openHour * 60 + openMinute;
  const closing = closeHour * 60 + closeMinute;
  if (!Number.isFinite(requestedStart) || requestedStart < opening || requestedStart + input.duration > closing || (requestedStart - opening) % settings.slotInterval !== 0) {
    throw new Error("Choose an available time during clinic hours.");
  }
  const appointments = readAppointments();
  const start = (time: string) => {
    const [hour, minute] = time.split(":").map(Number);
    return hour * 60 + minute;
  };
  const conflict = appointments.some((appointment) => {
    if (appointment.date !== input.date || appointment.status === "cancelled" || appointment.providerId !== input.providerId) return false;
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

export async function updateClientDetails(email: string, clientName: string, phone: string): Promise<void> {
  const appointments = readAppointments();
  const matches = appointments.filter((appointment) => appointment.email.toLowerCase() === email.toLowerCase());
  if (!matches.length) throw new Error("Patient record not found.");
  writeAppointments(appointments.map((appointment) => appointment.email.toLowerCase() === email.toLowerCase() ? { ...appointment, clientName, phone } : appointment));
}

export async function getClinicSettings(): Promise<ClinicSettings> {
  if (typeof window === "undefined") return defaultClinicSettings;
  try {
    const saved = localStorage.getItem(SETTINGS_KEY);
    return saved ? { ...defaultClinicSettings, ...(JSON.parse(saved) as Partial<ClinicSettings>) } : defaultClinicSettings;
  } catch { return defaultClinicSettings; }
}

export async function saveClinicSettings(settings: ClinicSettings): Promise<void> {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  window.dispatchEvent(new Event("clinic-settings-change"));
}

export async function getAvailableSlots(date: string, duration = 30, providerId?: string): Promise<string[]> {
  const settings = await getClinicSettings();
  const parsedDate = new Date(`${date}T12:00:00`);
  if (!settings.openDays.includes(parsedDate.getDay())) return [];
  const toMinutes = (time: string) => { const [hour, minute] = time.split(":").map(Number); return hour * 60 + minute; };
  const open = toMinutes(settings.openTime);
  const close = toMinutes(settings.closeTime);
  const occupied = readAppointments().filter((appointment) => appointment.date === date && appointment.status !== "cancelled" && (!providerId || appointment.providerId === providerId)).map((appointment) => {
    const [hour, minute] = appointment.time.split(":").map(Number);
    const start = hour * 60 + minute;
    return { start, end: start + appointment.duration };
  });
  const slots: string[] = [];
  for (let minutes = open; minutes + duration <= close; minutes += Math.max(15, settings.slotInterval)) {
    const time = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
    const overlaps = occupied.some((appointment) => minutes < appointment.end && minutes + duration > appointment.start);
    if (!overlaps) slots.push(time);
  }
  return slots;
}

export async function getAvailableSlotCount(days = 7): Promise<number> {
  const settings = await getClinicSettings();
  const visitDuration = settings.services.find((service) => service.active)?.duration ?? 30;
  const providers = settings.providers.filter((provider) => provider.active);
  let total = 0;
  for (let offset = 0; offset < days; offset += 1) {
    const date = dateOffset(offset);
    const weekday = new Date(`${date}T12:00:00`).getDay();
    if (!settings.openDays.includes(weekday)) continue;
    for (const provider of providers) total += (await getAvailableSlots(date, visitDuration, provider.id)).length;
  }
  return total;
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
