"use client";

import React, { useMemo, useState } from "react";
import { Calculator, CheckCircle2, Send } from "lucide-react";

import { cn } from "@/lib/utils";

const WINDOW_OPTIONS = [
  { id: "gt48", label: "More than 48 hours before departure (10% fee)", feePct: 10 },
  { id: "24to48", label: "24–48 hours before departure (25% fee)", feePct: 25 },
  { id: "12to24", label: "12–24 hours before departure (50% fee)", feePct: 50 },
  { id: "6to12", label: "6–12 hours before departure (75% fee)", feePct: 75 },
  { id: "cancelled", label: "Train cancelled / delayed more than 3h (0% fee)", feePct: 0 },
] as const;

const CLAIM_REASONS = [
  "Passenger cancellation",
  "Train cancelled / delayed > 3h",
  "Duplicate gateway charge",
  "AC / berth downgrade",
] as const;

const PAYOUT_RAILS = [
  "bKash Wallet (Instant)",
  "Nagad Wallet (Instant)",
  "Original Card (3–5 days)",
] as const;

type LedgerStatus = "initiated" | "succeeded" | "failed";

const SAMPLE_LEDGER: {
  ref: string;
  amount: number;
  refund: number;
  status: LedgerStatus;
  time: string;
  rail: string;
}[] = [
  { ref: "WR-2026-001265", amount: 1710, refund: 1539, status: "initiated", time: "14 Dec 2026 · 14:30", rail: "bKash Wallet" },
  { ref: "WR-2026-001241", amount: 855, refund: 855, status: "succeeded", time: "12 Dec 2026 · 11:15", rail: "Nagad Wallet" },
  { ref: "WR-2026-001198", amount: 1310, refund: 1310, status: "succeeded", time: "09 Dec 2026 · 09:45", rail: "SSLCommerz Card" },
  { ref: "WR-2026-001150", amount: 1548, refund: 0, status: "failed", time: "04 Dec 2026 · 21:10", rail: "Window expired" },
];

const LEDGER_TABS: { id: "all" | LedgerStatus; label: string }[] = [
  { id: "all", label: "All" },
  { id: "initiated", label: "Initiated" },
  { id: "succeeded", label: "Succeeded" },
  { id: "failed", label: "Failed" },
];

const STATUS_STYLES: Record<LedgerStatus, string> = {
  initiated: "border-amber/35 bg-amber-container/70 text-on-amber-container",
  succeeded: "border-emerald/30 bg-emerald-container/60 text-on-emerald-container",
  failed: "border-dark-error/40 bg-dark-error-container/80 text-dark-on-error-container",
};

const inputClass =
  "w-full rounded-lg border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-2.5 font-body text-body-md text-dark-on-surface outline-none transition-colors placeholder:text-dark-on-surface-variant/70 focus:border-dark-primary focus:ring-2 focus:ring-dark-primary-container";
const labelClass = "flex flex-col gap-1.5 font-label text-label-md text-dark-on-surface";

