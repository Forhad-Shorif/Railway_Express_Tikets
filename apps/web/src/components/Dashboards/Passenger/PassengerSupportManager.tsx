"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  LifeBuoy,
  MessageSquare,
  Plus,
  Send,
  Star,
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
  passengerLabelClass,
  passengerPanelClass,
  passengerPanelTightClass,
  passengerPrimaryButtonClass,
  passengerSecondaryButtonClass,
  type PassengerTone,
} from "@/components/Dashboards/Passenger/PassengerUi";
import { authClient } from "@/lib/auth-client";
import {
  PASSENGER_REVIEWS,
  PASSENGER_SUPPORT_TICKETS,
  type PassengerReview,
  type PassengerSupportStatus,
  type PassengerSupportTicket,
} from "@/lib/passenger-data";
import { cn } from "@/lib/utils";
import { showToast } from "@/lib/utils/toast";

type Filter = "all" | PassengerSupportStatus;

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "open", label: "Open" },
  { id: "resolved", label: "Resolved" },
];

const STATUS_TONE: Record<PassengerSupportStatus, PassengerTone> = {
  open: "amber",
  resolved: "emerald",
};

const STATUS_LABEL: Record<PassengerSupportStatus, string> = {
  open: "OPEN",
  resolved: "RESOLVED",
};

const CATEGORY_OPTIONS = ["Booking", "Refund", "Journey", "Payment", "Other"];

const formatReplyTime = () =>
  new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());

