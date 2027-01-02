"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  LifeBuoy,
  Megaphone,
  MessageSquare,
  RotateCcw,
  Search,
  Send,
} from "lucide-react";

import {
  OperatorBadge,
  operatorInputClass,
  operatorPanelClass,
  operatorPanelTightClass,
  operatorPrimaryButtonClass,
  operatorSecondaryButtonClass,
  type OperatorTone,
} from "@/components/Dashboards/Operator/OperatorUi";
import { authClient } from "@/lib/auth-client";
import {
  OPERATOR_ADVISORIES,
  OPERATOR_SUPPORT_TICKETS,
  type OperatorAdvisory,
  type OperatorSupportStatus,
  type OperatorSupportTicket,
} from "@/lib/operator-data";
import { cn } from "@/lib/utils";
import { showToast } from "@/lib/utils/toast";

type QueueFilter = "all" | OperatorSupportStatus;

const FILTERS: { id: QueueFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "open", label: "Open" },
  { id: "in_progress", label: "In progress" },
  { id: "resolved", label: "Resolved" },
];

const STATUS_TONE: Record<OperatorSupportStatus, OperatorTone> = {
  open: "amber",
  in_progress: "cyan",
  resolved: "emerald",
};

const STATUS_LABEL: Record<OperatorSupportStatus, string> = {
  open: "OPEN",
  in_progress: "IN_PROGRESS",
  resolved: "RESOLVED",
};

const SEVERITY_TONE: Record<OperatorAdvisory["severity"], OperatorTone> = {
  info: "cyan",
  warning: "amber",
  critical: "rose",
};

const formatReplyTime = () =>
  new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());

