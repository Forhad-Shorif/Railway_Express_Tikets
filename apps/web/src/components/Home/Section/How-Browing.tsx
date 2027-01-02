import React from "react";
import { Compass, Armchair, QrCode, TicketCheck } from "lucide-react";

interface BookingStep {
  stepNumber: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const BOOKING_STEPS: BookingStep[] = [
  {
    stepNumber: "01",
    title: "Search your journey",
    description:
      "Pick departure, destination, journey date, and passenger count to find matching trains.",
    icon: Compass,
  },
  {
    stepNumber: "02",
    title: "Select train and class",
    description:
      "Compare departure times, duration, class fares, and seats left on direct routes.",
    icon: Armchair,
  },
  {
    stepNumber: "03",
    title: "Add passenger details",
    description:
      "Enter 1–8 passengers and review the server-calculated fare. No payment is collected in this pilot.",
    icon: TicketCheck,
  },
  {
    stepNumber: "04",
    title: "Get your booking ticket",
    description:
      "Confirmed bookings appear in My Bookings with a ticket number and auto-assigned seat references.",
    icon: QrCode,
  },
];

// Four-step booking guide: 1-up mobile, 2-up tablet, 4-up desktop.
export default function HowBooking() {
  return (
    <section
      id="how-booking-works"
      aria-labelledby="how-booking-works-heading"
      className="border-t border-dark-outline-variant bg-dark-background py-8 sm:py-10"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 sm:px-6">
        <div className="max-w-2xl">
          <h2
            id="how-booking-works-heading"
            className="font-headline text-headline-md text-dark-on-surface sm:text-headline-lg"
          >
            How booking works
          </h2>
          <p className="mt-1.5 font-body text-body-sm text-dark-on-surface-variant sm:text-body-md">
            Four clear steps from searching your route to boarding your train across Bangladesh.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {BOOKING_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.stepNumber}
                className="flex min-w-0 flex-col gap-2.5 rounded-lg border border-dark-outline-variant bg-dark-surface/80 p-4 backdrop-blur-md transition-colors duration-state-change hover:border-dark-primary/50 sm:p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-mono-sm tracking-wider text-dark-primary">
                    STEP {item.stepNumber}
                  </span>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-dark-surface-container-high text-dark-primary">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
                <h3 className="font-title text-title-md text-dark-on-surface">
                  {item.title}
                </h3>
                <p className="font-body text-body-sm leading-relaxed text-dark-on-surface-variant">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
