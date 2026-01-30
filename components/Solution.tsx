"use client";

import { Section } from "@/components/ui/Section";
import { motion } from "framer-motion";

const solutions = [
  "Fully encrypted token balances using Inco FHE",
  "Confidential transfers with encrypted amounts",
  "Programmable privacy with selective disclosure",
];

export function Solution() {
  return (
    <Section id="how-it-works">
      <div className="max-w-3xl">
        <h2 className="text-3xl md:text-4xl font-semibold mb-12 tracking-tight">
          How CVCT works
        </h2>

        <div className="space-y-8">
          {solutions.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group pl-8 relative border-l-2 border-border hover:border-primary transition-colors"
            >
              <p className="text-xl md:text-2xl font-light text-muted-foreground group-hover:text-foreground transition-colors">
                {item}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </Section>
  );
}
