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
