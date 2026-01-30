"use client";

import { Section } from "@/components/ui/Section";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Lock, Send, Layers } from "lucide-react";

const features = [
  {
    icon: Lock,
    title: "Encrypted Balances",
    description:
      "Token balances are never visible on-chain, even to validators. Only the owner can decrypt their balance.",
  },
  {
    icon: Send,
    title: "Confidential Transfers",
    description:
      "Transfer amounts remain encrypted throughout the transaction. Recipients see their new balance, not the amount sent.",
  },
  {
    icon: Layers,
    title: "Programmable Privacy",
    description:
      "Build privacy-preserving applications with encrypted state. Selective disclosure enables compliance when needed.",
  },
];

export function CVCTOverview() {
  return (
    <Section id="cvct-protocol">
      <div className="max-w-4xl mx-auto text-center mb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl md:text-4xl font-semibold mb-4 tracking-tight">
            What is CVCT?
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            CVCT (Confidential Value Confidential Transfer) is a token protocol
            that keeps balances and transfer amounts encrypted on-chain using
            Fully Homomorphic Encryption (FHE).
          </p>
        </motion.div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {features.map((feature, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="h-full border-0 shadow-none bg-muted/50">
              <CardContent className="pt-6">
                <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <feature.icon className="size-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.4 }}
        className="mt-12 p-6 rounded-2xl bg-primary/5 border border-primary/10"
      >
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="flex-1">
            <h3 className="text-lg font-semibold mb-2">
              Powered by Inco Network
            </h3>
            <p className="text-muted-foreground">
              CVCT leverages Inco&apos;s Lightning coprocessor for FHE operations,
              enabling encrypted computation directly on Solana without
              compromising performance or security.
            </p>
          </div>
          <div className="flex gap-4 shrink-0">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">FHE</div>
              <div className="text-xs text-muted-foreground">Encryption</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">+</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">Solana</div>
              <div className="text-xs text-muted-foreground">Performance</div>
            </div>
          </div>
        </div>
      </motion.div>
    </Section>
  );
}
