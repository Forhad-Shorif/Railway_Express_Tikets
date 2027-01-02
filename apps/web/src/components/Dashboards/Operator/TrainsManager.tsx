"use client";

import React, { useMemo, useState } from "react";
import {
  Plus,
  Search,
  TrainFront,
  Trash2,
  PencilLine,
  X,
  RotateCcw,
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
import { OPERATOR_TRAINS, type OperatorTrain, type OperatorTrainStatus } from "@/lib/operator-data";
import { cn } from "@/lib/utils";
import { showToast } from "@/lib/utils/toast";

const STATIONS = [
  { city: "Dhaka", code: "DAC" },
  { city: "Chattogram", code: "CGP" },
  { city: "Sylhet", code: "SYL" },
  { city: "Khulna", code: "KHL" },
  { city: "Rajshahi", code: "RJH" },
] as const;

const TRAIN_TYPES = ["Intercity Express", "Intercity", "Night Intercity", "Non-Stop Express", "Commuter"];
const TRAIN_CATEGORIES = ["Express", "Mail", "Local", "Shuttle"];
const COACH_TYPES = [
  "Snigdha",
  "AC Seat",
  "AC Berth",
  "Shovon Chair",
  "First Class Seat",
  "First Class Berth",
  "Shovon",
  "Sulov",
];

const STATUS_TONE: Record<OperatorTrainStatus, OperatorTone> = {
  active: "emerald",
  maintenance: "amber",
  draft: "slate",
};

const STATUS_LABEL: Record<OperatorTrainStatus, string> = {
  active: "ACTIVE",
  maintenance: "MAINTENANCE",
  draft: "DRAFT",
};

type StatusFilter = "all" | OperatorTrainStatus;

const STATUS_FILTERS: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "All trains" },
  { id: "active", label: "Active" },
  { id: "maintenance", label: "Maintenance" },
  { id: "draft", label: "Draft" },
];

interface CoachDraft {
  code: string;
  label: string;
  seats: string;
  booked: number;
}

interface TrainDraft {
  name: string;
  number: string;
  type: string;
  category: string;
  status: OperatorTrainStatus;
  fromCity: string;
  toCity: string;
  distanceKm: string;
  departure: string;
  arrival: string;
  platform: string;
  arrivalNextDay: boolean;
  coaches: CoachDraft[];
}

const emptyTrainDraft = (): TrainDraft => ({
  name: "",
  number: "",
  type: "Intercity",
  category: "Express",
  status: "draft",
  fromCity: "Dhaka",
  toCity: "Chattogram",
  distanceKm: "320",
  departure: "07:00",
  arrival: "12:15",
  platform: "1",
  arrivalNextDay: false,
  coaches: [{ code: "KA", label: "Snigdha", seats: "60", booked: 0 }],
});

// Converts a stored train record into the editable string-based form draft.
const trainToDraft = (train: OperatorTrain): TrainDraft => ({
  name: train.name,
  number: train.number,
  type: train.type,
  category: train.category,
  status: train.status,
  fromCity: train.fromCity,
  toCity: train.toCity,
  distanceKm: String(train.distanceKm),
  departure: train.departure,
  arrival: train.arrival,
  platform: train.platform,
  arrivalNextDay: Boolean(train.arrivalNextDay),
  coaches: train.coaches.map((coach) => ({
    code: coach.code,
    label: coach.label,
    seats: String(coach.seats),
    booked: coach.booked,
  })),
});

const stationCode = (city: string) => STATIONS.find((station) => station.city === city)?.code ?? "---";

