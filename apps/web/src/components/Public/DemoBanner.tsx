import React from "react";
import { Info } from "lucide-react";

export default function DemoBanner({ children }: { children: React.ReactNode }) {
  return (
    <div
      role="note"
      className="flex items-start gap-2.5 rounded-lg border border-amber/35 bg-amber-container/45 px-4 py-2.5 font-body text-body-sm text-on-amber-container"
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber" aria-hidden="true" />
      <p className="text-pretty">{children}</p>
    </div>
  );
}
