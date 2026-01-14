"use client";

import { Section } from "@/components/ui/Section";
import { motion } from "framer-motion";
import { Eye, Unlock, ShieldAlert } from "lucide-react";

const problems = [
  {
    icon: Eye,
    text: "Salaries are fully visible on-chain",
  },
  {
    icon: Unlock,
    text: "Headcount and compensation structure are exposed",
  },
  {
    icon: ShieldAlert,
    text: "Existing solutions sacrifice privacy or compliance",
  },
];

export function Problem() {
  return (
    <Section className="bg-white/50 border-y border-primary/5">
      <div className="grid md:grid-cols-2 gap-12 items-center">
        <div>
          <h2 className="text-3xl md:text-4xl font-semibold mb-6 tracking-tight">
            Public blockchains leak payroll data.
          </h2>
        </div>
        
        <div className="space-y-6">
          {problems.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="flex items-start gap-4"
            >
              <div className="p-2 bg-primary/5 rounded-lg mt-1">
                <item.icon className="w-5 h-5 text-primary" />
              </div>
              <p className="text-lg text-primary/80">{item.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </Section>
  );
}
