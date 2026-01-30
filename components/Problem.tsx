"use client";

import { Section } from "@/components/ui/Section";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Eye, Unlock, ShieldAlert } from "lucide-react";

const problems = [
  {
    icon: Eye,
    text: "Token balances are fully visible on-chain",
  },
  {
    icon: Unlock,
    text: "Transaction amounts are publicly exposed",
  },
  {
    icon: ShieldAlert,
    text: "Financial privacy requires off-chain or centralized solutions",
  },
];

export function Problem() {
  return (
    <Section className="bg-muted/50 border-y">
      <div className="grid md:grid-cols-2 gap-12 items-center">
        <div>
          <h2 className="text-3xl md:text-4xl font-semibold mb-6 tracking-tight">
            Public blockchains leak sensitive financial data.
          </h2>
        </div>

        <div className="space-y-4">
          {problems.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="border-0 shadow-none bg-background/50">
                <CardContent className="flex items-start gap-4 pt-4 pb-4">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <item.icon className="size-5 text-primary" />
                  </div>
                  <p className="text-lg text-muted-foreground">{item.text}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </Section>
  );
}
