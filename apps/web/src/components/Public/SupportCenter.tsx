"use client";

import React, { useMemo, useState } from "react";
import {
  BellRing,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  QrCode,
  Search,
  Send,
  Ticket,
} from "lucide-react";

import { cn } from "@/lib/utils";

type Topic = "all" | "booking" | "payment" | "travel";

const TOPICS: { id: Topic; label: string }[] = [
  { id: "all", label: "All Topics" },
  { id: "booking", label: "Bookings & Holds" },
  { id: "payment", label: "Payments & Refunds" },
  { id: "travel", label: "Boarding & Alerts" },
];

const TOPIC_LABEL: Record<Exclude<Topic, "all">, string> = {
  booking: "Bookings & Holds",
  payment: "Payments & Refunds",
  travel: "Boarding & Alerts",
};

const TOPIC_CARDS = [
  {
    id: "seat-holds",
    topic: "booking" as const,
    tag: "10 MIN HOLD",
    title: "Seat holds & coach splitting",
    description:
      "Seats are held for 10 minutes at checkout. Single-coach mode keeps groups together; split-coach mode requires explicit selection.",
    icon: Ticket,
    tone: "primary",
  },
  {
    id: "payments",
    topic: "payment" as const,
    tag: "AUTO LEDGER",
    title: "Payments & refund timeline",
    description:
      "Track server-verified transactions and separate refund settlements from the Passenger Payments ledger once live payments are connected.",
    icon: CreditCard,
    tone: "emerald",
  },
  {
    id: "alerts",
    topic: "travel" as const,
    tag: "24H / 4H ALERTS",
    title: "Schedule changes & reminders",
    description:
      "Confirmed bookings are designed to receive 24h and 4h departure reminders (Asia/Dhaka), recalculated when a train schedule updates.",
    icon: BellRing,
    tone: "amber",
  },
  {
    id: "qr",
    topic: "travel" as const,
    tag: "E-TICKET QR",
    title: "Ticket download & boarding",
    description:
      "View or download confirmed tickets from My Bookings. Saved searches and travel plans are planning tools, not boarding passes.",
    icon: QrCode,
    tone: "primary",
  },
];

const FAQS = [
  {
    id: "hold-expire",
    topic: "booking" as const,
    question: "What happens if my 10-minute seat hold expires before payment?",
    answer:
      "Unpaid seats are released back to live inventory when the hold timer ends. You can re-select available seats from the coach map and start a fresh checkout.",
  },
  {
    id: "refund-time",
    topic: "payment" as const,
    question: "How long does a cancellation refund take to settle?",
    answer:
      "Timing depends on the review outcome and payment channel. The Refunds & Claims page shows a sample estimate; live settlement tracking will appear once the refunds API is connected.",
  },
  {
    id: "delays",
    topic: "travel" as const,
    question: "Where can I check train delays or track maintenance blocks?",
    answer:
      "The Service Notices page lists sample advisories, and the Live Train Status page previews the telemetry layout with clearly labeled demo data. Live updates are not connected yet.",
  },
  {
    id: "coach-split",
    topic: "booking" as const,
    question: "Can I split a group across multiple coaches?",
    answer:
      "Single-coach mode keeps a group together when one coach has enough seats for the selected route segment. Multi-coach splitting requires explicit selection during checkout.",
  },
  {
    id: "eticket",
    topic: "travel" as const,
    question: "Where do I download my e-ticket?",
    answer:
      "Confirmed tickets and QR boarding passes are listed in My Bookings inside the passenger dashboard.",
  },
  {
    id: "server-fare",
    topic: "payment" as const,
    question: "Are fares previewed in the browser authoritative?",
    answer:
      "No. Final fares and fees are calculated on the server; browser previews are estimates only.",
  },
];

const TONE_CLASSES: Record<string, { iconWrap: string; tag: string }> = {
  primary: { iconWrap: "bg-dark-primary/15 text-dark-primary", tag: "text-dark-primary" },
  emerald: { iconWrap: "bg-emerald/15 text-emerald", tag: "text-emerald" },
  amber: { iconWrap: "bg-amber/15 text-amber", tag: "text-amber" },
};

const inputClass =
  "w-full rounded-lg border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-2.5 font-body text-body-md text-dark-on-surface outline-none transition-colors placeholder:text-dark-on-surface-variant/70 focus:border-dark-primary focus:ring-2 focus:ring-dark-primary-container";
const labelClass = "flex flex-col gap-1.5 font-label text-label-md text-dark-on-surface";

interface TicketForm {
  name: string;
  email: string;
  topic: string;
  pnr: string;
  message: string;
}