// Client-side support desk with local tickets, replies, and completed-journey reviews.
export default function PassengerSupportManager() {
  const { data: session } = authClient.useSession();
  const passengerName = session?.user?.name?.trim() || "Tanvir Ahmed";

  const [tickets, setTickets] = useState<PassengerSupportTicket[]>(
    PASSENGER_SUPPORT_TICKETS
  );
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(PASSENGER_SUPPORT_TICKETS[0].id);
  const [reply, setReply] = useState("");

  const [createOpen, setCreateOpen] = useState(false);
  const [createDraft, setCreateDraft] = useState({
    subject: "",
    category: CATEGORY_OPTIONS[0],
    bookingRef: "",
    message: "",
  });
  const [createError, setCreateError] = useState("");

  const [reviews, setReviews] = useState<PassengerReview[]>(PASSENGER_REVIEWS);
  const [ratings, setRatings] = useState<Record<string, number>>({});

  const counts = useMemo(
    () => ({
      all: tickets.length,
      open: tickets.filter((ticket) => ticket.status === "open").length,
      resolved: tickets.filter((ticket) => ticket.status === "resolved").length,
    }),
    [tickets]
  );

  const visibleTickets = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return tickets.filter((ticket) => {
      const filterMatch = filter === "all" || ticket.status === filter;
      const queryMatch =
        !needle ||
        [ticket.id, ticket.subject, ticket.category, ticket.bookingRef ?? ""]
          .join(" ")
          .toLowerCase()
          .includes(needle);
      return filterMatch && queryMatch;
    });
  }, [tickets, filter, query]);

  const activeTicket =
    visibleTickets.find((ticket) => ticket.id === selectedId) ?? visibleTickets[0];

  const openCreateDialog = () => {
    setCreateDraft({
      subject: "",
      category: CATEGORY_OPTIONS[0],
      bookingRef: "",
      message: "",
    });
    setCreateError("");
    setCreateOpen(true);
  };

  // Appends a passenger reply locally; no message is delivered to an operator.
  const sendReply = (event: React.FormEvent) => {
    event.preventDefault();
    if (!activeTicket) return;

    const body = reply.trim();
    if (!body) {
      showToast.error("Write a message before sending.");
      return;
    }
    if (body.length > 500) {
      showToast.error("Message must be 500 characters or fewer.");
      return;
    }

    const message = {
      id: `MSG-${Date.now()}`,
      author: passengerName,
      role: "Passenger" as const,
      time: `${formatReplyTime()} · local demo`,
      body,
    };

    setTickets((prev) =>
      prev.map((ticket) =>
        ticket.id === activeTicket.id
          ? {
              ...ticket,
              status: "open",
              messages: [...ticket.messages, message],
            }
          : ticket
      )
    );
    setReply("");
    showToast.success("Message added in local demo state (not sent).");
  };

  // Creates a new local ticket and selects it for the thread view.
  const handleCreateTicket = (event: React.FormEvent) => {
    event.preventDefault();
    const subject = createDraft.subject.trim();
    const bookingRef = createDraft.bookingRef.trim().toUpperCase();
    const message = createDraft.message.trim();

    if (subject.length < 5) {
      setCreateError("Subject must be at least 5 characters.");
      return;
    }
    if (subject.length > 80) {
      setCreateError("Subject must be 80 characters or fewer.");
      return;
    }
    if (message.length < 10) {
      setCreateError("Describe the issue in at least 10 characters.");
      return;
    }
    if (message.length > 500) {
      setCreateError("Message must be 500 characters or fewer.");
      return;
    }

    const maxNumber = tickets.reduce((max, ticket) => {
      const parsed = Number.parseInt(ticket.id.replace("SUP-", ""), 10);
      return Number.isFinite(parsed) && parsed > max ? parsed : max;
    }, 400);

    const newTicket: PassengerSupportTicket = {
      id: `SUP-${maxNumber + 1}`,
      subject,
      category: createDraft.category,
      status: "open",
      createdAt: "Just now",
      bookingRef: bookingRef || undefined,
      trainRef: "Not linked",
      messages: [
        {
          id: `MSG-${Date.now()}`,
          author: passengerName,
          role: "Passenger",
          time: "Just now · local demo",
          body: message,
        },
      ],
    };

    setTickets((prev) => [newTicket, ...prev]);
    setSelectedId(newTicket.id);
    setFilter("all");
    setQuery("");
    setCreateOpen(false);
    showToast.success(`${newTicket.id} created in local demo state (not submitted).`);
  };

  // Records one local review per completed booking; duplicates stay blocked in this tab.
  const submitReview = (bookingRef: string) => {
    const rating = ratings[bookingRef] ?? 0;
    if (rating < 1) {
      showToast.error("Select a star rating first.");
      return;
    }
    setReviews((prev) =>
      prev.map((review) =>
        review.bookingRef === bookingRef ? { ...review, reviewed: true } : review
      )
    );
    showToast.success(`Review for ${bookingRef} saved locally (demo only).`);
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-dark-primary/35 bg-dark-primary-container/60 px-2.5 py-0.5 font-mono text-mono-sm text-dark-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
            PASSENGER CARE · {counts.open} OPEN THREADS · SAMPLE DATA
          </div>
          <h1 className="font-headline text-headline-md text-dark-on-surface">
            Support tickets &amp; reviews
          </h1>
          <p className="mt-1 max-w-2xl font-body text-body-md text-dark-on-surface-variant text-pretty">
            Track your support conversations and rate completed journeys. Distinct from
            notification jobs.
          </p>
        </div>
        <button type="button" onClick={openCreateDialog} className={passengerPrimaryButtonClass}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          New support ticket
        </button>
      </div>

      <div
        role="note"
        className="rounded-xl border border-amber/35 bg-amber-container/45 px-4 py-2.5 font-body text-body-sm text-on-amber-container"
      >
        Demo passenger support — tickets and replies stay in this browser tab and are not delivered
        to staff. Reviews stay local and do not affect any live rating.
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Ticket queue */}
        <div className="flex min-w-0 flex-col gap-3 lg:col-span-5">
          <div className={cn(passengerPanelTightClass, "flex flex-col gap-3")}>
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="tablist"
              aria-label="Filter support tickets"
            >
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
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search ticket ID, subject, booking…"
                className={passengerInputClass}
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
                Try another status filter or create a new sample ticket.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilter("all");
                  setQuery("");
                }}
                className={cn(passengerSecondaryButtonClass, "mt-4")}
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
                    onClick={() => {
                      setSelectedId(ticket.id);
                      setReply("");
                    }}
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
                      <PassengerBadge tone={STATUS_TONE[ticket.status]}>
                        {STATUS_LABEL[ticket.status]}
                      </PassengerBadge>
                    </div>
                    <span className="font-body text-body-md text-dark-on-surface">
                      {ticket.subject}
                    </span>
                    <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                      {ticket.category}
                      {ticket.bookingRef ? ` · ${ticket.bookingRef}` : ""}
                    </span>
                    <span className="flex items-center justify-between gap-2 font-body text-body-sm text-dark-on-surface-variant">
                      <span>{ticket.createdAt}</span>
                      <span className="font-mono text-mono-sm">
                        {ticket.messages.length} message
                        {ticket.messages.length === 1 ? "" : "s"}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Thread detail */}
        <div className="min-w-0 lg:col-span-7">
          {activeTicket ? (
            <section className={cn(passengerPanelClass, "flex flex-col gap-4")}>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-dark-outline-variant/70 pb-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-title text-title-md text-dark-on-surface">
                      #{activeTicket.id} · {activeTicket.subject}
                    </h2>
                    <PassengerBadge tone={STATUS_TONE[activeTicket.status]}>
                      {STATUS_LABEL[activeTicket.status]}
                    </PassengerBadge>
                  </div>
                  <p className="mt-1 font-mono text-mono-sm text-dark-on-surface-variant">
                    {activeTicket.category}
                    {activeTicket.bookingRef ? ` · Booking ${activeTicket.bookingRef}` : ""}
                    {activeTicket.trainRef ? ` · ${activeTicket.trainRef}` : ""}
                  </p>
                  <p className="mt-0.5 font-body text-body-sm text-dark-on-surface-variant">
                    Opened {activeTicket.createdAt}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                {activeTicket.messages.map((message) => {
                  const fromSupport = message.role === "Support";
                  return (
                    <div
                      key={message.id}
                      className={cn(
                        "rounded-xl border px-3.5 py-3",
                        fromSupport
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
                    htmlFor="passenger-reply"
                    className="font-mono text-mono-sm tracking-wider text-dark-on-surface-variant uppercase"
                  >
                    Reply to this ticket
                  </label>
                  <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                    {reply.length}/500
                  </span>
                </div>
                <textarea
                  id="passenger-reply"
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                  maxLength={500}
                  rows={3}
                  placeholder="Write a message for the support desk…"
                  className={cn(passengerInputClass, "h-auto py-2.5")}
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-body text-body-sm text-dark-on-surface-variant">
                    Replying as {passengerName} (demo only)
                  </span>
                  <button type="submit" className={passengerPrimaryButtonClass}>
                    <Send className="h-4 w-4" aria-hidden="true" />
                    Send message
                  </button>
                </div>
              </form>
            </section>
          ) : (
            <div className={cn(passengerPanelClass, "flex flex-col items-center py-12 text-center")}>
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

      {/* Completed journey reviews */}
      <section className={cn(passengerPanelClass, "flex flex-col gap-4")}>
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-dark-outline-variant/70 pb-3">
          <div>
            <h2 className="font-title text-title-md text-dark-on-surface">
              Completed journey reviews
            </h2>
            <p className="mt-0.5 font-body text-body-sm text-dark-on-surface-variant">
              Reviews unlock only after a journey is completed. One review per booking in this
              local demo.
            </p>
          </div>
          <PassengerBadge tone="slate">SAMPLE JOURNEYS</PassengerBadge>
        </div>

        {reviews.length === 0 ? (
          <p className="rounded-xl border border-dashed border-dark-outline-variant px-4 py-6 text-center font-body text-body-sm text-dark-on-surface-variant">
            No completed journeys to review yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {reviews.map((review) => {
              const currentRating = ratings[review.bookingRef] ?? 0;
              return (
                <article
                  key={review.bookingRef}
                  className="flex flex-col gap-3 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-title text-title-md text-dark-on-surface">
                        {review.trainName} ({review.trainNumber})
                      </h3>
                      <p className="mt-0.5 font-mono text-mono-sm text-dark-on-surface-variant">
                        {review.bookingRef} · {review.date}
                      </p>
                    </div>
                    {review.reviewed ? (
                      <PassengerBadge tone="emerald">
                        <CheckCircle2 className="mr-1 h-3 w-3" aria-hidden="true" />
                        REVIEW SAVED
                      </PassengerBadge>
                    ) : (
                      <PassengerBadge tone="amber">ELIGIBLE</PassengerBadge>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div
                      className="flex items-center gap-1"
                      role="group"
                      aria-label={`Rate journey ${review.bookingRef}`}
                    >
                      {[1, 2, 3, 4, 5].map((star) => {
                        const filled = !review.reviewed && star <= currentRating;
                        return (
                          <button
                            key={star}
                            type="button"
                            disabled={review.reviewed}
                            onClick={() =>
                              setRatings((prev) => ({
                                ...prev,
                                [review.bookingRef]: star,
                              }))
                            }
                            aria-label={`${star} star${star === 1 ? "" : "s"}`}
                            aria-pressed={filled}
                            className={cn(
                              "rounded p-0.5 transition-colors duration-state-change disabled:cursor-not-allowed",
                              review.reviewed
                                ? "cursor-default text-dark-on-surface-variant/50"
                                : "cursor-pointer text-dark-on-surface-variant hover:text-amber"
                            )}
                          >
                            <Star
                              className={cn(
                                "h-5 w-5",
                                filled ? "fill-current text-amber" : "",
                                review.reviewed ? "text-emerald" : ""
                              )}
                              aria-hidden="true"
                            />
                          </button>
                        );
                      })}
                    </div>
                    <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                      {review.reviewed
                        ? "Saved locally"
                        : currentRating > 0
                          ? `${currentRating}/5 selected`
                          : "Tap a star to rate"}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={review.reviewed || currentRating < 1}
                    onClick={() => submitReview(review.bookingRef)}
                    className={cn(passengerPrimaryButtonClass, "self-start")}
                  >
                    {review.reviewed ? "Review submitted (demo)" : "Submit review"}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* New ticket dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-title text-title-md text-dark-on-surface">
              New support ticket
            </DialogTitle>
            <DialogDescription className="font-body text-body-sm text-dark-on-surface-variant">
              Create a sample request locally. Tickets are not submitted to support staff.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateTicket} noValidate className="flex flex-col gap-3">
            {createError ? (
              <p
                role="alert"
                className="rounded-xl border border-dark-error/40 bg-dark-error-container/70 px-3 py-2 font-body text-body-sm text-dark-on-error-container"
              >
                {createError}
              </p>
            ) : null}

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ticket-subject" className={passengerLabelClass}>
                Subject
              </label>
              <input
                id="ticket-subject"
                value={createDraft.subject}
                onChange={(event) =>
                  setCreateDraft((prev) => ({ ...prev, subject: event.target.value }))
                }
                maxLength={80}
                placeholder="e.g. Seat refund timeline"
                className={passengerInputClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="ticket-category" className={passengerLabelClass}>
                  Category
                </label>
                <select
                  id="ticket-category"
                  value={createDraft.category}
                  onChange={(event) =>
                    setCreateDraft((prev) => ({ ...prev, category: event.target.value }))
                  }
                  className={passengerInputClass}
                >
                  {CATEGORY_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="ticket-booking" className={passengerLabelClass}>
                  Booking ref (optional)
                </label>
                <input
                  id="ticket-booking"
                  value={createDraft.bookingRef}
                  onChange={(event) =>
                    setCreateDraft((prev) => ({ ...prev, bookingRef: event.target.value }))
                  }
                  maxLength={20}
                  placeholder="e.g. RP-8942"
                  className={passengerInputClass}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ticket-message" className={passengerLabelClass}>
                Describe the issue
              </label>
              <textarea
                id="ticket-message"
                value={createDraft.message}
                onChange={(event) =>
                  setCreateDraft((prev) => ({ ...prev, message: event.target.value }))
                }
                maxLength={500}
                rows={4}
                placeholder="Explain what happened and what you need help with…"
                className={cn(passengerInputClass, "h-auto py-2.5")}
              />
              <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                {createDraft.message.length}/500
              </span>
            </div>

            <DialogFooter>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className={passengerSecondaryButtonClass}
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Cancel
              </button>
              <button type="submit" className={passengerPrimaryButtonClass}>
                Create ticket (demo)
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
