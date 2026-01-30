"use client";

import { Section } from "@/components/ui/Section";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import {
  Banknote,
  LineChart,
  Vote,
  Gavel,
  Gamepad2,
  Building2,
} from "lucide-react";

const useCases = [
  {
    icon: Banknote,
    title: "Confidential Payroll",
    description:
      "Pay team members without exposing salaries, headcount, or compensation structure on-chain.",
    status: "Reference Implementation",
    statusVariant: "default" as const,
    features: ["Encrypted rates", "Batch payments", "Audit trails"],
  },
  {
    icon: LineChart,
    title: "Private DeFi",
    description:
      "Trade, lend, and borrow without revealing your positions or strategy to competitors.",
    status: "Coming Soon",
    statusVariant: "secondary" as const,
    features: ["Hidden balances", "Private swaps", "Confidential lending"],
  },
  {
    icon: Vote,
    title: "Confidential Voting",
    description:
      "On-chain governance where votes remain private until results are revealed.",
    status: "Coming Soon",
    statusVariant: "secondary" as const,
    features: ["Secret ballots", "Verifiable results", "Sybil resistant"],
  },
  {
    icon: Gavel,
    title: "Sealed-Bid Auctions",
    description:
      "Fair auctions where bids are encrypted until the auction closes.",
    status: "Coming Soon",
    statusVariant: "secondary" as const,
    features: ["Hidden bids", "Fair reveal", "No front-running"],
  },
  {
    icon: Gamepad2,
    title: "Private Gaming",
    description:
      "In-game economies with hidden inventories, balances, and transactions.",
    status: "Coming Soon",
    statusVariant: "secondary" as const,
    features: ["Hidden assets", "Private trades", "Anti-cheat"],
  },
  {
    icon: Building2,
    title: "Enterprise Treasury",
    description:
      "Corporate treasury management with confidential fund allocations.",
    status: "Coming Soon",
    statusVariant: "secondary" as const,
    features: ["Private reserves", "Compliance ready", "Multi-sig support"],
  },
];

export function UseCases() {
  return (
    <Section id="use-cases">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center mb-12"
      >
        <Badge variant="outline" className="mb-4 font-mono text-xs">
          USE CASES
        </Badge>
        <h2 className="text-3xl md:text-4xl font-semibold mb-4 tracking-tight">
          Build Privacy-Preserving Applications
        </h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          CVCT provides the primitives for any application that needs confidential
          on-chain state. Here are some examples of what you can build.
        </p>
      </motion.div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {useCases.map((useCase, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="h-full hover:border-primary/50 transition-all hover:shadow-lg group">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <useCase.icon className="size-6 text-primary" />
                  </div>
                  <Badge variant={useCase.statusVariant} className="text-xs">
                    {useCase.status}
                  </Badge>
                </div>
                <h3 className="text-lg font-semibold mb-2">{useCase.title}</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {useCase.description}
                </p>
                <div className="flex flex-wrap gap-2">
                  {useCase.features.map((feature, featureIndex) => (
                    <Badge
                      key={featureIndex}
                      variant="outline"
                      className="text-xs font-normal"
                    >
                      {feature}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Developer CTA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.6 }}
        className="mt-12 text-center"
      >
        <p className="text-muted-foreground mb-2">
          Have an idea for a privacy-preserving application?
        </p>
        <p className="text-lg font-medium">
          CVCT primitives are composable.{" "}
          <a
            href="https://github.com/VeilPayProtocol"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            Start building →
          </a>
        </p>
      </motion.div>
    </Section>
  );
}
