"use client";

import { Section } from "@/components/ui/Section";
import { cn } from "@/lib/utils";

const audience = [
  "DAOs and on-chain organizations",
  "Crypto-native startups",
  "Teams requiring payroll privacy without regulatory risk",
];

export function DesignedFor() {
  return (
    <Section className="bg-[var(--veil-text)] text-[var(--veil-bg)]" containerClassName="md:flex md:justify-between md:items-start">
      <div className="md:w-1/3 mb-10 md:mb-0">
        <h2 className="text-3xl font-semibold tracking-tight text-[var(--veil-bg)]">
          Designed for
        </h2>
      </div>
      
      <div className="md:w-2/3 grid gap-6">
        {audience.map((item, index) => (
          <div key={index} className="border-b border-white/20 pb-6 last:border-0 last:pb-0">
             <p className="text-xl md:text-2xl text-[var(--veil-bg)]/90 font-light">
               {item}
             </p>
          </div>
        ))}
      </div>
    </Section>
  );
}