// Client-side support queue and operational advisories backed by sample data.
export default function SupportManager() {
  const { data: session } = authClient.useSession();
  const operatorName = session?.user?.name?.trim() || "Ops Desk";
  const isSignedIn = Boolean(session?.user);

  const [tickets, setTickets] = useState<OperatorSupportTicket[]>(OPERATOR_SUPPORT_TICKETS);
  const [filter, setFilter] = useState<QueueFilter>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(OPERATOR_SUPPORT_TICKETS[0].id);
  const [reply, setReply] = useState("");

  const counts = useMemo(
    () => ({
      all: tickets.length,
      open: tickets.filter((ticket) => ticket.status === "open").length,
      in_progress: tickets.filter((ticket) => ticket.status === "in_progress").length,
      resolved: tickets.filter((ticket) => ticket.status === "resolved").length,
    }),
    [tickets]
  );

  const activeRequestCount = counts.open + counts.in_progress;

  const visibleTickets = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return tickets.filter((ticket) => {
      const filterMatch = filter === "all" || ticket.status === filter;
      const queryMatch =
        !needle ||
        [
          ticket.id,
          ticket.subject,
          ticket.category,
          ticket.requester,
          ticket.bookingRef ?? "",
          ticket.trainRef,
        ]
          .join(" ")
          .toLowerCase()
          .includes(needle);
      return filterMatch && queryMatch;
    });
  }, [tickets, filter, query]);

  const activeTicket =
    visibleTickets.find((ticket) => ticket.id === selectedId) ?? visibleTickets[0];

  // Appends an operator reply locally; backend identity and delivery are simulated.
  const sendReply = (event: React.FormEvent) => {
    event.preventDefault();
    if (!activeTicket) return;
    const body = reply.trim();
    if (!body) {
      showToast.error("Write a reply before sending.");
      return;
    }
    if (body.length > 500) {
      showToast.error("Reply must be 500 characters or fewer.");
      return;
    }

    const message = {
      id: `MSG-${Date.now()}`,
      author: operatorName,
      role: "Operator" as const,
      time: `${formatReplyTime()} · local demo`,
      body,
    };

    setTickets((prev) =>
      prev.map((ticket) =>
        ticket.id === activeTicket.id
          ? {
              ...ticket,
              status: ticket.status === "open" ? "in_progress" : ticket.status,
              messages: [...ticket.messages, message],
            }
          : ticket
      )
    );
    setReply("");
    showToast.success("Reply added in local demo state (no message sent).");
  };

  const updateStatus = (ticket: OperatorSupportTicket, status: OperatorSupportStatus) => {
    setTickets((prev) =>
      prev.map((item) => (item.id === ticket.id ? { ...item, status } : item))
    );
    showToast.info(`${ticket.id} marked ${STATUS_LABEL[status]} locally (demo).`);
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-dark-primary/35 bg-dark-primary-container/60 px-2.5 py-0.5 font-mono text-mono-sm text-dark-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
            PASSENGER OPS · {activeRequestCount} ACTIVE THREADS · SAMPLE DATA
          </div>
          <h1 className="font-headline text-headline-md text-dark-on-surface">
            Authorized support &amp; complaints
          </h1>
          <p className="mt-1 max-w-2xl font-body text-body-md text-dark-on-surface-variant text-pretty">
            Scoped passenger messages and operational support requests for the assigned sample
            routes.
          </p>
        </div>
        <OperatorBadge tone="amber">{activeRequestCount} OPEN REQUESTS</OperatorBadge>
      </div>

      <div
        role="note"
        className="rounded-xl border border-amber/35 bg-amber-container/45 px-4 py-2.5 font-body text-body-sm text-on-amber-container"
      >
        Demo support queue — tickets and replies are sample data and stay in this browser tab.
        Replies are not delivered to passengers, and advisories below are manually entered samples,
        not live system alerts.
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Queue */}
        <div className="flex min-w-0 flex-col gap-3 lg:col-span-5">
          <div className={cn(operatorPanelTightClass, "flex flex-col gap-3")}>
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter support tickets">
              {FILTERS.map((item) => {
                const active = filter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(item.id)}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 font-label text-label-md transition-colors duration-state-change",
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

            <label className="relative">
              <span className="sr-only">Search tickets</span>
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-dark-on-surface-variant"
                aria-hidden="true"
              />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search ticket, requester, booking…"
                className={cn(operatorInputClass, "pl-9")}
              />
            </label>
          </div>

          {visibleTickets.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-dark-outline-variant bg-dark-surface/60 px-4 py-8 text-center">
              <LifeBuoy
                className="mx-auto mb-2 h-6 w-6 text-dark-on-surface-variant"
                aria-hidden="true"
              />
              <p className="font-title text-title-md text-dark-on-surface">No tickets in this view</p>
              <p className="mt-1 font-body text-body-sm text-dark-on-surface-variant">
                Try another status filter or clear the search.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilter("all");
                  setQuery("");
                }}
                className={cn(operatorSecondaryButtonClass, "mt-4")}
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {visibleTickets.map((ticket) => {
                const active = activeTicket?.id === ticket.id;
                return (
                  <button
                    key={ticket.id}
                    type="button"
                    onClick={() => setSelectedId(ticket.id)}
                    aria-current={active ? "true" : undefined}
                    className={cn(
                      "flex w-full cursor-pointer flex-col gap-1.5 rounded-2xl border p-3.5 text-left transition-all duration-state-change",
                      active
                        ? "border-dark-primary/50 bg-gradient-to-r from-dark-primary/15 via-dark-primary/5 to-transparent shadow-[var(--surface-card-shadow)]"
                        : "border-dark-outline-variant/80 bg-dark-surface/75 hover:border-dark-primary/40"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-mono-sm text-dark-primary">
                        #{ticket.id}
                      </span>
                      <OperatorBadge tone={STATUS_TONE[ticket.status]}>
                        {STATUS_LABEL[ticket.status]}
                      </OperatorBadge>
                    </div>
                    <span className="font-body text-body-md text-dark-on-surface">
                      {ticket.subject}
                    </span>
                    <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                      {ticket.trainRef}
                      {ticket.bookingRef ? ` · ${ticket.bookingRef}` : ""}
                    </span>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-body text-body-sm text-dark-on-surface-variant">
                        {ticket.requester} · {ticket.createdAt}
                      </span>
                      <OperatorBadge tone={ticket.priority === "high" ? "rose" : ticket.priority === "medium" ? "amber" : "slate"}>
                        {ticket.priority.toUpperCase()}
                      </OperatorBadge>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Thread detail */}
        <div className="min-w-0 lg:col-span-7">
          {activeTicket ? (
            <section className={cn(operatorPanelClass, "flex flex-col gap-4")}>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-dark-outline-variant/70 pb-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-title text-title-md text-dark-on-surface">
                      #{activeTicket.id} · {activeTicket.subject}
                    </h2>
                    <OperatorBadge tone={STATUS_TONE[activeTicket.status]}>
                      {STATUS_LABEL[activeTicket.status]}
                    </OperatorBadge>
                  </div>
                  <p className="mt-1 font-mono text-mono-sm text-dark-on-surface-variant">
                    {activeTicket.category} · {activeTicket.trainRef}
                    {activeTicket.bookingRef ? ` · Booking ${activeTicket.bookingRef}` : ""}
                  </p>
                  <p className="mt-0.5 font-body text-body-sm text-dark-on-surface-variant">
                    Requested by {activeTicket.requester} · {activeTicket.createdAt}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                {activeTicket.messages.map((message) => {
                  const staffMessage = message.role !== "Passenger";
                  return (
                    <div
                      key={message.id}
                      className={cn(
                        "rounded-xl border px-3.5 py-3",
                        staffMessage
                          ? "border-dark-primary/30 bg-dark-primary-container/25"
                          : "border-dark-outline-variant bg-dark-surface-container-low"
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-label text-label-md text-dark-on-surface">
                          {message.author}
                        </span>
                        <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                          {message.role} · {message.time}
                        </span>
                      </div>
                      <p className="mt-1.5 font-body text-body-md text-dark-on-surface text-pretty">
                        {message.body}
                      </p>
                    </div>
                  );
                })}
              </div>

              <form onSubmit={sendReply} className="flex flex-col gap-2.5 border-t border-dark-outline-variant/70 pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="support-reply"
                    className="font-mono text-mono-sm tracking-wider text-dark-on-surface-variant uppercase"
                  >
                    Reply as {operatorName}
                    {isSignedIn ? "" : " (demo operator)"}
                  </label>
                  <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                    {reply.length}/500
                  </span>
                </div>
                <textarea
                  id="support-reply"
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                  maxLength={500}
                  rows={3}
                  placeholder="Write an attributable reply for the passenger thread…"
                  className={cn(operatorInputClass, "h-auto py-2.5")}
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {activeTicket.status === "open" ? (
                      <button
                        type="button"
                        onClick={() => updateStatus(activeTicket, "in_progress")}
                        className={operatorSecondaryButtonClass}
                      >
                        Mark in progress
                      </button>
                    ) : null}
                    {activeTicket.status !== "resolved" ? (
                      <button
                        type="button"
                        onClick={() => updateStatus(activeTicket, "resolved")}
                        className={operatorSecondaryButtonClass}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Mark resolved
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => updateStatus(activeTicket, "open")}
                        className={operatorSecondaryButtonClass}
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        Reopen ticket
                      </button>
                    )}
                  </div>
                  <button type="submit" className={operatorPrimaryButtonClass}>
                    <Send className="h-4 w-4" aria-hidden="true" />
                    Send reply
                  </button>
                </div>
              </form>
            </section>
          ) : (
            <div className={cn(operatorPanelClass, "flex flex-col items-center py-12 text-center")}>
              <MessageSquare
                className="mb-2 h-6 w-6 text-dark-on-surface-variant"
                aria-hidden="true"
              />
              <p className="font-title text-title-md text-dark-on-surface">
                Select a ticket to open its thread
              </p>
              <p className="mt-1 font-body text-body-sm text-dark-on-surface-variant">
                Choose a request from the queue or reset the filters.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Operational advisories kept separate from passenger tickets */}
      <section className={cn(operatorPanelClass, "flex flex-col gap-4")}>
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-dark-outline-variant/70 pb-3">
          <div>
            <h2 className="flex items-center gap-2 font-title text-title-md text-dark-on-surface">
              <Megaphone className="h-4 w-4 text-amber" aria-hidden="true" />
              Operational advisories &amp; staff notices
            </h2>
            <p className="mt-0.5 font-body text-body-sm text-dark-on-surface-variant">
              Manually entered sample notices for internal coordination — not live system alerts.
            </p>
          </div>
          <OperatorBadge tone="slate">{OPERATOR_ADVISORIES.length} SAMPLE NOTICES</OperatorBadge>
        </div>

        {OPERATOR_ADVISORIES.length === 0 ? (
          <p className="rounded-xl border border-dashed border-dark-outline-variant px-4 py-6 text-center font-body text-body-sm text-dark-on-surface-variant">
            No operational notices recorded.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {OPERATOR_ADVISORIES.map((advisory) => (
              <article
                key={advisory.id}
                className="flex flex-col gap-2 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <OperatorBadge tone={SEVERITY_TONE[advisory.severity]}>
                    {advisory.severity.toUpperCase()}
                  </OperatorBadge>
                  <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                    {advisory.id}
                  </span>
                </div>
                <h3 className="font-title text-title-md text-dark-on-surface">{advisory.title}</h3>
                <p className="font-body text-body-sm text-dark-on-surface-variant text-pretty">
                  {advisory.detail}
                </p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-dark-outline-variant/60 pt-2 font-mono text-mono-sm text-dark-on-surface-variant">
                  <span>{advisory.scope}</span>
                  <span>{advisory.issuedAt}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
