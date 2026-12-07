import { apiRequest } from "@/services/api/http";
import type { ClinicSettings } from "@/services/api/types";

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
    { id: "dr-Panchal", name: "Dr. Aniket Panchal", specialty: "Family medicine", active: true },
    { id: "dr-Pim", name: "Dr. Avinash Pimpalkar", specialty: "Primary care", active: true },
  ],
};

export async function getClinicSettings(): Promise<ClinicSettings> {
  const response = await apiRequest<unknown>("clinic/settings");
  if (typeof response !== "object" || response === null) throw new Error("The API returned an unexpected clinic settings response.");
  const record = response as Record<string, unknown>;
  const settings = record.settings ?? record.data ?? response;
  if (typeof settings !== "object" || settings === null || !("clinicName" in settings)) {
    throw new Error("Clinic settings did not include the expected clinicName field.");
  }
  return { ...defaultClinicSettings, ...(settings as Partial<ClinicSettings>) };
}

export function saveClinicSettings(settings: ClinicSettings): Promise<void> {
  return apiRequest<void>("clinic/settings", { method: "PUT", body: JSON.stringify(settings) })
    .then(() => { if (typeof window !== "undefined") window.dispatchEvent(new Event("clinic-settings-change")); });
}

export function getAccentForeground(color: string) {
  const hex = color.replace("#", "");
  if (!/^[\da-f]{6}$/i.test(hex)) return "#ffffff";
  const [red, green, blue] = [0, 2, 4].map((index) => parseInt(hex.slice(index, index + 2), 16) / 255);
  const linear = [red, green, blue].map((channel) => channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4);
  const luminance = .2126 * linear[0] + .7152 * linear[1] + .0722 * linear[2];
  return luminance > .48 ? "#24322b" : "#ffffff";
}
