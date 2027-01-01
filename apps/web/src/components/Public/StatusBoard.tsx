"use client";

import React, { useMemo, useState } from "react";
import { Activity, Gauge, Radio, TrainFront } from "lucide-react";

import { cn } from "@/lib/utils";
import type { LiveStatus, LiveTrain } from "@/lib/public-data";

const STATUS_TABS: { id: "all" | LiveStatus; label: string }[] = [
  { id: "all", label: "All" },
  { id: "on-time", label: "On Time" },
  { id: "boarding", label: "Boarding" },
  { id: "delayed", label: "Delayed" },
  { id: "suspended", label: "Suspended" },
];

const STATUS_BADGE: Record<LiveStatus, string> = {
  "on-time": "bg-emerald-container/60 text-on-emerald-container border-emerald/30",
  boarding: "bg-dark-primary-container/70 text-dark-on-primary-container border-dark-primary/35",
  delayed: "bg-amber-container/70 text-on-amber-container border-amber/35",
  suspended: "bg-dark-error-container/80 text-dark-on-error-container border-dark-error/40",
};

// Interactive demo telemetry board: pick a train, inspect progress and stops.
export default function StatusBoard({ trains }: { trains: LiveTrain[] }) {
  const [selectedId, setSelectedId] = useState(trains[0]?.id ?? "");
  const [filter, setFilter] = useState<"all" | LiveStatus>("all");

  const selected = useMemo(
    () => trains.find((train) => train.id === selectedId) ?? trains[0],
    [trains, selectedId]
  );

  const listed = useMemo(
    () => trains.filter((train) => filter === "all" || train.status === filter),
    [trains, filter]
  );

  if (!selected) return null;

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg border border-dark-outline-variant bg-dark-surface/80 p-4 sm:p-5 backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-dark-primary/15 text-dark-primary">
              <Radio className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-title text-title-md text-dark-on-surface">
                {selected.name} ({selected.number})
              </p>
              <p className="font-mono text-mono-sm text-dark-on-surface-variant">
                {selected.route} · DEMO SNAPSHOT
              </p>
            </div>
          </div>
          <span
            className={cn(
              "rounded-full border px-2.5 py-0.5 font-mono text-mono-sm",
              STATUS_BADGE[selected.status]
            )}
          >
            {selected.statusLabel}
          </span>
        </div>

        <p className="mt-4 font-body text-body-md text-dark-on-surface-variant text-pretty">
          {selected.message}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-dark-outline-variant/80 bg-dark-surface-container-low/70 p-3">
            <div className="flex items-center gap-1.5 font-mono text-mono-sm text-dark-on-surface-variant">
              <Gauge className="h-3.5 w-3.5 text-dark-primary" aria-hidden="true" />
              LIVE SPEED
            </div>
            <p className="mt-1 font-mono text-mono-lg text-dark-on-surface tabular-nums">
              {selected.speed} km/h
            </p>
          </div>
          <div className="rounded-lg border border-dark-outline-variant/80 bg-dark-surface-container-low/70 p-3">
            <div className="flex items-center gap-1.5 font-mono text-mono-sm text-dark-on-surface-variant">
              <Activity className="h-3.5 w-3.5 text-dark-primary" aria-hidden="true" />
              SIGNAL BLOCK
            </div>
            <p className="mt-1 font-mono text-mono-lg text-dark-on-surface">{selected.signalBlock}</p>
          </div>
          <div className="rounded-lg border border-dark-outline-variant/80 bg-dark-surface-container-low/70 p-3">
            <div className="flex items-center gap-1.5 font-mono text-mono-sm text-dark-on-surface-variant">
              <TrainFront className="h-3.5 w-3.5 text-dark-primary" aria-hidden="true" />
              CORRIDOR PROGRESS
            </div>
            <p className="mt-1 font-mono text-mono-lg text-dark-on-surface tabular-nums">
              {selected.progress}%
            </p>
            <div
              className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-dark-surface-container-highest"
              role="progressbar"
              aria-valuenow={selected.progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Corridor progress"
            >
              <div
                className="h-full rounded-full bg-dark-primary"
                style={{ width: `${selected.progress}%` }}
              />
            </div>
          </div>
        </div>
        <p className="mt-2 font-mono text-mono-sm text-dark-on-surface-variant">{selected.remaining}</p>

        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {selected.stops.map((stop) => (
            <div
              key={stop.station}
              className={cn(
                "rounded-lg border p-3",
                stop.state === "next"
                  ? "border-dark-primary/50 bg-dark-primary-container/30"
                  : "border-dark-outline-variant/80 bg-dark-surface-container-low/50"
              )}
            >
              <p
                className={cn(
                  "font-mono text-mono-sm",
                  stop.state === "next" ? "text-dark-primary" : "text-dark-on-surface-variant"
                )}
              >
                {stop.state.toUpperCase()} · {stop.time}
              </p>
              <p className="mt-1 font-title text-title-md text-dark-on-surface">{stop.station}</p>
              <p className="mt-0.5 font-body text-body-sm text-dark-on-surface-variant">{stop.note}</p>
            </div>
          ))}
        </div>

        <p className="mt-4 border-t border-dark-outline-variant/70 pt-3 font-mono text-mono-sm text-dark-on-surface-variant">
          CONSIST: {selected.consist}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-title text-title-md text-dark-on-surface">Demo network board</h2>
            <p className="font-body text-body-sm text-dark-on-surface-variant">
              Select a train to preview its status panel.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter train status">
            {STATUS_TABS.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={cn(
                    "rounded-lg border px-2.5 py-1 font-label text-label-md transition-colors duration-state-change",
                    active
                      ? "border-dark-primary/40 bg-dark-primary-container text-dark-on-primary-container"
                      : "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant hover:text-dark-on-surface"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {listed.length === 0 ? (
          <div className="rounded-lg border border-dashed border-dark-outline-variant bg-dark-surface/60 px-4 py-8 text-center font-body text-body-sm text-dark-on-surface-variant">
            No sample trains match this status.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {listed.map((train) => {
              const active = train.id === selected.id;
              return (
                <button
                  key={train.id}
                  type="button"
                  onClick={() => setSelectedId(train.id)}
                  aria-pressed={active}
                  className={cn(
                    "rounded-lg border p-4 text-left transition-colors duration-state-change",
                    active
                      ? "border-dark-primary/60 bg-dark-primary-container/25"
                      : "border-dark-outline-variant bg-dark-surface/80 hover:border-dark-primary/40"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-label text-label-lg text-dark-on-surface">
                      {train.name} ({train.number}) · {train.route}
                    </p>
                    <span
                      className={cn(
                        "shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px]",
                        STATUS_BADGE[train.status]
                      )}
                    >
                      {train.boardNote}
                    </span>
                  </div>
                  <p className="mt-1.5 font-body text-body-sm text-dark-on-surface-variant text-pretty">
                    {train.boardSummary}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
