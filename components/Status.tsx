"use client";

import { Section } from "@/components/ui/Section";

export function Status() {
  return (
    <Section className="py-12 md:py-16 bg-primary/5">
      <div className="flex flex-col md:flex-row gap-8 md:items-baseline">
        <h2 className="text-xl font-semibold min-w-32 uppercase tracking-widest text-primary/40">
          Status
        </h2>
        
        <div className="space-y-4">
          <p className="text-lg md:text-xl font-medium">
            VeilPay is currently under active development as part of the Solana Privacy Hackathon.
          </p>
          <p className="text-sm text-primary/60 font-mono bg-white/50 inline-block px-2 py-1 rounded">
            Experimental software. Not production-ready.
          </p>
        </div>
      </div>
    </Section>
  );
}
