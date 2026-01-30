"use client";

import { Section } from "@/components/ui/Section";
import { Separator } from "@/components/ui/separator";

const audience = [
  "Privacy-preserving DeFi applications",
  "Confidential payment systems and payroll",
  "On-chain organizations requiring financial privacy",
];

export function DesignedFor() {
  return (
    <Section className="bg-primary text-primary-foreground">
      <div className="md:flex md:justify-between md:items-start">
        <div className="md:w-1/3 mb-10 md:mb-0">
          <h2 className="text-3xl font-semibold tracking-tight">
            Built for
          </h2>
        </div>

        <div className="md:w-2/3 space-y-0">
          {audience.map((item, index) => (
            <div key={index}>
              <div className="py-6">
                <p className="text-xl md:text-2xl text-primary-foreground/90 font-light">
                  {item}
                </p>
              </div>
              {index < audience.length - 1 && (
                <Separator className="bg-primary-foreground/20" />
              )}
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
