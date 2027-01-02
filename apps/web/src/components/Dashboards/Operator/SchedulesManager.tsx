"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  CalendarClock,
  MapPin,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  OperatorBadge,
  operatorInputClass,
  operatorLabelClass,
  operatorPanelClass,
  operatorPrimaryButtonClass,
  operatorSecondaryButtonClass,
  type OperatorTone,
} from "@/components/Dashboards/Operator/OperatorUi";
import {
  OPERATOR_SCHEDULE_CHANGES,
  OPERATOR_SCHEDULES,
  OPERATOR_TRAINS,
  type OperatorSchedule,
  type OperatorScheduleChange,
  type OperatorScheduleStatus,
  type OperatorStop,
} from "@/lib/operator-data";
import { cn } from "@/lib/utils";
import { showToast } from "@/lib/utils/toast";

const STATION_OPTIONS = [
  { code: "DAC", station: "Dhaka Kamalapur" },
  { code: "DA", station: "Dhaka Airport" },
  { code: "CML", station: "Cumilla" },
  { code: "CGP", station: "Chattogram" },
  { code: "BZL", station: "Bhairab Bazar" },
  { code: "SRM", station: "Srimangal" },
  { code: "SYL", station: "Sylhet" },
  { code: "FRI", station: "Faridpur" },
  { code: "JSH", station: "Jessore" },
  { code: "KHL", station: "Khulna" },
];

const STATUS_TONE: Record<OperatorScheduleStatus, OperatorTone> = {
  published: "emerald",
  pending_approval: "amber",
  draft: "slate",
};

const STATUS_LABEL: Record<OperatorScheduleStatus, string> = {
  published: "PUBLISHED",
  pending_approval: "PENDING_APPROVAL",
  draft: "DRAFT",
};

interface StopDraft {
  code: string;
  station: string;
  arrival: string;
  departure: string;
  dayOffset: string;
}

interface ScheduleDraft {
  id: string;
  trainId: string;
  trainName: string;
  trainNumber: string;
  serviceDate: string;
  platform: string;
  status: OperatorScheduleStatus;
  delayMinutes: string;
  note: string;
  stops: StopDraft[];
}

