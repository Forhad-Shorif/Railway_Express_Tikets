"use client";

import React, { useState } from "react";

import PopularRoutes from "./PopularRoutes";
import TrainSearchForm, { type TrainSearchValues } from "./TrainSearchForm";

const INITIAL_VALUES: TrainSearchValues = {
  fromStation: "Chattogram",
  toStation: "Cox's Bazar",
  journeyDate: "2026-12-18",
  passengers: "2 Adults",
  travelClass: "Snigdha (AC Chair)",
};

// What: Client wrapper holding search state for TrainSearchForm and PopularRoutes below Hero
// Why: Isolates interactive state inside a child component so page.tsx stays a Server Component
// How: Manages searchValues state and updates From/To stations when a popular route is clicked
export default function SearchAndRoutes() {
  const [searchValues, setSearchValues] =
    useState<TrainSearchValues>(INITIAL_VALUES);

  // What: Sets selected route stations into the search form
  // Why: Lets users pre-fill a route with one tap on a Popular Routes card
  // How: Updates fromStation and toStation in local state
  const handleSelectRoute = (from: string, to: string) => {
    setSearchValues((prev) => ({
      ...prev,
      fromStation: from,
      toStation: to,
    }));
  };

  return (
    <section
      id="train-search"
      className="w-full scroll-mt-20 bg-slate-50/80 px-4 py-10 transition-colors duration-300 sm:px-6 sm:py-12 lg:px-8 dark:bg-slate-950"
    >
      <div className="mx-auto max-w-6xl">
        <TrainSearchForm value={searchValues} onChange={setSearchValues} />
        <PopularRoutes onSelect={handleSelectRoute} />
      </div>
    </section>
  );
}