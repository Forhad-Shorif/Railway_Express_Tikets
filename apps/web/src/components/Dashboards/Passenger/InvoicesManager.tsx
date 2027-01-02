"use client";

import React, { useMemo, useState } from "react";
import {
  Clock,
  CreditCard,
  Download,
  Receipt,
  RotateCcw,
  Search,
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
  PassengerBadge,
  passengerInputClass,
  passengerPanelTightClass,
  passengerPrimaryButtonClass,
  passengerSecondaryButtonClass,
  type PassengerTone,
} from "@/components/Dashboards/Passenger/PassengerUi";
import {
  PASSENGER_TRANSACTIONS,
  type PassengerTransaction,
  type PassengerTransactionStatus,
} from "@/lib/passenger-data";
import { cn } from "@/lib/utils";
import { showToast } from "@/lib/utils/toast";

type LedgerTab = "all" | "paid" | "refunded" | "pending";

const TABS: { id: LedgerTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "paid", label: "Paid" },
  { id: "refunded", label: "Refunds" },
  { id: "pending", label: "Pending" },
];

const STATUS_TONE: Record<PassengerTransactionStatus, PassengerTone> = {
  paid: "emerald",
  refunded: "cyan",
  pending: "amber",
};

const formatNumber = (value: number) => new Intl.NumberFormat("en-US").format(value);

