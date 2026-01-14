"use client";

import { Section } from "@/components/ui/Section";

const stack = [
  "Solana programs and PDAs",
  "Confidential SPL tokens",
  "Zero-knowledge verification",
  "Compliance-aware disclosure",
];

export function Technical() {
  return (
    <Section>
      <div className="grid md:grid-cols-2 gap-12">
        <div>
          <h2 className="text-3xl font-semibold mb-6 tracking-tight">
            Built on modern privacy primitives
          </h2>
        </div>
        
        <div className="grid grid-cols-1 gap-y-4 gap-x-8">
          {stack.map((item, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="h-1.5 w-1.5 rounded-full bg-primary/40" />
              <span className="text-lg font-mono text-primary/80">
                {item}
              </span>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
