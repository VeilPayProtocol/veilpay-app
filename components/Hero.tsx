"use client";

import { Section } from "@/components/ui/Section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export function Hero() {
  return (
    <Section className="relative overflow-hidden pt-32 pb-32 md:pt-48 md:pb-40">
      {/* Background Grid Pattern */}
      <div
        className="absolute inset-0 -z-10 opacity-10"
        style={{
          backgroundImage:
            "linear-gradient(hsl(var(--foreground)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          maskImage: "linear-gradient(to bottom, black, transparent 90%)",
        }}
      />

      {/* Abstract Geometric Form */}
      <div className="absolute top-20 right-0 -z-10 opacity-10 md:opacity-20 pointer-events-none">
        <svg
          width="400"
          height="400"
          viewBox="0 0 400 400"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-[300px] h-[300px] md:w-[500px] md:h-[500px]"
        >
          <circle
            cx="200"
            cy="200"
            r="150"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M200 50 V350 M50 200 H350"
            stroke="currentColor"
            strokeWidth="2"
          />
          <rect
            x="125"
            y="125"
            width="150"
            height="150"
            stroke="currentColor"
            strokeWidth="2"
            transform="rotate(45 200 200)"
          />
        </svg>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="max-w-4xl"
      >
        <Badge variant="outline" className="mb-6 font-mono text-xs tracking-wider">
          SOLANA PROTOCOL
        </Badge>

        <h1 className="text-4xl md:text-6xl lg:text-7xl font-semibold tracking-tight leading-[1.1] mb-8">
          Privacy-first, compliant payroll protocol on Solana
        </h1>

        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl leading-relaxed mb-8">
          VeilPay enables organizations to run on-chain payroll without exposing
          salaries, headcount, or internal compensation structure — while
          remaining auditable through selective disclosure.
        </p>

        <div className="flex gap-4">
          <Button size="lg" asChild>
            <Link href="/app">
              Launch App
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <a
              href="https://github.com/VeilPayProtocol"
              target="_blank"
              rel="noopener noreferrer"
            >
              View on GitHub
            </a>
          </Button>
        </div>
      </motion.div>
    </Section>
  );
}
