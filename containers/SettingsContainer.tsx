"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import DotnetApiTestPanel from "@/components/DotnetApiTestPanel";
import { defaultClinicSettings, getClinicSettings, saveClinicSettings } from "@/services/api/clinic";
import type { ClinicSettings } from "@/services/api/types";

const weekdayLabels = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function SettingsContainer() {
  const [settings, setSettings] = useState<ClinicSettings>(defaultClinicSettings);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    void getClinicSettings().then(setSettings).catch((caught: unknown) => {
      setError(caught instanceof Error ? caught.message : "Could not load clinic settings.");
    });
  }, []);
  const update = <K extends keyof ClinicSettings>(key: K, value: ClinicSettings[K]) => setSettings((current) => ({ ...current, [key]: value }));
  const updateService = (id: string, key: "name" | "description" | "duration" | "active", value: string | number | boolean) => update("services", settings.services.map((service) => service.id === id ? { ...service, [key]: value } : service));
  const updateProvider = (id: string, key: "name" | "specialty" | "active", value: string | boolean) => update("providers", settings.providers.map((provider) => provider.id === id ? { ...provider, [key]: value } : provider));
  const toggleDay = (day: number) => update("openDays", settings.openDays.includes(day) ? settings.openDays.filter((item) => item !== day) : [...settings.openDays, day].sort((a, b) => a - b));
  const addService = () => update("services", [...settings.services, { id: `service-${Date.now()}`, name: "New appointment", duration: 30, description: "Add a short description for patients.", active: true }]);
  const addProvider = () => update("providers", [...settings.providers, { id: `provider-${Date.now()}`, name: "New clinician", specialty: "Primary care", active: true }]);
  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (!settings.openDays.length) { setError("Select at least one working day."); return; }
    if (settings.openTime >= settings.closeTime) { setError("Closing time must be later than opening time."); return; }
    if (!settings.services.some((service) => service.active)) { setError("Keep at least one appointment type bookable."); return; }
    if (!settings.providers.some((provider) => provider.active)) { setError("Keep at least one clinician bookable."); return; }
    setSaving(true);
    try {
      await saveClinicSettings(settings);
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2800);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save clinic settings.");
    } finally {
      setSaving(false);
    }
  };
  const reset = async () => {
    setSettings(defaultClinicSettings);
    try {
      await saveClinicSettings(defaultClinicSettings);
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2800);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not restore clinic settings.");
    }
  };
  return <div className="page-content settings-content">
    <PageHeader eyebrow="PERSONALIZE YOUR WORKSPACE" title="Clinic settings" description="Set the details patients see and the schedule your team works." action={<button className="button button-primary save-settings" type="submit" form="clinic-settings-form" disabled={saving}><span>✓</span>{saving ? "Saving…" : saved ? "Saved" : "Save changes"}</button>} />
    {saved && <div className="inline-notice">✓ Settings saved. Your booking page has been updated.</div>}
    {error && <div className="settings-error">{error}</div>}
    <DotnetApiTestPanel />
    <form id="clinic-settings-form" onSubmit={(event) => void save(event)}>
      <section className="settings-section"><div className="settings-section-intro"><span className="settings-index">01</span><div><h2>Clinic profile</h2><p>These details appear on your public booking page.</p></div></div><div className="settings-panel"><div className="settings-brand-preview" style={{ "--accent": settings.accentColor } as React.CSSProperties}><span className="preview-mark">✳</span><span><strong>{settings.brandName || "your clinic"}<i>.</i></strong><small>{settings.clinicName}</small></span><span className="preview-page-label">BOOKING PAGE PREVIEW</span></div><div className="settings-fields two-col"><label className="setting-control"><span>Clinic name</span><input required value={settings.clinicName} onChange={(event) => update("clinicName", event.target.value)} placeholder="Willow Creek Clinic"/></label><label className="setting-control"><span>Brand name</span><input required value={settings.brandName} onChange={(event) => update("brandName", event.target.value)} placeholder="wellnest"/></label><label className="setting-control span-two"><span>Tagline</span><input value={settings.tagline} onChange={(event) => update("tagline", event.target.value)} placeholder="Thoughtful care, close to home."/></label><label className="setting-control"><span>Phone</span><input type="tel" value={settings.phone} onChange={(event) => update("phone", event.target.value)} placeholder="(415) 555-0100"/></label><label className="setting-control"><span>Clinic address</span><input value={settings.address} onChange={(event) => update("address", event.target.value)} placeholder="248 Willow Creek Road"/></label><label className="setting-control color-control"><span>Brand color</span><span className="color-input-wrap"><input type="color" value={settings.accentColor} onChange={(event) => update("accentColor", event.target.value)}/><code>{settings.accentColor.toUpperCase()}</code></span></label></div></div></section>

      <section className="settings-section"><div className="settings-section-intro"><span className="settings-index">02</span><div><h2>Availability</h2><p>Control the days and hours that patients can request visits.</p></div></div><div className="settings-panel"><div className="setting-subheading"><strong>Working days</strong><span>Patients only see times on open days.</span></div><div className="weekday-selector">{weekdayLabels.map((label, day) => <label key={label} className={settings.openDays.includes(day) ? "checked" : ""}><input type="checkbox" checked={settings.openDays.includes(day)} onChange={() => toggleDay(day)}/><span>{label.slice(0, 3)}</span></label>)}</div><div className="settings-fields three-col hours-fields"><label className="setting-control"><span>Opening time</span><input type="time" required value={settings.openTime} onChange={(event) => update("openTime", event.target.value)}/></label><label className="setting-control"><span>Closing time</span><input type="time" required value={settings.closeTime} onChange={(event) => update("closeTime", event.target.value)}/></label><label className="setting-control"><span>Slot increments</span><select value={settings.slotInterval} onChange={(event) => update("slotInterval", Number(event.target.value))}><option value={15}>15 minutes</option><option value={30}>30 minutes</option><option value={60}>60 minutes</option></select></label></div><div className="settings-hint">Appointments are offered in {settings.slotInterval}-minute increments. Visit duration is also used to prevent overlapping bookings.</div></div></section>

      <section className="settings-section"><div className="settings-section-intro"><span className="settings-index">03</span><div><h2>Appointment types</h2><p>Choose the services and visit lengths patients can book.</p></div></div><div className="settings-panel list-settings-panel"><div className="setting-subheading"><strong>Services</strong><button type="button" className="settings-add" onClick={addService}>＋ Add service</button></div>{settings.services.map((service) => <div className={`editable-row${service.active ? "" : " inactive"}`} key={service.id}><span className="editable-service-icon">✳</span><div className="editable-inputs"><label className="setting-control"><span>Service name</span><input required value={service.name} onChange={(event) => updateService(service.id, "name", event.target.value)}/></label><label className="setting-control"><span>Patient description</span><input value={service.description} onChange={(event) => updateService(service.id, "description", event.target.value)}/></label></div><label className="setting-control duration-control"><span>Duration</span><select value={service.duration} onChange={(event) => updateService(service.id, "duration", Number(event.target.value))}><option value={15}>15 min</option><option value={20}>20 min</option><option value={30}>30 min</option><option value={45}>45 min</option><option value={60}>60 min</option><option value={90}>90 min</option></select></label><label className="active-toggle"><input type="checkbox" checked={service.active} onChange={(event) => updateService(service.id, "active", event.target.checked)}/><span>{service.active ? "Active" : "Hidden"}</span></label></div>)}</div></section>

      <section className="settings-section"><div className="settings-section-intro"><span className="settings-index">04</span><div><h2>Care team</h2><p>Manage the clinicians patients can book with.</p></div></div><div className="settings-panel list-settings-panel"><div className="setting-subheading"><strong>Clinicians</strong><button type="button" className="settings-add" onClick={addProvider}>＋ Add clinician</button></div>{settings.providers.map((provider) => <div className={`editable-row provider-row${provider.active ? "" : " inactive"}`} key={provider.id}><span className="provider-initials">{provider.name.split(" ").map((part) => part[0]).slice(-2).join("").toUpperCase()}</span><div className="editable-inputs"><label className="setting-control"><span>Clinician name</span><input required value={provider.name} onChange={(event) => updateProvider(provider.id, "name", event.target.value)}/></label><label className="setting-control"><span>Specialty</span><input value={provider.specialty} onChange={(event) => updateProvider(provider.id, "specialty", event.target.value)}/></label></div><label className="active-toggle"><input type="checkbox" checked={provider.active} onChange={(event) => updateProvider(provider.id, "active", event.target.checked)}/><span>{provider.active ? "Bookable" : "Hidden"}</span></label></div>)}</div></section>
    </form>
    <div className="settings-bottom-actions"><button type="button" className="settings-reset" onClick={() => void reset()}>Restore example clinic settings</button><button className="button button-primary" type="submit" form="clinic-settings-form" disabled={saving}>{saved ? "✓ Saved" : "Save changes"}</button></div>
  </div>;
}