const toMinutes = (time: string) => {
  if (!/^\d{2}:\d{2}$/.test(time)) return null;
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

const formatServiceDate = (iso: string) => {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
};

const computeDuration = (stops: Pick<OperatorStop, "arrival" | "departure" | "dayOffset">[]) => {
  const first = stops[0];
  const last = stops[stops.length - 1];
  if (!first || !last) return "—";
  const start = toMinutes(first.departure ?? "");
  const end = toMinutes(last.arrival ?? "");
  if (start === null || end === null) return "—";
  let diff = end + (last.dayOffset ?? 0) * 1440 - (start + (first.dayOffset ?? 0) * 1440);
  if (diff < 0) diff += 24 * 60;
  return `${Math.floor(diff / 60)}h ${String(diff % 60).padStart(2, "0")}m`;
};

const scheduleToDraft = (schedule: OperatorSchedule): ScheduleDraft => ({
  id: schedule.id,
  trainId: schedule.trainId,
  trainName: schedule.trainName,
  trainNumber: schedule.trainNumber,
  serviceDate: schedule.serviceDate,
  platform: schedule.platform,
  status: schedule.status,
  delayMinutes: String(schedule.delayMinutes),
  note: schedule.note,
  stops: schedule.stops.map((stop) => ({
    code: stop.code,
    station: stop.station,
    arrival: stop.arrival ?? "",
    departure: stop.departure ?? "",
    dayOffset: String(stop.dayOffset ?? 0),
  })),
});

const createDraft = (schedule?: OperatorSchedule): ScheduleDraft => {
  if (schedule) return scheduleToDraft(schedule);
  const train = OPERATOR_TRAINS[0];
  return {
    id: "",
    trainId: train.id,
    trainName: train.name,
    trainNumber: train.number,
    serviceDate: "2026-12-07",
    platform: train.platform,
    status: "draft",
    delayMinutes: "0",
    note: "",
    stops: [
      {
        code: train.fromCode,
        station: `${train.fromCity} Kamalapur`,
        arrival: "",
        departure: train.departure,
        dayOffset: "0",
      },
      {
        code: train.toCode,
        station: train.toCity,
        arrival: train.arrival,
        departure: "",
        dayOffset: train.arrivalNextDay ? "1" : "0",
      },
    ],
  };
};

// Validates route order, unique stations, and stop timing before a save.
const validateSchedule = (
  draft: ScheduleDraft,
  trains: typeof OPERATOR_TRAINS,
  existing: OperatorSchedule[],
  isCreate: boolean
): string[] => {
  const errors: string[] = [];
  const train = trains.find((item) => item.id === draft.trainId);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.serviceDate)) {
    errors.push("Service date is required.");
  }
  if (isCreate) {
    const duplicate = existing.some(
      (schedule) => schedule.trainId === draft.trainId && schedule.serviceDate === draft.serviceDate
    );
    if (duplicate) errors.push("A schedule already exists for this train on that service date.");
  }
  const delay = Number(draft.delayMinutes);
  if (!Number.isInteger(delay) || delay < 0) {
    errors.push("Delay must be a non-negative whole number of minutes.");
  }
  if (draft.stops.length < 2) {
    errors.push("Route needs at least two stops.");
  }

  const seen = new Set<string>();
  draft.stops.forEach((stop, index) => {
    if (!stop.code) errors.push(`Stop #${index + 1}: station is required.`);
    if (seen.has(stop.code)) errors.push(`Stop #${index + 1}: duplicate station ${stop.code}.`);
    seen.add(stop.code);
  });

  if (train && draft.stops.length >= 2) {
    if (draft.stops[0].code !== train.fromCode) {
      errors.push(`First stop must be ${train.fromCity} (${train.fromCode}).`);
    }
    const last = draft.stops[draft.stops.length - 1];
    if (last.code !== train.toCode) {
      errors.push(`Last stop must be ${train.toCity} (${train.toCode}).`);
    }
  }

  let previousDeparture: number | null = null;
  draft.stops.forEach((stop, index) => {
    const isFirst = index === 0;
    const isLast = index === draft.stops.length - 1;
    const offset = Number(stop.dayOffset);
    if (!Number.isInteger(offset) || offset < 0) {
      errors.push(`Stop #${index + 1}: day offset must be 0 or greater.`);
    }
    const arrival = isFirst ? null : toMinutes(stop.arrival);
    const departure = isLast ? null : toMinutes(stop.departure);

    if (isFirst && departure === null) {
      errors.push("Origin stop needs a departure time (HH:MM).");
    }
    if (isLast && arrival === null) {
      errors.push("Terminus stop needs an arrival time (HH:MM).");
    }
    if (!isFirst && arrival === null) {
      errors.push(`Stop #${index + 1}: arrival time is required (HH:MM).`);
    }
    if (!isLast && departure === null) {
      errors.push(`Stop #${index + 1}: departure time is required (HH:MM).`);
    }
    if (arrival !== null && departure !== null && departure < arrival) {
      errors.push(`Stop #${index + 1}: departure cannot be earlier than arrival.`);
    }

    const safeOffset = Number.isInteger(offset) && offset >= 0 ? offset : 0;
    const arrivalAbs = arrival !== null ? arrival + safeOffset * 1440 : null;
    const departureAbs = departure !== null ? departure + safeOffset * 1440 : null;

    if (arrivalAbs !== null && previousDeparture !== null && arrivalAbs < previousDeparture) {
      errors.push(`Stop #${index + 1}: timing is earlier than the previous stop.`);
    }
    if (departureAbs !== null) previousDeparture = departureAbs;
    else if (arrivalAbs !== null) previousDeparture = arrivalAbs;
  });

  return errors;
};