// Local payment and refund ledger with filters, totals, and a sample receipt viewer.
export default function InvoicesManager() {
  const [tab, setTab] = useState<LedgerTab>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const counts = useMemo(
    () => ({
      all: PASSENGER_TRANSACTIONS.length,
      paid: PASSENGER_TRANSACTIONS.filter((item) => item.status === "paid").length,
      refunded: PASSENGER_TRANSACTIONS.filter((item) => item.status === "refunded").length,
      pending: PASSENGER_TRANSACTIONS.filter((item) => item.status === "pending").length,
    }),
    []
  );

  const totals = useMemo(
    () => ({
      paid: PASSENGER_TRANSACTIONS.filter((item) => item.status === "paid").reduce(
        (sum, item) => sum + item.amount,
        0
      ),
      refunded: PASSENGER_TRANSACTIONS.filter((item) => item.status === "refunded").reduce(
        (sum, item) => sum + item.amount,
        0
      ),
      pending: PASSENGER_TRANSACTIONS.filter((item) => item.status === "pending").reduce(
        (sum, item) => sum + item.amount,
        0
      ),
    }),
    []
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return PASSENGER_TRANSACTIONS.filter((item) => {
      const tabMatch = tab === "all" || item.status === tab;
      const queryMatch =
        !needle ||
        [item.id, item.bookingRef, item.trainName, item.trainNumber, item.route, item.method]
          .join(" ")
          .toLowerCase()
          .includes(needle);
      return tabMatch && queryMatch;
    });
  }, [tab, query]);

  const selected = PASSENGER_TRANSACTIONS.find((item) => item.id === selectedId) ?? null;

  const showDownloadUnavailable = () => {
    showToast.info("Demo receipt — PDF invoice download is not connected.");
  };

  const summaryCards = [
    {
      label: "Total paid (BDT)",
      value: totals.paid,
      hint: `${counts.paid} sample payment records`,
      icon: CreditCard,
    },
    {
      label: "Total refunded",
      value: totals.refunded,
      hint: `${counts.refunded} separate refund record`,
      icon: RotateCcw,
    },
    {
      label: "Pending settlements",
      value: totals.pending,
      hint: `${counts.pending} pending sample payment`,
      icon: Clock,
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-dark-primary/35 bg-dark-primary-container/60 px-2.5 py-0.5 font-mono text-mono-sm text-dark-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
            PAYMENT LEDGER · SAMPLE DATA
          </div>
          <h1 className="font-headline text-headline-md text-dark-on-surface">
            Payments &amp; invoices
          </h1>
          <p className="mt-1 max-w-2xl font-body text-body-md text-dark-on-surface-variant text-pretty">
            Sample payment history and separately tracked refund records for your demo bookings.
          </p>
        </div>
        <PassengerBadge tone="slate">{PASSENGER_TRANSACTIONS.length} RECORDS</PassengerBadge>
      </div>

      <div
        role="note"
        className="rounded-xl border border-amber/35 bg-amber-container/45 px-4 py-2.5 font-body text-body-sm text-on-amber-container"
      >
        Demo ledger — transactions are sample records. No payment gateway, refund processing, or PDF
        invoice download is connected.
      </div>

      {/* Totals */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className={cn(passengerPanelTightClass, "flex flex-col gap-2")}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-mono-sm tracking-wider text-dark-on-surface-variant uppercase">
                  {card.label}
                </span>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-dark-outline-variant bg-dark-surface-container-low text-dark-primary">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <span className="font-headline text-headline-md text-dark-on-surface">
                ৳ {formatNumber(card.value)}
              </span>
              <span className="font-body text-body-sm text-dark-on-surface-variant">
                {card.hint}
              </span>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <section
        className={cn(
          passengerPanelTightClass,
          "flex flex-wrap items-center justify-between gap-3"
        )}
      >
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filter transactions"
        >
          {TABS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 font-label text-label-md transition-colors duration-state-change",
                  active
                    ? "border-dark-primary/40 bg-dark-primary-container text-dark-on-primary-container"
                    : "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant hover:text-dark-on-surface"
                )}
              >
                {item.label}
                <span className="font-mono text-mono-sm opacity-80">{counts[item.id]}</span>
              </button>
            );
          })}
        </div>

        <label className="relative w-full sm:w-64">
          <span className="sr-only">Search transactions</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-dark-on-surface-variant"
            aria-hidden="true"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search TXN, PNR, train…"
            className={cn(passengerInputClass, "pl-9")}
          />
        </label>
      </section>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-dark-outline-variant bg-dark-surface/60 px-4 py-10 text-center">
          <Receipt
            className="mx-auto mb-2 h-6 w-6 text-dark-on-surface-variant"
            aria-hidden="true"
          />
          <p className="font-title text-title-md text-dark-on-surface">No transactions found</p>
          <p className="mt-1 font-body text-body-sm text-dark-on-surface-variant">
            Try another search or switch the ledger tab.
          </p>
          <button
            type="button"
            onClick={() => {
              setTab("all");
              setQuery("");
            }}
            className={cn(passengerSecondaryButtonClass, "mt-4")}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((item) => (
            <article
              key={item.id}
              className={cn(
                passengerPanelTightClass,
                "flex flex-wrap items-center justify-between gap-3 transition-colors duration-state-change hover:border-dark-primary/35"
              )}
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-mono-sm text-dark-primary">{item.id}</span>
                  <PassengerBadge tone={STATUS_TONE[item.status]}>
                    {item.status.toUpperCase()}
                  </PassengerBadge>
                  <PassengerBadge tone="slate">
                    {item.type === "refund" ? "REFUND" : "PAYMENT"}
                  </PassengerBadge>
                </div>
                <p className="mt-1.5 font-body text-body-md text-dark-on-surface">
                  {item.trainName} ({item.trainNumber}) · {item.route}
                </p>
                <p className="mt-0.5 font-mono text-mono-sm text-dark-on-surface-variant">
                  {item.bookingRef} · {item.date} · {item.method}
                </p>
                <p className="mt-1 font-body text-body-sm text-dark-on-surface-variant">
                  {item.note}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-title-md text-dark-on-surface">
                  ৳ {formatNumber(item.amount)}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={passengerSecondaryButtonClass}
                >
                  <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
                  View receipt
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Receipt dialog */}
      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
      >
        <DialogContent className="sm:max-w-lg">
          {selected ? (
            <>
              <DialogHeader>
                <DialogTitle className="font-title text-title-md text-dark-on-surface">
                  Receipt · {selected.id}
                </DialogTitle>
                <DialogDescription className="font-body text-body-sm text-dark-on-surface-variant">
                  {selected.trainName} ({selected.trainNumber}) · Booking {selected.bookingRef}
                </DialogDescription>
              </DialogHeader>

              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-3">
                  <div>
                    <p className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">
                      {selected.type === "refund" ? "Refund record" : "Payment record"}
                    </p>
                    <p className="mt-0.5 font-mono text-mono-sm text-dark-on-surface">
                      {selected.date} · {selected.route}
                    </p>
                  </div>
                  <PassengerBadge tone={STATUS_TONE[selected.status]}>
                    {selected.status.toUpperCase()}
                  </PassengerBadge>
                </div>

                <div className="rounded-xl border border-dark-outline-variant bg-dark-surface-container-low p-3.5">
                  <p className="font-mono text-mono-sm tracking-wider text-dark-on-surface-variant uppercase">
                    Breakdown
                  </p>
                  <dl className="mt-2 flex flex-col gap-1.5 font-body text-body-sm">
                    {selected.breakdown.map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center justify-between gap-2"
                      >
                        <dt className="text-dark-on-surface-variant">{row.label}</dt>
                        <dd className="font-mono text-dark-on-surface">
                          ৳ {formatNumber(row.value)}
                        </dd>
                      </div>
                    ))}
                    <div className="mt-1 flex items-center justify-between gap-2 border-t border-dark-outline-variant pt-2">
                      <dt className="font-title text-title-md text-dark-on-surface">Total</dt>
                      <dd className="font-mono text-title-md text-dark-on-surface">
                        ৳ {formatNumber(selected.amount)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <dl className="grid grid-cols-1 gap-2 font-body text-body-sm sm:grid-cols-2">
                  <div>
                    <dt className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">
                      Method
                    </dt>
                    <dd className="mt-0.5 text-dark-on-surface">{selected.method}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">
                      Booking
                    </dt>
                    <dd className="mt-0.5 font-mono text-mono-sm text-dark-on-surface">
                      {selected.bookingRef}
                    </dd>
                  </div>
                </dl>

                <p className="rounded-xl border border-amber/35 bg-amber-container/40 px-3 py-2 font-body text-body-sm text-on-amber-container">
                  Sample receipt only — not proof of payment. No gateway or refund service is
                  connected.
                </p>
              </div>

              <DialogFooter>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className={passengerSecondaryButtonClass}
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  Close
                </button>
                <button
                  type="button"
                  onClick={showDownloadUnavailable}
                  className={passengerPrimaryButtonClass}
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download receipt (demo)
                </button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
