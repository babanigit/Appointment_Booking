
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import AppointmentTable from "@/components/AppointmentTable";
import PageHeader from "@/components/PageHeader";

import {
  getAvailableSlotCount,
  listAppointments,
  updateAppointmentStatus,
} from "@/services/api/appointments";

import {
  defaultClinicSettings,
  getClinicSettings,
} from "@/services/api/clinic";

import { formatDate } from "@/services/api/formatters";
import type { Appointment } from "@/services/api/types";

type WeekDay = {
  key: string;
  weekday: string;
  day: number;
};

function todayString() {
  const now = new Date();

  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}

function generateWeekDays(): WeekDay[] {
  const now = new Date();

  return Array.from({ length: 7 }, (_, offset) => {
    const date = new Date(now);
    date.setDate(now.getDate() + offset);

    const key = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");

    return {
      key,
      weekday: date.toLocaleDateString("en-US", {
        weekday: "short",
      }),
      day: date.getDate(),
    };
  });
}

export default function DashboardContainer() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [availableSlots, setAvailableSlots] = useState(0);

  const [providerNames, setProviderNames] = useState<
    Record<string, string>
  >(() =>
    Object.fromEntries(
      defaultClinicSettings.providers.map((provider) => [
        provider.id,
        provider.name,
      ])
    )
  );

  const [today, setToday] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [weekDays, setWeekDays] = useState<WeekDay[]>([]);

  const [notice, setNotice] = useState("");

  // Initialize browser-dependent dates after mounting.
  useEffect(() => {
    const currentDate = todayString();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToday(currentDate);
    setSelectedDate(currentDate);
    setWeekDays(generateWeekDays());
  }, []);

  // Load dashboard data.
  useEffect(() => {
    let active = true;

    void listAppointments()
      .then((data) => {
        if (active) setAppointments(data);
      })
      .catch((caught: unknown) => {
        if (active) {
          setNotice(
            caught instanceof Error
              ? caught.message
              : "Could not load appointments."
          );
        }
      });

    void getAvailableSlotCount()
      .then((count) => {
        if (active) setAvailableSlots(count);
      })
      .catch((caught: unknown) => {
        if (active) {
          setNotice(
            caught instanceof Error
              ? caught.message
              : "Could not load availability."
          );
        }
      });

    void getClinicSettings()
      .then((settings) => {
        if (active) {
          setProviderNames(
            Object.fromEntries(
              settings.providers.map((provider) => [
                provider.id,
                provider.name,
              ])
            )
          );
        }
      })
      .catch((caught: unknown) => {
        if (active) {
          setNotice(
            caught instanceof Error
              ? caught.message
              : "Could not load clinic settings."
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  // Automatically clear notification messages.
  useEffect(() => {
    if (!notice) return;

    const timeout = window.setTimeout(() => {
      setNotice("");
    }, 3500);

    return () => window.clearTimeout(timeout);
  }, [notice]);

  const activeAppointments = appointments.filter((appointment) =>
    ["pending", "confirmed"].includes(appointment.status)
  );

  const todays = activeAppointments.filter(
    (appointment) => appointment.date === today
  );

  const upcoming = activeAppointments
    .filter((appointment) => appointment.date >= today)
    .slice(0, 5);

  const selectedDayAppointments = activeAppointments.filter(
    (appointment) => appointment.date === selectedDate
  );

  const calendarDays = weekDays.map((day) => ({
    ...day,
    hasAppointments: activeAppointments.some(
      (appointment) => appointment.date === day.key
    ),
  }));

  const pending = appointments.filter(
    (appointment) => appointment.status === "pending"
  ).length;

  const uniquePatients = new Set(
    appointments.map((item) => item.email)
  ).size;

  // Approve appointment.
  const confirm = async (appointment: Appointment) => {
    try {
      await updateAppointmentStatus(appointment.id, "confirmed");

      setAppointments(await listAppointments());

      setNotice(
        `Appointment for ${appointment.clientName} approved. Confirmation email queued.`
      );
    } catch (caught) {
      setNotice(
        caught instanceof Error
          ? caught.message
          : "Could not approve appointment."
      );
    }
  };

  return (
    <div className="page-content">
      <PageHeader
        eyebrow="YOUR CLINIC AT A GLANCE"
        title="Good morning, Aniket Panchal"
        description="A calmer view of the day ahead at Willow Creek Clinic."
        action={
          <Link className="button button-primary" href="/book">
            <span>＋</span> Preview booking page
          </Link>
        }
      />

      {notice && <div className="inline-notice">✓ {notice}</div>}

      <section className="metric-grid">
        <article className="metric-card">
          <div className="metric-label">
            Appointments today
            <span className="metric-icon lavender">▦</span>
          </div>

          <div className="metric-number">
            {todays.length.toString().padStart(2, "0")}
          </div>

          <small>
            {today
              ? formatDate(today, {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })
              : "Loading date..."}
          </small>

          <div className="metric-foot">
            <span className="metric-avatar">OR</span>
            <span className="metric-avatar">PB</span>
            <span className="metric-avatar">
              +{Math.max(todays.length - 2, 0)}
            </span>
            <span>on your schedule</span>
          </div>
        </article>

        <article className="metric-card">
          <div className="metric-label">
            Needs your review
            <span className="metric-icon amber">◷</span>
          </div>

          <div className="metric-number">
            {pending.toString().padStart(2, "0")}
          </div>

          <small>Appointment requests waiting</small>

          <div className="metric-bottom-link">
            <Link href="/appointments">
              Review requests <span>→</span>
            </Link>
          </div>
        </article>

        <article className="metric-card">
          <div className="metric-label">
            Patients this month
            <span className="metric-icon green">♧</span>
          </div>

          <div className="metric-number">
            {uniquePatients.toString().padStart(2, "0")}
          </div>

          <small>Unique patients in your clinic</small>

          <div className="metric-progress">
            <span style={{ width: "68%" }} />
          </div>

          <div className="metric-progress-label">
            <span>Monthly target</span>
            <strong>68%</strong>
          </div>
        </article>

        <article className="metric-card">
          <div className="metric-label">
            Available slots
            <span className="metric-icon blue">✳</span>
          </div>

          <div className="metric-number">{availableSlots}</div>

          <small>Across the next 7 days</small>

          <div className="availability-days">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>

          <div className="metric-bottom-link">
            <Link href="/book">
              View public booking page <span>↗</span>
            </Link>
          </div>
        </article>
      </section>

      <section className="dashboard-columns">
        <div className="content-card appointments-card">
          <div className="card-heading">
            <div>
              <h2>Upcoming appointments</h2>
              <p>Your next patient visits.</p>
            </div>

            <Link className="text-link" href="/appointments">
              See all <span>→</span>
            </Link>
          </div>

          <AppointmentTable
            appointments={upcoming}
            providerNames={providerNames}
            actions={(appointment) =>
              appointment.status === "pending" ? (
                <button
                  className="small-action approve-action"
                  onClick={() => void confirm(appointment)}
                  type="button"
                >
                  Approve
                </button>
              ) : (
                <span className="quiet-action">
                  {appointment.status === "confirmed" ? "Ready" : ""}
                </span>
              )
            }
          />

          <div className="card-bottom">
            <span>Showing {upcoming.length} upcoming visits</span>

            <Link href="/appointments">
              Manage schedule <span>→</span>
            </Link>
          </div>
        </div>

        <aside className="content-card day-card">
          <div className="card-heading">
            <div>
              <h2>Schedule</h2>

              <p>
                {selectedDate
                  ? formatDate(selectedDate, {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                    })
                  : "Loading date..."}
              </p>
            </div>

            {selectedDate === today && today && (
              <span className="today-marker">TODAY</span>
            )}
          </div>

          <div className="calendar-week-strip">
            {calendarDays.map((day) => (
              <button
                key={day.key}
                type="button"
                className={`week-day${
                  selectedDate === day.key ? " selected" : ""
                }`}
                onClick={() => setSelectedDate(day.key)}
              >
                <span>{day.weekday}</span>
                <strong>{day.day}</strong>
                <i
                  className={
                    day.hasAppointments ? "has-appointments" : ""
                  }
                />
              </button>
            ))}
          </div>

          <div className="schedule-list">
            {selectedDayAppointments.length ? (
              selectedDayAppointments.map((appointment) => (
                <div className="schedule-row" key={appointment.id}>
                  <span className="schedule-time">
                    {appointment.time}
                  </span>

                  <span className="schedule-line">
                    <i />
                  </span>

                  <div className="schedule-event">
                    <strong>{appointment.clientName}</strong>
                    <span>{appointment.visitType}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="schedule-empty">
                No visits scheduled for this day.
              </div>
            )}
          </div>

          <div className="schedule-callout">
            <span>✦</span>

            <div>
              <strong>More room in your day?</strong>

              <p>
                Patients can book open slots from your public page.
              </p>

              <Link href="/book">See available times ↗</Link>
            </div>
          </div>
        </aside>
      </section>

      <div className="dashboard-footer">
        <span>
          Patient care, with a little more breathing room.
        </span>

        <Link href="/notifications">
          View email activity →
        </Link>
      </div>
    </div>
  );
}