// Refund calculator, demo claim form, and sample payout ledger.
export default function RefundCenter() {
  const [fareInput, setFareInput] = useState("855");
  const [windowId, setWindowId] = useState<string>(WINDOW_OPTIONS[0].id);

  const [pnr, setPnr] = useState("");
  const [claimAmount, setClaimAmount] = useState("");
  const [reason, setReason] = useState<string>(CLAIM_REASONS[0]);
  const [rail, setRail] = useState<string>(PAYOUT_RAILS[0]);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const [ledgerFilter, setLedgerFilter] = useState<"all" | LedgerStatus>("all");

  const parsedFare = Number(fareInput);
  const fareValid =
    fareInput.trim() !== "" &&
    Number.isFinite(parsedFare) &&
    parsedFare >= 0 &&
    parsedFare <= 1000000;
  const safeFare = fareValid ? Math.round(parsedFare) : 0;
  const feePct = WINDOW_OPTIONS.find((option) => option.id === windowId)?.feePct ?? 0;
  const fee = Math.round((safeFare * feePct) / 100);
  const netRefund = safeFare - fee;

  const filteredLedger = useMemo(
    () => SAMPLE_LEDGER.filter((row) => ledgerFilter === "all" || row.status === ledgerFilter),
    [ledgerFilter]
  );

  const handleClaimSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const normalizedPnr = pnr.trim();
    const numericAmount = Number(claimAmount);
    if (normalizedPnr.length < 4) {
      setFormError("Enter a valid booking PNR or reference (at least 4 characters).");
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0 || numericAmount > 1000000) {
      setFormError("Enter an original amount between ৳1 and ৳1,000,000.");
      return;
    }

    setFormSuccess(
      `Demo preview only — claim for ${normalizedPnr} (৳${Math.round(numericAmount)}) via ${rail} was not submitted.`
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className="flex flex-col gap-4 rounded-lg border border-dark-outline-variant bg-dark-surface/80 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-title text-title-lg text-dark-on-surface">
              <Calculator className="h-4.5 w-4.5 text-dark-primary" aria-hidden="true" />
              Refund calculator
            </h2>
            <span className="font-mono text-mono-sm text-dark-primary">INSTANT ESTIMATE</span>
          </div>

          <label className={labelClass} htmlFor="refund-fare">
            Ticket fare (BDT)
            <input
              id="refund-fare"
              type="number"
              inputMode="numeric"
              min={0}
              max={1000000}
              step={1}
              value={fareInput}
              onChange={(event) => setFareInput(event.target.value)}
              className={inputClass}
            />
          </label>

          <label className={labelClass} htmlFor="refund-window">
            Cancellation window
            <select
              id="refund-window"
              value={windowId}
              onChange={(event) => setWindowId(event.target.value)}
              className={inputClass}
            >
              {WINDOW_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          {!fareValid && (
            <p role="alert" className="font-body text-body-sm text-dark-error">
              Enter a fare between ৳0 and ৳1,000,000.
            </p>
          )}

          <div className="mt-auto grid grid-cols-2 gap-3 rounded-lg border border-dark-outline-variant/80 bg-dark-surface-container-low/60 p-4">
            <div>
              <p className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">Fee</p>
              <p className="mt-1 font-mono text-mono-lg text-amber tabular-nums">৳{fee}</p>
            </div>
            <div className="text-right">
              <p className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">
                Estimated net refund
              </p>
              <p className="mt-1 font-mono text-mono-lg text-emerald tabular-nums">৳{netRefund}</p>
            </div>
          </div>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Sample policy estimate only — final refunds are calculated by the server after review.
          </p>
        </section>

        <section className="rounded-lg border border-dark-outline-variant bg-dark-surface/80 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-lg text-dark-on-surface">Submit refund / claim</h2>
            <span className="font-mono text-mono-sm text-dark-on-surface-variant">DEMO FORM</span>
          </div>

          <form onSubmit={handleClaimSubmit} className="mt-4 flex flex-col gap-4" noValidate>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className={labelClass} htmlFor="claim-pnr">
                Booking PNR / reference
                <input
                  id="claim-pnr"
                  type="text"
                  value={pnr}
                  onChange={(event) => setPnr(event.target.value)}
                  placeholder="WR-2026-001265"
                  maxLength={40}
                  className={inputClass}
                />
              </label>

              <label className={labelClass} htmlFor="claim-amount">
                Original amount (BDT)
                <input
                  id="claim-amount"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={1000000}
                  value={claimAmount}
                  onChange={(event) => setClaimAmount(event.target.value)}
                  placeholder="855"
                  className={inputClass}
                />
              </label>

              <label className={labelClass} htmlFor="claim-reason">
                Claim reason
                <select
                  id="claim-reason"
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  className={inputClass}
                >
                  {CLAIM_REASONS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <label className={labelClass} htmlFor="claim-rail">
                Payout rail
                <select
                  id="claim-rail"
                  value={rail}
                  onChange={(event) => setRail(event.target.value)}
                  className={inputClass}
                >
                  {PAYOUT_RAILS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {formError && (
              <p role="alert" className="rounded-lg border border-dark-error/40 bg-dark-error-container/60 px-3 py-2 font-body text-body-sm text-dark-on-error-container">
                {formError}
              </p>
            )}
            {formSuccess && (
              <p role="status" className="flex items-start gap-2 rounded-lg border border-emerald/30 bg-emerald-container/50 px-3 py-2 font-body text-body-sm text-on-emerald-container">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
                {formSuccess}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-dark-primary px-4 py-2.5 font-label text-label-md text-dark-on-primary shadow-[0_0_16px_rgba(34,211,238,0.25)] transition-opacity hover:opacity-90 sm:self-start"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              Submit claim
            </button>
          </form>
        </section>
      </div>

      <section className="rounded-lg border border-dark-outline-variant bg-dark-surface/80 p-5 backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-title text-title-lg text-dark-on-surface">Refund &amp; settlement ledger</h2>
            <p className="font-body text-body-sm text-dark-on-surface-variant">
              Sample payout tracking · Times in Asia/Dhaka (24h)
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter sample ledger">
            {LEDGER_TABS.map((tab) => {
              const active = ledgerFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setLedgerFilter(tab.id)}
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

        {filteredLedger.length === 0 ? (
          <p className="mt-4 rounded-lg border border-dashed border-dark-outline-variant px-4 py-8 text-center font-body text-body-sm text-dark-on-surface-variant">
            No sample claims match this filter.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-lg border border-dark-outline-variant/80">
            <table className="w-full min-w-[640px] text-left">
              <thead className="border-b border-dark-outline-variant/80 bg-dark-surface-container-low/60">
                <tr className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">
                  <th scope="col" className="px-4 py-2.5 font-medium">Booking ref</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Original</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Refund</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Status</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Initiated (BST)</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Payout rail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-outline-variant/70 font-body text-body-sm">
                {filteredLedger.map((row) => (
                  <tr key={row.ref} className="transition-colors hover:bg-dark-surface-container-low/40">
                    <td className="px-4 py-3 font-mono text-mono-sm text-dark-primary">{row.ref}</td>
                    <td className="px-4 py-3 font-mono text-dark-on-surface tabular-nums">৳{row.amount}</td>
                    <td className="px-4 py-3 font-mono text-dark-on-surface tabular-nums">৳{row.refund}</td>
                    <td className="px-4 py-3">
                      <span className={cn("rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase", STATUS_STYLES[row.status])}>
                        {row.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-dark-on-surface-variant">{row.time}</td>
                    <td className="px-4 py-3 text-dark-on-surface-variant">{row.rail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