const INITIAL_TICKET: TicketForm = {
  name: "",
  email: "",
  topic: "Booking issue",
  pnr: "",
  message: "",
};

// Filterable help topics, FAQs, and a validated demo support ticket form.
export default function SupportCenter() {
  const [topic, setTopic] = useState<Topic>("all");
  const [query, setQuery] = useState("");

  const [form, setForm] = useState<TicketForm>(INITIAL_TICKET);
  const [errors, setErrors] = useState<Partial<Record<keyof TicketForm, string>>>({});
  const [submitted, setSubmitted] = useState<string | null>(null);

  const term = query.trim().toLowerCase();

  const filteredCards = useMemo(
    () =>
      TOPIC_CARDS.filter((card) => {
        const topicMatch = topic === "all" || card.topic === topic;
        const queryMatch =
          !term ||
          `${card.title} ${card.description} ${card.tag}`.toLowerCase().includes(term);
        return topicMatch && queryMatch;
      }),
    [topic, term]
  );

  const filteredFaqs = useMemo(
    () =>
      FAQS.filter((faq) => {
        const topicMatch = topic === "all" || faq.topic === topic;
        const queryMatch =
          !term || `${faq.question} ${faq.answer}`.toLowerCase().includes(term);
        return topicMatch && queryMatch;
      }),
    [topic, term]
  );

  const updateField = (field: keyof TicketForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setSubmitted(null);
  };

  const handleTicketSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: Partial<Record<keyof TicketForm, string>> = {};

    if (form.name.trim().length < 2) nextErrors.name = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (form.message.trim().length < 10) {
      nextErrors.message = "Message must be at least 10 characters.";
    } else if (form.message.length > 1000) {
      nextErrors.message = "Message must be 1000 characters or fewer.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setSubmitted(null);
      return;
    }

    setSubmitted(
      "Demo support inbox — your ticket was not sent. Once support messaging is connected, requests will be routed to the operations desk."
    );
    setForm(INITIAL_TICKET);
  };

  const resetFilters = () => {
    setTopic("all");
    setQuery("");
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter help topics">
          {TOPICS.map((item) => {
            const active = topic === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTopic(item.id)}
                className={cn(
                  "rounded-xl border px-3 py-1.5 font-label text-label-md transition-colors duration-state-change",
                  active
                    ? "border-dark-primary/40 bg-dark-primary-container text-dark-on-primary-container"
                    : "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant hover:text-dark-on-surface"
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <label className="relative flex items-center sm:w-64">
          <Search
            className="pointer-events-none absolute left-3 h-4 w-4 text-dark-on-surface-variant"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search help topics and FAQs"
            placeholder="Search FAQs, refunds, PNR..."
            className="h-9 w-full rounded-xl border border-dark-outline-variant bg-dark-surface-container-low pr-3 pl-9 font-body text-body-sm text-dark-on-surface outline-none placeholder:text-dark-on-surface-variant/70 focus:border-dark-primary focus:ring-1 focus:ring-dark-primary"
          />
        </label>
      </div>

      {filteredCards.length === 0 && filteredFaqs.length === 0 ? (
        <div className="rounded-lg border border-dashed border-dark-outline-variant bg-dark-surface/60 px-4 py-10 text-center">
          <p className="font-title text-title-md text-dark-on-surface">No help topics found</p>
          <p className="mt-1 font-body text-body-sm text-dark-on-surface-variant">
            Try a different keyword or topic filter.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-lg border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-1.5 font-label text-label-md text-dark-on-surface transition-colors hover:border-dark-primary/60 hover:text-dark-primary"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <>
          {filteredCards.length > 0 && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredCards.map((card) => {
                const Icon = card.icon;
                const tone = TONE_CLASSES[card.tone];
                return (
                  <article
                    key={card.id}
                    className="flex flex-col gap-3 rounded-2xl border border-dark-outline-variant/80 bg-dark-surface/80 p-5 backdrop-blur-md transition-colors hover:border-dark-primary/50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl", tone.iconWrap)}>
                        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                      <span className={cn("font-mono text-mono-sm", tone.tag)}>{card.tag}</span>
                    </div>
                    <h2 className="font-title text-title-md text-dark-on-surface">{card.title}</h2>
                    <p className="font-body text-body-sm text-dark-on-surface-variant text-pretty">
                      {card.description}
                    </p>
                  </article>
                );
              })}
            </div>
          )}

          {filteredFaqs.length > 0 && (
            <section aria-labelledby="faq-heading" className="flex flex-col gap-3">
              <div>
                <h2 id="faq-heading" className="font-title text-title-lg text-dark-on-surface">
                  Frequently asked questions
                </h2>
                <p className="font-body text-body-sm text-dark-on-surface-variant">
                  Static guidance · {filteredFaqs.length} of {FAQS.length} questions
                </p>
              </div>
              <div className="flex flex-col gap-2">
                {filteredFaqs.map((faq) => (
                  <details
                    key={faq.id}
                    className="group rounded-lg border border-dark-outline-variant bg-dark-surface/80 px-4 py-3 backdrop-blur-md"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-label text-label-lg text-dark-on-surface">
                      <span>{faq.question}</span>
                      <ChevronDown
                        className="h-4 w-4 shrink-0 text-dark-on-surface-variant transition-transform group-open:rotate-180"
                        aria-hidden="true"
                      />
                    </summary>
                    <p className="mt-2 font-body text-body-sm text-dark-on-surface-variant text-pretty">
                      {faq.answer}
                    </p>
                    <p className="mt-2 font-mono text-mono-sm text-dark-primary">
                      {TOPIC_LABEL[faq.topic]}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <section
        id="ticket-form"
        aria-labelledby="ticket-form-heading"
        className="scroll-mt-24 rounded-lg border border-dark-outline-variant bg-dark-surface/80 p-5 backdrop-blur-md sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="ticket-form-heading" className="font-title text-title-lg text-dark-on-surface">
              Open a support ticket
            </h2>
            <p className="font-body text-body-sm text-dark-on-surface-variant">
              Demo form only — messages are validated in the browser and not delivered.
            </p>
          </div>
          <span className="font-mono text-mono-sm text-dark-on-surface-variant">DEMO INBOX</span>
        </div>

        <form onSubmit={handleTicketSubmit} className="mt-4 flex flex-col gap-4" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className={labelClass} htmlFor="ticket-name">
              Full name
              <input
                id="ticket-name"
                type="text"
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                maxLength={80}
                autoComplete="name"
                aria-invalid={Boolean(errors.name)}
                className={inputClass}
              />
              {errors.name && (
                <span role="alert" className="font-body text-body-sm text-dark-error">
                  {errors.name}
                </span>
              )}
            </label>

            <label className={labelClass} htmlFor="ticket-email">
              Email
              <input
                id="ticket-email"
                type="email"
                value={form.email}
                onChange={(event) => updateField("email", event.target.value)}
                maxLength={120}
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
                className={inputClass}
              />
              {errors.email && (
                <span role="alert" className="font-body text-body-sm text-dark-error">
                  {errors.email}
                </span>
              )}
            </label>

            <label className={labelClass} htmlFor="ticket-topic">
              Topic
              <select
                id="ticket-topic"
                value={form.topic}
                onChange={(event) => updateField("topic", event.target.value)}
                className={inputClass}
              >
                <option>Booking issue</option>
                <option>Payment / refund</option>
                <option>Schedule / alert</option>
                <option>Other</option>
              </select>
            </label>

            <label className={labelClass} htmlFor="ticket-pnr">
              Booking PNR (optional)
              <input
                id="ticket-pnr"
                type="text"
                value={form.pnr}
                onChange={(event) => updateField("pnr", event.target.value)}
                maxLength={40}
                placeholder="WR-2026-001265"
                className={inputClass}
              />
            </label>
          </div>

          <label className={labelClass} htmlFor="ticket-message">
            Message
            <textarea
              id="ticket-message"
              rows={4}
              value={form.message}
              onChange={(event) => updateField("message", event.target.value)}
              maxLength={1000}
              aria-invalid={Boolean(errors.message)}
              className={cn(inputClass, "resize-y")}
            />
            <span className="flex justify-between font-body text-body-sm text-dark-on-surface-variant">
              <span>{errors.message ? <span role="alert" className="text-dark-error">{errors.message}</span> : "Include your journey date and train number if relevant."}</span>
              <span className="font-mono">{form.message.length}/1000</span>
            </span>
          </label>

          {submitted && (
            <p
              role="status"
              className="flex items-start gap-2 rounded-lg border border-emerald/30 bg-emerald-container/50 px-3 py-2 font-body text-body-sm text-on-emerald-container"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
              {submitted}
            </p>
          )}

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-dark-primary px-4 py-2.5 font-label text-label-md text-dark-on-primary shadow-[0_0_16px_rgba(34,211,238,0.25)] transition-opacity hover:opacity-90 sm:self-start"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            Send demo ticket
          </button>
        </form>
      </section>
    </div>
  );
}