// Computes a compact "Xh Ym" duration from HH:MM values, wrapping overnight arrivals.
const calculateDuration = (departure: string, arrival: string, arrivalNextDay: boolean) => {
  const [depH, depM] = departure.split(":").map(Number);
  const [arrH, arrM] = arrival.split(":").map(Number);
  if ([depH, depM, arrH, arrM].some((part) => Number.isNaN(part))) return "—";

  let minutes = arrH * 60 + arrM - (depH * 60 + depM);
  if (arrivalNextDay || minutes < 0) minutes += 24 * 60;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${String(mins).padStart(2, "0")}m`;
};

const validateDraft = (draft: TrainDraft, trains: OperatorTrain[], editingId: string | null) => {
  const errors: Record<string, string> = {};
  const name = draft.name.trim();
  const number = draft.number.trim();
  const distance = Number(draft.distanceKm);

  if (!name) errors.name = "Train name is required.";
  if (!number) {
    errors.number = "Train number / code is required.";
  } else if (trains.some((train) => train.number === number && train.id !== editingId)) {
    errors.number = `Train number ${number} already exists.`;
  }
  if (draft.fromCity === draft.toCity) errors.toCity = "Destination must differ from origin.";
  if (!Number.isInteger(distance) || distance <= 0) {
    errors.distanceKm = "Distance must be a positive whole number.";
  }
  if (!/^\d{2}:\d{2}$/.test(draft.departure)) errors.departure = "Use HH:MM format.";
  if (!/^\d{2}:\d{2}$/.test(draft.arrival)) errors.arrival = "Use HH:MM format.";

  if (draft.coaches.length === 0) {
    errors.coaches = "Add at least one coach.";
  }
  draft.coaches.forEach((coach, index) => {
    const code = coach.code.trim().toUpperCase();
    const seats = Number(coach.seats);
    if (!code) errors[`coach-${index}-code`] = "Code required.";
    if (!Number.isInteger(seats) || seats <= 0) {
      errors[`coach-${index}-seats`] = "Positive integer required.";
    }
    if (coach.booked > seats) errors[`coach-${index}-seats`] = "Seats below booked count.";
  });

  return errors;
};

// Client-side sample train roster with local create, edit, and delete interactions.
export default function TrainsManager() {
  const [trains, setTrains] = useState<OperatorTrain[]>(OPERATOR_TRAINS);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [draft, setDraft] = useState<TrainDraft>(emptyTrainDraft);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<OperatorTrain | null>(null);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return trains.filter((train) => {
      const statusMatch = statusFilter === "all" || train.status === statusFilter;
      const queryMatch =
        !needle ||
        [train.name, train.number, train.fromCity, train.toCity, train.type]
          .join(" ")
          .toLowerCase()
          .includes(needle);
      return statusMatch && queryMatch;
    });
  }, [trains, query, statusFilter]);

  const statusCounts = useMemo(
    () => ({
      all: trains.length,
      active: trains.filter((train) => train.status === "active").length,
      maintenance: trains.filter((train) => train.status === "maintenance").length,
      draft: trains.filter((train) => train.status === "draft").length,
    }),
    [trains]
  );

  const openCreate = () => {
    setEditingId(null);
    setDraft(emptyTrainDraft());
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (train: OperatorTrain) => {
    setEditingId(train.id);
    setDraft(trainToDraft(train));
    setErrors({});
    setFormOpen(true);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const updateDraft = <K extends keyof TrainDraft>(key: K, value: TrainDraft[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key as string]) return prev;
      const next = { ...prev };
      delete next[key as string];
      return next;
    });
  };

  const updateCoach = (index: number, key: keyof CoachDraft, value: string) => {
    setDraft((prev) => ({
      ...prev,
      coaches: prev.coaches.map((coach, i) => (i === index ? { ...coach, [key]: value } : coach)),
    }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[`coach-${index}-code`];
      delete next[`coach-${index}-seats`];
      return next;
    });
  };

  const addCoach = () => {
    setDraft((prev) => ({
      ...prev,
      coaches: [...prev.coaches, { code: "", label: "Shovon Chair", seats: "80", booked: 0 }],
    }));
  };

  const removeCoach = (index: number) => {
    setDraft((prev) => ({ ...prev, coaches: prev.coaches.filter((_, i) => i !== index) }));
    setErrors({});
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors = validateDraft(draft, trains, editingId);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      showToast.error("Please fix the highlighted fields.");
      return;
    }

    setIsSaving(true);
    // Local demo save mirrors pending-button state without calling an API.
    window.setTimeout(() => {
      const fromCode = stationCode(draft.fromCity);
      const toCode = stationCode(draft.toCity);
      const coaches = draft.coaches.map((coach) => ({
        code: coach.code.trim().toUpperCase(),
        label: coach.label,
        seats: Number(coach.seats),
        booked: coach.booked,
      }));
      const id = editingId ?? draft.number.trim();
      const record: OperatorTrain = {
        id,
        name: draft.name.trim(),
        number: draft.number.trim(),
        type: draft.type,
        category: draft.category,
        status: draft.status,
        fromCity: draft.fromCity,
        fromCode,
        toCity: draft.toCity,
        toCode,
        distanceKm: Number(draft.distanceKm),
        departure: draft.departure,
        arrival: draft.arrival,
        arrivalNextDay: draft.arrivalNextDay,
        duration: calculateDuration(draft.departure, draft.arrival, draft.arrivalNextDay),
        platform: draft.platform.trim() || "1",
        coaches,
        updatedAt: "Just now · local demo",
      };

      setTrains((prev) =>
        editingId ? prev.map((train) => (train.id === editingId ? record : train)) : [record, ...prev]
      );
      setIsSaving(false);
      setFormOpen(false);
      setEditingId(null);
      showToast.success("Train saved in local demo state (not persisted).");
    }, 300);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setTrains((prev) => prev.filter((train) => train.id !== deleteTarget.id));
    if (editingId === deleteTarget.id) {
      setFormOpen(false);
      setEditingId(null);
    }
    showToast.info(`${deleteTarget.name} removed from the local demo roster.`);
    setDeleteTarget(null);
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-dark-primary/35 bg-dark-primary-container/60 px-2.5 py-0.5 font-mono text-mono-sm text-dark-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
            FLEET TELEMETRY · {trains.length} ASSIGNED TRAINS
          </div>
          <h1 className="font-headline text-headline-md text-dark-on-surface">
            Train &amp; coach management
          </h1>
          <p className="mt-1 max-w-2xl font-body text-body-md text-dark-on-surface-variant text-pretty">
            Review assigned rolling stock, update coach capacity, and stage new trains locally.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="hidden font-mono text-mono-sm text-dark-on-surface-variant md:inline">
            Master capacity edits preserve existing schedules
          </span>
          <button type="button" onClick={openCreate} className={operatorPrimaryButtonClass}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Post new train
          </button>
        </div>
      </div>

      <div
        role="note"
        className="rounded-xl border border-amber/35 bg-amber-container/45 px-4 py-2.5 font-body text-body-sm text-on-amber-container"
      >
        Demo fleet roster — changes stay in this browser tab until an operator trains API is
        connected.
      </div>

      {/* Create / edit form panel */}
      {formOpen ? (
        <form
          onSubmit={handleSave}
          noValidate
          className={cn(operatorPanelClass, "flex flex-col gap-5")}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dark-outline-variant/70 pb-4">
            <div>
              <div className="mb-1 flex items-center gap-2">
                <PencilLine className="h-4 w-4 text-dark-primary" aria-hidden="true" />
                <h2 className="font-title text-title-md text-dark-on-surface">
                  {editingId ? `Edit train · ${editingId}` : "Post new train"}
                </h2>
              </div>
              <p className="font-body text-body-sm text-dark-on-surface-variant">
                {editingId
                  ? "Update schedule metadata, coach layout, and operating status."
                  : "Fill in the train, route, and coach details to add it to the sample roster."}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {editingId ? (
                <button
                  type="button"
                  onClick={openCreate}
                  className={operatorSecondaryButtonClass}
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear / New
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  setFormOpen(false);
                  setEditingId(null);
                  setErrors({});
                }}
                className={operatorSecondaryButtonClass}
                aria-label="Close form"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Cancel
              </button>
            </div>
          </div>

          {/* Section 1 — core metadata */}
          <fieldset className="flex flex-col gap-3">
            <legend className={operatorLabelClass}>1. Basic train information</legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="train-name" className={operatorLabelClass}>
                  Train name
                </label>
                <input
                  id="train-name"
                  value={draft.name}
                  onChange={(event) => updateDraft("name", event.target.value)}
                  placeholder="e.g. Suborno Express"
                  aria-invalid={Boolean(errors.name)}
                  className={cn(operatorInputClass, errors.name && "border-dark-error")}
                />
                {errors.name ? (
                  <p className="font-body text-body-sm text-dark-error">{errors.name}</p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="train-number" className={operatorLabelClass}>
                  Train number / code
                </label>
                <input
                  id="train-number"
                  value={draft.number}
                  onChange={(event) => updateDraft("number", event.target.value)}
                  placeholder="e.g. 701"
                  inputMode="numeric"
                  aria-invalid={Boolean(errors.number)}
                  className={cn(operatorInputClass, errors.number && "border-dark-error")}
                />
                {errors.number ? (
                  <p className="font-body text-body-sm text-dark-error">{errors.number}</p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="train-type" className={operatorLabelClass}>
                  Train type
                </label>
                <select
                  id="train-type"
                  value={draft.type}
                  onChange={(event) => updateDraft("type", event.target.value)}
                  className={operatorInputClass}
                >
                  {TRAIN_TYPES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="train-category" className={operatorLabelClass}>
                  Train category
                </label>
                <select
                  id="train-category"
                  value={draft.category}
                  onChange={(event) => updateDraft("category", event.target.value)}
                  className={operatorInputClass}
                >
                  {TRAIN_CATEGORIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="train-status" className={operatorLabelClass}>
                  Train status
                </label>
                <select
                  id="train-status"
                  value={draft.status}
                  onChange={(event) =>
                    updateDraft("status", event.target.value as OperatorTrainStatus)
                  }
                  className={operatorInputClass}
                >
                  <option value="active">ACTIVE</option>
                  <option value="maintenance">MAINTENANCE</option>
                  <option value="draft">DRAFT</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="train-platform" className={operatorLabelClass}>
                  Platform
                </label>
                <input
                  id="train-platform"
                  value={draft.platform}
                  onChange={(event) => updateDraft("platform", event.target.value)}
                  placeholder="e.g. 3"
                  className={operatorInputClass}
                />
              </div>
            </div>
          </fieldset>

          {/* Section 2 — route and timing */}
          <fieldset className="flex flex-col gap-3 border-t border-dark-outline-variant/60 pt-4">
            <legend className={operatorLabelClass}>2. Route &amp; timing</legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="train-from" className={operatorLabelClass}>
                  Starting station
                </label>
                <select
                  id="train-from"
                  value={draft.fromCity}
                  onChange={(event) => updateDraft("fromCity", event.target.value)}
                  className={operatorInputClass}
                >
                  {STATIONS.map((station) => (
                    <option key={station.code} value={station.city}>
                      {station.city} ({station.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="train-to" className={operatorLabelClass}>
                  Destination station
                </label>
                <select
                  id="train-to"
                  value={draft.toCity}
                  onChange={(event) => updateDraft("toCity", event.target.value)}
                  aria-invalid={Boolean(errors.toCity)}
                  className={cn(operatorInputClass, errors.toCity && "border-dark-error")}
                >
                  {STATIONS.map((station) => (
                    <option key={station.code} value={station.city}>
                      {station.city} ({station.code})
                    </option>
                  ))}
                </select>
                {errors.toCity ? (
                  <p className="font-body text-body-sm text-dark-error">{errors.toCity}</p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="train-distance" className={operatorLabelClass}>
                  Total distance (km)
                </label>
                <input
                  id="train-distance"
                  value={draft.distanceKm}
                  onChange={(event) => updateDraft("distanceKm", event.target.value)}
                  inputMode="numeric"
                  aria-invalid={Boolean(errors.distanceKm)}
                  className={cn(operatorInputClass, errors.distanceKm && "border-dark-error")}
                />
                {errors.distanceKm ? (
                  <p className="font-body text-body-sm text-dark-error">{errors.distanceKm}</p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="train-departure" className={operatorLabelClass}>
                  Departure time
                </label>
                <input
                  id="train-departure"
                  type="time"
                  value={draft.departure}
                  onChange={(event) => updateDraft("departure", event.target.value)}
                  aria-invalid={Boolean(errors.departure)}
                  className={cn(operatorInputClass, errors.departure && "border-dark-error")}
                />
                {errors.departure ? (
                  <p className="font-body text-body-sm text-dark-error">{errors.departure}</p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="train-arrival" className={operatorLabelClass}>
                  Arrival time
                </label>
                <input
                  id="train-arrival"
                  type="time"
                  value={draft.arrival}
                  onChange={(event) => updateDraft("arrival", event.target.value)}
                  aria-invalid={Boolean(errors.arrival)}
                  className={cn(operatorInputClass, errors.arrival && "border-dark-error")}
                />
                {errors.arrival ? (
                  <p className="font-body text-body-sm text-dark-error">{errors.arrival}</p>
                ) : null}
              </div>

              <label className="flex items-center gap-2 self-end pb-2.5 font-body text-body-md text-dark-on-surface">
                <input
                  type="checkbox"
                  checked={draft.arrivalNextDay}
                  onChange={(event) => updateDraft("arrivalNextDay", event.target.checked)}
                  className="h-4 w-4 accent-[var(--color-dark-primary)]"
                />
                Arrives next day
              </label>

              <p className="self-end pb-2.5 font-mono text-mono-sm text-dark-on-surface-variant sm:col-span-2">
                Journey duration:{" "}
                <span className="text-dark-primary">
                  {calculateDuration(draft.departure, draft.arrival, draft.arrivalNextDay)}
                </span>
              </p>
            </div>
          </fieldset>

          {/* Section 3 — coach configuration */}
          <fieldset className="flex flex-col gap-3 border-t border-dark-outline-variant/60 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <legend className={operatorLabelClass}>3. Coach information</legend>
              <button
                type="button"
                onClick={addCoach}
                className={operatorSecondaryButtonClass}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add coach
              </button>
            </div>
            {errors.coaches ? (
              <p className="font-body text-body-sm text-dark-error">{errors.coaches}</p>
            ) : null}

            <div className="flex flex-col gap-2.5">
              {draft.coaches.map((coach, index) => (
                <div
                  key={index}
                  className="grid grid-cols-2 items-start gap-2.5 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low p-3 sm:grid-cols-[1fr_1.6fr_1fr_auto]"
                >
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor={`coach-code-${index}`}
                      className="font-mono text-[10px] text-dark-on-surface-variant uppercase"
                    >
                      Code
                    </label>
                    <input
                      id={`coach-code-${index}`}
                      value={coach.code}
                      onChange={(event) =>
                        updateCoach(index, "code", event.target.value.toUpperCase())
                      }
                      maxLength={4}
                      placeholder="KA"
                      aria-invalid={Boolean(errors[`coach-${index}-code`])}
                      className={cn(
                        operatorInputClass,
                        "font-mono uppercase",
                        errors[`coach-${index}-code`] && "border-dark-error"
                      )}
                    />
                    {errors[`coach-${index}-code`] ? (
                      <p className="font-body text-body-sm text-dark-error">
                        {errors[`coach-${index}-code`]}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor={`coach-label-${index}`}
                      className="font-mono text-[10px] text-dark-on-surface-variant uppercase"
                    >
                      Coach type
                    </label>
                    <select
                      id={`coach-label-${index}`}
                      value={coach.label}
                      onChange={(event) => updateCoach(index, "label", event.target.value)}
                      className={operatorInputClass}
                    >
                      {COACH_TYPES.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor={`coach-seats-${index}`}
                      className="font-mono text-[10px] text-dark-on-surface-variant uppercase"
                    >
                      Seat capacity
                    </label>
                    <input
                      id={`coach-seats-${index}`}
                      value={coach.seats}
                      onChange={(event) => updateCoach(index, "seats", event.target.value)}
                      inputMode="numeric"
                      aria-invalid={Boolean(errors[`coach-${index}-seats`])}
                      className={cn(
                        operatorInputClass,
                        errors[`coach-${index}-seats`] && "border-dark-error"
                      )}
                    />
                    {errors[`coach-${index}-seats`] ? (
                      <p className="font-body text-body-sm text-dark-error">
                        {errors[`coach-${index}-seats`]}
                      </p>
                    ) : (
                      <p className="font-mono text-[10px] text-dark-on-surface-variant">
                        {coach.booked} booked
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => removeCoach(index)}
                    disabled={draft.coaches.length <= 1}
                    aria-label={`Remove coach ${coach.code || index + 1}`}
                    className="mt-5 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-dark-outline-variant text-dark-on-surface-variant transition-colors hover:border-dark-error/50 hover:text-dark-error disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dark-outline-variant/60 pt-4">
            <p className="font-mono text-mono-sm text-dark-on-surface-variant">
              {draft.coaches.length} coach{draft.coaches.length === 1 ? "" : "es"} ·{" "}
              {draft.coaches.reduce((total, coach) => total + (Number(coach.seats) || 0), 0)} seats
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setFormOpen(false);
                  setEditingId(null);
                }}
                className={operatorSecondaryButtonClass}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className={operatorPrimaryButtonClass}
              >
                {isSaving ? "Saving…" : editingId ? "Save changes" : "Post train"}
              </button>
            </div>
          </div>
        </form>
      ) : null}

      {/* Filters + roster */}
      <section className="flex flex-col gap-4">
        <div className="rounded-2xl border border-dark-outline-variant/80 bg-dark-surface/80 p-4 shadow-[var(--surface-card-shadow)] backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter trains by status">
              {STATUS_FILTERS.map((filter) => {
                const active = statusFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setStatusFilter(filter.id)}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 font-label text-label-md transition-colors duration-state-change",
                      active
                        ? "border-dark-primary/40 bg-dark-primary-container text-dark-on-primary-container"
                        : "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant hover:text-dark-on-surface"
                    )}
                  >
                    {filter.label}
                    <span className="font-mono text-mono-sm opacity-80">{statusCounts[filter.id]}</span>
                  </button>
                );
              })}
            </div>

            <label className="relative w-full sm:w-64">
              <span className="sr-only">Search trains</span>
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-dark-on-surface-variant"
                aria-hidden="true"
              />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search name, number, route…"
                className={cn(operatorInputClass, "pl-9")}
              />
            </label>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-dark-outline-variant bg-dark-surface/60 px-4 py-10 text-center">
            <TrainFront
              className="mx-auto mb-2 h-6 w-6 text-dark-on-surface-variant"
              aria-hidden="true"
            />
            <p className="font-title text-title-md text-dark-on-surface">No trains found</p>
            <p className="mt-1 font-body text-body-sm text-dark-on-surface-variant">
              Try another search or reset the status filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setStatusFilter("all");
              }}
              className={cn(operatorSecondaryButtonClass, "mt-4")}
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5">
            {filtered.map((train) => {
              const totalSeats = train.coaches.reduce((total, coach) => total + coach.seats, 0);
              const bookedSeats = train.coaches.reduce((total, coach) => total + coach.booked, 0);
              const freeSeats = totalSeats - bookedSeats;

              return (
                <article
                  key={train.id}
                  className="rounded-2xl border border-dark-outline-variant/80 bg-dark-surface/80 p-4 shadow-[var(--surface-card-shadow)] backdrop-blur-md transition-colors duration-state-change hover:border-dark-primary/45 sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-dark-outline-variant bg-dark-surface-container-low text-dark-primary">
                        <TrainFront className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-title text-title-md text-dark-on-surface">
                            {train.name} ({train.number})
                          </h2>
                          <OperatorBadge tone={STATUS_TONE[train.status]}>
                            {STATUS_LABEL[train.status]}
                          </OperatorBadge>
                        </div>
                        <p className="mt-0.5 font-mono text-mono-sm text-dark-on-surface-variant">
                          {train.type} · {train.category} · {train.coaches.length} coaches ·{" "}
                          {totalSeats} seats
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(train)}
                        className={operatorSecondaryButtonClass}
                      >
                        <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(train)}
                        aria-label={`Delete ${train.name}`}
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-dark-outline-variant text-dark-on-surface-variant transition-colors hover:border-dark-error/50 hover:text-dark-error"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-3 font-body text-body-md text-dark-on-surface">
                    {train.fromCity} ({train.fromCode}) → {train.toCity} ({train.toCode}) ·{" "}
                    {train.departure} → {train.arrival}
                    {train.arrivalNextDay ? " (+1d)" : ""} · {train.duration} · {train.distanceKm} km
                  </p>
                  {train.statusNote ? (
                    <p className="mt-1 font-body text-body-sm text-amber">{train.statusNote}</p>
                  ) : null}

                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-dark-outline-variant/60 pt-3">
                    {train.coaches.map((coach) => (
                      <span
                        key={coach.code}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-dark-outline-variant bg-dark-surface-container-low px-2.5 py-1 font-mono text-mono-sm text-dark-on-surface-variant"
                      >
                        <span className="text-dark-on-surface">{coach.code}</span>
                        {coach.label} · {coach.seats} seats
                      </span>
                    ))}
                    <span className="ml-auto font-mono text-mono-sm text-emerald">
                      {freeSeats} seats free
                    </span>
                  </div>
                  <p className="mt-2 font-mono text-[11px] text-dark-on-surface-variant">
                    Updated {train.updatedAt}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Delete confirmation dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-title text-title-md">
              Remove train from roster?
            </DialogTitle>
            <DialogDescription className="font-body text-body-sm text-dark-on-surface-variant">
              {deleteTarget
                ? `${deleteTarget.name} (${deleteTarget.number}) will be removed from the local demo roster. This action is not persisted.`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              className={operatorSecondaryButtonClass}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmDelete}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-dark-error px-4 py-2 font-label text-label-md text-dark-on-error transition-opacity hover:opacity-90"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Confirm delete
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