// Client-side dispatch editor for the sample schedules and route stops.
export default function SchedulesManager() {
  const [schedules, setSchedules] = useState<OperatorSchedule[]>(OPERATOR_SCHEDULES);
  const [changes, setChanges] = useState<OperatorScheduleChange[]>(OPERATOR_SCHEDULE_CHANGES);
  const [selectedId, setSelectedId] = useState(OPERATOR_SCHEDULES[0].id);
  const [trainQuery, setTrainQuery] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [isCreate, setIsCreate] = useState(false);
  const [draft, setDraft] = useState<ScheduleDraft>(() => createDraft());
  const [errors, setErrors] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [stationQuery, setStationQuery] = useState("");

  const selected = schedules.find((schedule) => schedule.id === selectedId) ?? schedules[0];

  const filteredSchedules = useMemo(() => {
    const needle = trainQuery.trim().toLowerCase();
    if (!needle) return schedules;
    return schedules.filter((schedule) =>
      [schedule.trainName, schedule.trainNumber, schedule.fromCity, schedule.toCity, schedule.date]
        .join(" ")
        .toLowerCase()
        .includes(needle)
    );
  }, [schedules, trainQuery]);

  const selectedTrain = OPERATOR_TRAINS.find((train) => train.id === selected.trainId);

  const openEdit = (schedule: OperatorSchedule) => {
    setIsCreate(false);
    setDraft(scheduleToDraft(schedule));
    setErrors([]);
    setStationQuery("");
    setDialogOpen(true);
  };

  const openCreate = () => {
    setIsCreate(true);
    setDraft(createDraft());
    setErrors([]);
    setStationQuery("");
    setDialogOpen(true);
  };

  const updateDraft = <K extends keyof ScheduleDraft>(key: K, value: ScheduleDraft[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setErrors([]);
  };

  // Changing the train in create mode resets the route to that train's endpoints.
  const handleTrainChange = (trainId: string) => {
    const train = OPERATOR_TRAINS.find((item) => item.id === trainId);
    if (!train) return;
    setDraft((prev) => ({
      ...prev,
      trainId: train.id,
      trainName: train.name,
      trainNumber: train.number,
      platform: train.platform,
      stops: [
        {
          code: train.fromCode,
          station: `${train.fromCity} Kamalapur`,
          arrival: "",
          departure: train.departure,
          dayOffset: "0",
        },
        {
          code: train.toCode,
          station: train.toCity,
          arrival: train.arrival,
          departure: "",
          dayOffset: train.arrivalNextDay ? "1" : "0",
        },
      ],
    }));
    setErrors([]);
  };

  const updateStop = (index: number, key: keyof StopDraft, value: string) => {
    setDraft((prev) => ({
      ...prev,
      stops: prev.stops.map((stop, i) => {
        if (i !== index) return stop;
        if (key === "code") {
          const option = STATION_OPTIONS.find((station) => station.code === value);
          return { ...stop, code: value, station: option?.station ?? stop.station };
        }
        return { ...stop, [key]: value };
      }),
    }));
    setErrors([]);
  };

  const moveStop = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= draft.stops.length) return;
    setDraft((prev) => {
      const stops = [...prev.stops];
      [stops[index], stops[target]] = [stops[target], stops[index]];
      return { ...prev, stops };
    });
    setErrors([]);
  };

  const removeStop = (index: number) => {
    if (draft.stops.length <= 2) {
      showToast.warning("A route needs at least two stops.");
      return;
    }
    setDraft((prev) => ({ ...prev, stops: prev.stops.filter((_, i) => i !== index) }));
    setErrors([]);
  };

  const addStop = (option: { code: string; station: string }) => {
    if (draft.stops.some((stop) => stop.code === option.code)) {
      showToast.warning(`${option.code} is already on this route.`);
      return;
    }
    setDraft((prev) => {
      const stops = [...prev.stops];
      const insertAt = Math.max(1, stops.length - 1);
      stops.splice(insertAt, 0, {
        code: option.code,
        station: option.station,
        arrival: "",
        departure: "",
        dayOffset: stops[insertAt - 1]?.dayOffset ?? "0",
      });
      return { ...prev, stops };
    });
    setStationQuery("");
    setErrors([]);
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors = validateSchedule(draft, OPERATOR_TRAINS, schedules, isCreate);
    setErrors(nextErrors);
    if (nextErrors.length > 0) {
      showToast.error("Fix the route validation errors before saving.");
      return;
    }

    setIsSaving(true);
    window.setTimeout(() => {
      const stops: OperatorStop[] = draft.stops.map((stop, index) => ({
        sequence: index + 1,
        code: stop.code,
        station: stop.station,
        arrival: index === 0 ? undefined : stop.arrival,
        departure: index === draft.stops.length - 1 ? undefined : stop.departure,
        dayOffset: Number(stop.dayOffset) || 0,
      }));
      const departure = stops[0]?.departure ?? draft.stops[0].departure;
      const arrival = stops[stops.length - 1]?.arrival ?? draft.stops[stops.length - 1].arrival;
      const serviceDate = draft.serviceDate;
      const id =
        draft.id ||
        `SCH-${draft.trainNumber}-${serviceDate.replace(/-/g, "").slice(2)}`;
      const record: OperatorSchedule = {
        id,
        trainId: draft.trainId,
        trainName: draft.trainName,
        trainNumber: draft.trainNumber,
        date: formatServiceDate(serviceDate),
        serviceDate,
        fromCity: draft.stops[0].station.replace(" Kamalapur", ""),
        fromCode: draft.stops[0].code,
        toCity: draft.stops[draft.stops.length - 1].station.replace(" Kamalapur", ""),
        toCode: draft.stops[draft.stops.length - 1].code,
        departure,
        arrival,
        duration: computeDuration(stops),
        platform: draft.platform.trim() || "1",
        status: draft.status,
        delayMinutes: Number(draft.delayMinutes),
        note: draft.note.trim() || "No operational note recorded.",
        stops,
      };

      setSchedules((prev) =>
        isCreate ? [record, ...prev] : prev.map((item) => (item.id === record.id ? record : item))
      );
      setSelectedId(record.id);
      setIsSaving(false);
      setDialogOpen(false);
      showToast.success("Schedule saved in local demo state (not persisted).");
    }, 300);
  };

  // Marks a pending schedule change as applied in the local demo workflow.
  const publishChange = (change: OperatorScheduleChange) => {
    setChanges((prev) =>
      prev.map((item) =>
        item.id === change.id
          ? { ...item, status: "applied", impact: "Notice published locally · audit entry simulated." }
          : item
      )
    );
    setSchedules((prev) =>
      prev.map((schedule) =>
        schedule.id === change.scheduleId ? { ...schedule, status: "published" } : schedule
      )
    );
    showToast.success("Notice published in local demo state.");
  };

  const pendingChanges = changes.filter((change) => change.status === "pending_approval");
  const appliedChanges = changes.filter((change) => change.status === "applied");
  const unusedStations = STATION_OPTIONS.filter(
    (option) =>
      !draft.stops.some((stop) => stop.code === option.code) &&
      option.station.toLowerCase().includes(stationQuery.trim().toLowerCase())
  );

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-dark-primary/35 bg-dark-primary-container/60 px-2.5 py-0.5 font-mono text-mono-sm text-dark-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
            ASIA/DHAKA (GMT+6) · DISPATCH EDITOR · SAMPLE DATA
          </div>
          <h1 className="font-headline text-headline-md text-dark-on-surface">
            Schedule &amp; route stop editor
          </h1>
          <p className="mt-1 max-w-2xl font-body text-body-md text-dark-on-surface-variant text-pretty">
            Review sample schedules, edit intermediate stops with day offsets, and publish local
            departure updates.
          </p>
        </div>
        <button type="button" onClick={openCreate} className={operatorPrimaryButtonClass}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Create schedule
        </button>
      </div>

      <div
        role="note"
        className="rounded-xl border border-amber/35 bg-amber-container/45 px-4 py-2.5 font-body text-body-sm text-on-amber-container"
      >
        Demo dispatch editor — schedules and change notices update locally only. Approval
        notifications are simulated and nothing is sent to passengers.
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Schedule list */}
        <aside className="flex flex-col gap-3 lg:col-span-4">
          <label className="relative">
            <span className="sr-only">Search schedules</span>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-dark-on-surface-variant"
              aria-hidden="true"
            />
            <input
              value={trainQuery}
              onChange={(event) => setTrainQuery(event.target.value)}
              placeholder="Search train, route, or date…"
              className={cn(operatorInputClass, "pl-9")}
            />
          </label>

          <div className="flex flex-col gap-2.5">
            {filteredSchedules.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-dark-outline-variant bg-dark-surface/60 px-4 py-8 text-center">
                <p className="font-title text-title-md text-dark-on-surface">No schedules found</p>
                <p className="mt-1 font-body text-body-sm text-dark-on-surface-variant">
                  Try a different train or date.
                </p>
              </div>
            ) : (
              filteredSchedules.map((schedule) => {
                const active = schedule.id === selected.id;
                return (
                  <button
                    key={schedule.id}
                    type="button"
                    onClick={() => setSelectedId(schedule.id)}
                    aria-current={active ? "true" : undefined}
                    className={cn(
                      "flex w-full cursor-pointer flex-col gap-1.5 rounded-2xl border p-4 text-left transition-all duration-state-change",
                      active
                        ? "border-dark-primary/50 bg-gradient-to-r from-dark-primary/15 via-dark-primary/5 to-transparent shadow-[var(--surface-card-shadow)]"
                        : "border-dark-outline-variant/80 bg-dark-surface/75 hover:border-dark-primary/40"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-title text-title-md text-dark-on-surface">
                        {schedule.trainName} ({schedule.trainNumber})
                      </span>
                      <OperatorBadge tone={STATUS_TONE[schedule.status]}>
                        {STATUS_LABEL[schedule.status]}
                      </OperatorBadge>
                    </div>
                    <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                      {schedule.fromCode} → {schedule.toCode} · {schedule.date}
                    </span>
                    <span className="font-mono text-mono-sm text-dark-primary">
                      {schedule.departure} → {schedule.arrival} ({schedule.duration})
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Selected schedule detail + stops */}
        <div className="flex flex-col gap-5 lg:col-span-8">
          <section className={operatorPanelClass}>
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-dark-outline-variant/70 pb-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-title text-title-md text-dark-on-surface">
                    {selected.trainName} ({selected.trainNumber}) · {selected.fromCode} →{" "}
                    {selected.toCode}
                  </h2>
                  <OperatorBadge tone={STATUS_TONE[selected.status]}>
                    {STATUS_LABEL[selected.status]}
                  </OperatorBadge>
                </div>
                <p className="mt-1 font-mono text-mono-sm text-dark-on-surface-variant">
                  {selected.date} · {selected.departure} → {selected.arrival} ({selected.duration})
                </p>
                <p className="mt-1 font-body text-body-sm text-dark-on-surface-variant">
                  {selected.fromCity} → {selected.toCity} · Platform {selected.platform}
                  {selected.delayMinutes > 0 ? ` · +${selected.delayMinutes}m delay` : ""}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <OperatorBadge tone="cyan">PLATFORM {selected.platform}</OperatorBadge>
                <button
                  type="button"
                  onClick={() => openEdit(selected)}
                  className={operatorSecondaryButtonClass}
                >
                  Edit schedule
                </button>
              </div>
            </div>

            {/* Ordered stop timeline */}
            <ol className="mt-4 flex flex-col">
              {selected.stops.map((stop, index) => {
                const isLast = index === selected.stops.length - 1;
                return (
                  <li key={`${stop.sequence}-${stop.code}`} className="relative flex gap-3 pb-5 last:pb-0">
                    {!isLast ? (
                      <span
                        className="absolute top-8 left-[15px] h-[calc(100%-24px)] w-px bg-dark-outline-variant"
                        aria-hidden="true"
                      />
                    ) : null}
                    <span className="relative z-10 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-dark-primary/40 bg-dark-primary-container/70 font-mono text-mono-sm text-dark-primary">
                      {index + 1}
                    </span>
                    <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2 rounded-xl border border-dark-outline-variant/70 bg-dark-surface-container-low/70 px-3.5 py-2.5">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-mono-sm text-dark-primary">{stop.code}</span>
                          <span className="font-body text-body-md text-dark-on-surface">
                            {stop.station}
                          </span>
                          {(stop.dayOffset ?? 0) > 0 ? (
                            <OperatorBadge tone="slate">DAY +{stop.dayOffset}</OperatorBadge>
                          ) : null}
                        </div>
                        <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                          Stop #{index + 1}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 font-mono text-mono-sm">
                        {stop.arrival ? (
                          <span className="rounded-lg bg-dark-surface px-2 py-1 text-dark-on-surface">
                            Arr {stop.arrival}
                          </span>
                        ) : (
                          <span className="rounded-lg px-2 py-1 text-dark-on-surface-variant">
                            Origin
                          </span>
                        )}
                        {stop.departure ? (
                          <span className="rounded-lg bg-dark-primary/15 px-2 py-1 text-dark-primary">
                            Dep {stop.departure}
                          </span>
                        ) : (
                          <span className="rounded-lg px-2 py-1 text-dark-on-surface-variant">
                            Terminus
                          </span>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>

            {/* Linked coach inventory from the assigned train record */}
            {selectedTrain ? (
              <div className="mt-4 border-t border-dark-outline-variant/70 pt-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-title text-title-md text-dark-on-surface">
                    Linked coach &amp; seat inventory
                  </h3>
                  <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                    {selectedTrain.coaches.length} coaches · sample fleet snapshot
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {selectedTrain.coaches.map((coach) => (
                    <div
                      key={coach.code}
                      className="rounded-xl border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-2.5"
                    >
                      <p className="font-mono text-mono-sm text-dark-on-surface">
                        {coach.code} · {coach.label}
                      </p>
                      <p className="mt-0.5 font-mono text-mono-sm text-dark-on-surface-variant">
                        {coach.seats - coach.booked} / {coach.seats} free · {coach.booked} booked
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </section>

          {/* Schedule-change workflow */}
          <section className={operatorPanelClass}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dark-outline-variant/60 pb-3">
              <div>
                <h2 className="font-title text-title-md text-dark-on-surface">
                  Schedule-change workflow
                </h2>
                <p className="font-body text-body-sm text-dark-on-surface-variant">
                  Recounts affected bookings and simulates reminder recalculation after approval.
                </p>
              </div>
              <OperatorBadge tone={pendingChanges.length > 0 ? "amber" : "slate"}>
                {pendingChanges.length} PENDING APPROVAL
              </OperatorBadge>
            </div>

            <div className="mt-3 flex flex-col gap-2.5">
              {pendingChanges.length === 0 ? (
                <p className="rounded-xl border border-dashed border-dark-outline-variant px-3.5 py-4 text-center font-body text-body-sm text-dark-on-surface-variant">
                  No pending schedule changes.
                </p>
              ) : (
                pendingChanges.map((change) => (
                  <div
                    key={change.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber/35 bg-amber-container/25 p-3.5"
                  >
                    <div className="min-w-0">
                      <p className="font-body text-body-md text-dark-on-surface">{change.title}</p>
                      <p className="font-mono text-mono-sm text-dark-on-surface-variant">
                        {change.detail}
                      </p>
                      <p className="mt-0.5 font-body text-body-sm text-amber">{change.impact}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <OperatorBadge tone="amber">PENDING_APPROVAL</OperatorBadge>
                      <button
                        type="button"
                        onClick={() => publishChange(change)}
                        className={operatorPrimaryButtonClass}
                      >
                        Publish notice
                      </button>
                    </div>
                  </div>
                ))
              )}

              {appliedChanges.map((change) => (
                <div
                  key={change.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low/70 p-3.5"
                >
                  <div className="min-w-0">
                    <p className="font-body text-body-md text-dark-on-surface">{change.title}</p>
                    <p className="font-mono text-mono-sm text-dark-on-surface-variant">
                      {change.detail}
                    </p>
                    <p className="mt-0.5 font-body text-body-sm text-dark-on-surface-variant">
                      {change.impact}
                    </p>
                  </div>
                  <OperatorBadge tone="emerald">APPLIED</OperatorBadge>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Edit / create schedule dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-title text-title-md text-dark-on-surface">
              {isCreate ? "Create schedule & route" : `Edit schedule · ${draft.trainNumber}`}
            </DialogTitle>
            <DialogDescription className="font-body text-body-sm text-dark-on-surface-variant">
              Update service date, dispatch status, and ordered station stops. All changes stay
              local to this demo session.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} noValidate className="flex flex-col gap-4">
            {errors.length > 0 ? (
              <div
                role="alert"
                className="rounded-xl border border-dark-error/40 bg-dark-error-container/70 px-3.5 py-2.5"
              >
                <p className="font-label text-label-md text-dark-on-error-container">
                  Fix these before saving:
                </p>
                <ul className="mt-1 list-disc space-y-0.5 pl-4 font-body text-body-sm text-dark-on-error-container">
                  {errors.map((error) => (
                    <li key={error}>{error}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="sch-train" className={operatorLabelClass}>
                  Train &amp; route
                </label>
                {isCreate ? (
                  <select
                    id="sch-train"
                    value={draft.trainId}
                    onChange={(event) => handleTrainChange(event.target.value)}
                    className={operatorInputClass}
                  >
                    {OPERATOR_TRAINS.map((train) => (
                      <option key={train.id} value={train.id}>
                        {train.name} ({train.number}) · {train.fromCode} → {train.toCode}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="flex h-10 items-center rounded-xl border border-dark-outline-variant bg-dark-surface-container-low px-3 font-body text-body-md text-dark-on-surface-variant">
                    {draft.trainName} ({draft.trainNumber})
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="sch-date" className={operatorLabelClass}>
                  Service date
                </label>
                <input
                  id="sch-date"
                  type="date"
                  value={draft.serviceDate}
                  onChange={(event) => updateDraft("serviceDate", event.target.value)}
                  className={operatorInputClass}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="sch-platform" className={operatorLabelClass}>
                  Platform
                </label>
                <input
                  id="sch-platform"
                  value={draft.platform}
                  onChange={(event) => updateDraft("platform", event.target.value)}
                  placeholder="e.g. 3"
                  className={operatorInputClass}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="sch-status" className={operatorLabelClass}>
                  Status
                </label>
                <select
                  id="sch-status"
                  value={draft.status}
                  onChange={(event) =>
                    updateDraft("status", event.target.value as OperatorScheduleStatus)
                  }
                  className={operatorInputClass}
                >
                  <option value="published">PUBLISHED</option>
                  <option value="pending_approval">PENDING_APPROVAL</option>
                  <option value="draft">DRAFT</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="sch-delay" className={operatorLabelClass}>
                  Delay minutes
                </label>
                <input
                  id="sch-delay"
                  value={draft.delayMinutes}
                  onChange={(event) => updateDraft("delayMinutes", event.target.value)}
                  inputMode="numeric"
                  className={operatorInputClass}
                />
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-1">
                <span className={operatorLabelClass}>Computed journey</span>
                <p className="flex h-10 items-center rounded-xl border border-dark-outline-variant bg-dark-surface-container-low px-3 font-mono text-mono-md text-dark-primary">
                  {draft.stops[0]?.departure || "--:--"} →{" "}
                  {draft.stops[draft.stops.length - 1]?.arrival || "--:--"} (
                  {computeDuration(
                    draft.stops.map((stop) => ({
                      arrival: stop.arrival,
                      departure: stop.departure,
                      dayOffset: Number(stop.dayOffset) || 0,
                    }))
                  )}
                  )
                </p>
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label htmlFor="sch-note" className={operatorLabelClass}>
                  Operational note
                </label>
                <input
                  id="sch-note"
                  value={draft.note}
                  onChange={(event) => updateDraft("note", event.target.value)}
                  placeholder="Short dispatch note for affected bookings"
                  className={operatorInputClass}
                />
              </div>
            </div>

            {/* Route stop editor */}
            <div className="flex flex-col gap-2.5 border-t border-dark-outline-variant/70 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-mono text-mono-sm tracking-wider text-dark-on-surface-variant uppercase">
                  Ordered route stops
                </h3>
                <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                  {draft.stops.length} stops
                </span>
              </div>

              {draft.stops.map((stop, index) => {
                const isFirst = index === 0;
                const isLast = index === draft.stops.length - 1;
                return (
                  <div
                    key={index}
                    className="rounded-xl border border-dark-outline-variant bg-dark-surface-container-low p-3"
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="font-mono text-mono-sm text-dark-primary">
                        Stop #{index + 1}
                        {isFirst ? " · Origin" : isLast ? " · Terminus" : " · Intermediate"}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveStop(index, -1)}
                          disabled={isFirst}
                          aria-label={`Move stop ${index + 1} up`}
                          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-dark-outline-variant text-dark-on-surface-variant transition-colors hover:border-dark-primary/50 hover:text-dark-primary disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveStop(index, 1)}
                          disabled={isLast}
                          aria-label={`Move stop ${index + 1} down`}
                          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-dark-outline-variant text-dark-on-surface-variant transition-colors hover:border-dark-primary/50 hover:text-dark-primary disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeStop(index)}
                          disabled={draft.stops.length <= 2}
                          aria-label={`Remove stop ${index + 1}`}
                          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-dark-outline-variant text-dark-on-surface-variant transition-colors hover:border-dark-error/50 hover:text-dark-error disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                      <div className="col-span-2 flex flex-col gap-1 sm:col-span-1">
                        <label
                          htmlFor={`stop-${index}-station`}
                          className="font-mono text-[10px] text-dark-on-surface-variant uppercase"
                        >
                          Station
                        </label>
                        <select
                          id={`stop-${index}-station`}
                          value={stop.code}
                          onChange={(event) => updateStop(index, "code", event.target.value)}
                          className={operatorInputClass}
                        >
                          <option value="">Select…</option>
                          {STATION_OPTIONS.map((option) => (
                            <option key={option.code} value={option.code}>
                              {option.code} · {option.station}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor={`stop-${index}-arr`}
                          className="font-mono text-[10px] text-dark-on-surface-variant uppercase"
                        >
                          Arrival
                        </label>
                        <input
                          id={`stop-${index}-arr`}
                          type="time"
                          value={stop.arrival}
                          disabled={isFirst}
                          onChange={(event) => updateStop(index, "arrival", event.target.value)}
                          className={cn(operatorInputClass, isFirst && "opacity-45")}
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor={`stop-${index}-dep`}
                          className="font-mono text-[10px] text-dark-on-surface-variant uppercase"
                        >
                          Departure
                        </label>
                        <input
                          id={`stop-${index}-dep`}
                          type="time"
                          value={stop.departure}
                          disabled={isLast}
                          onChange={(event) => updateStop(index, "departure", event.target.value)}
                          className={cn(operatorInputClass, isLast && "opacity-45")}
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor={`stop-${index}-offset`}
                          className="font-mono text-[10px] text-dark-on-surface-variant uppercase"
                        >
                          Day offset
                        </label>
                        <input
                          id={`stop-${index}-offset`}
                          value={stop.dayOffset}
                          onChange={(event) => updateStop(index, "dayOffset", event.target.value)}
                          inputMode="numeric"
                          className={operatorInputClass}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Searchable selector for adding intermediate stops */}
              <div className="rounded-xl border border-dashed border-dark-outline-variant p-3">
                <label htmlFor="station-search" className={operatorLabelClass}>
                  Add intermediate stop
                </label>
                <div className="relative mt-1.5">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-dark-on-surface-variant"
                    aria-hidden="true"
                  />
                  <input
                    id="station-search"
                    value={stationQuery}
                    onChange={(event) => setStationQuery(event.target.value)}
                    placeholder="Search station name or code…"
                    className={cn(operatorInputClass, "pl-9")}
                  />
                </div>
                <div className="mt-2 flex max-h-36 flex-wrap gap-1.5 overflow-y-auto">
                  {unusedStations.length === 0 ? (
                    <span className="font-body text-body-sm text-dark-on-surface-variant">
                      No unused stations match.
                    </span>
                  ) : (
                    unusedStations.map((option) => (
                      <button
                        key={option.code}
                        type="button"
                        onClick={() => addStop(option)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-dark-outline-variant bg-dark-surface px-2.5 py-1 font-mono text-mono-sm text-dark-on-surface-variant transition-colors hover:border-dark-primary/50 hover:text-dark-primary"
                      >
                        <MapPin className="h-3 w-3" aria-hidden="true" />
                        {option.code} · {option.station}
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>

            <DialogFooter>
              <button
                type="button"
                onClick={() => setDialogOpen(false)}
                className={operatorSecondaryButtonClass}
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Cancel
              </button>
              <button type="submit" disabled={isSaving} className={operatorPrimaryButtonClass}>
                <CalendarClock className="h-4 w-4" aria-hidden="true" />
                {isSaving ? "Saving…" : isCreate ? "Create schedule" : "Save changes"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
