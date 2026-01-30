"use client";

import { Section } from "@/components/ui/Section";
import { Badge } from "@/components/ui/badge";

export function Status() {
  return (
    <Section className="bg-muted/50">
      <div className="flex flex-col md:flex-row gap-8 md:items-baseline">
        <h2 className="text-sm font-semibold min-w-32 uppercase tracking-widest text-muted-foreground">
          Status
        </h2>

        <div className="space-y-4">
          <p className="text-lg md:text-xl font-medium">
            CVCT is currently under active development as part of the Solana
            Privacy Hackathon. VeilPay Payroll is our reference implementation.
          </p>
          <Badge variant="secondary" className="font-mono text-xs">
            Experimental software. Not production-ready.
          </Badge>
        </div>
      </div>
    </Section>
  );
}
