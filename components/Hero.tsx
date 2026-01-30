"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import dynamic from "next/dynamic";

// Dynamically import LiquidEther to avoid SSR issues with Three.js
const LiquidEther = dynamic(
  () => import("@/components/react-bits/LiquidEther"),
  { ssr: false },
);

export function Hero() {
  return (
    <section className="relative overflow-hidden min-h-dvh flex items-center">
      {/* LiquidEther Background */}
      <div className="absolute inset-0 z-0">
        <LiquidEther
          colors={["#0f64ba", "#1c7ed6", "#459deb"]}
          autoDemo={true}
          autoSpeed={0.4}
          autoIntensity={2.5}
          mouseForce={20}
          cursorSize={100}
          resolution={0.5}
          style={{
            width: "100%",
            height: "100%",
            position: "absolute",
            top: 0,
            left: 0,
          }}
        />
      </div>

      {/* Gradient overlay for readability */}
      <div className="absolute inset-0 z-10 bg-gradient-to-b from-background/40 via-background/30 to-background/80" />

      {/* Content */}
      <div className="relative z-20 max-w-5xl mx-auto w-full px-6 py-32 md:py-40">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-4xl">
          <Badge
            variant="outline"
            className="mb-6 font-mono text-xs tracking-wider bg-background/80 backdrop-blur-sm">
            CONFIDENTIAL TOKEN PROTOCOL
          </Badge>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-semibold tracking-tight leading-[1.1] mb-8">
            Privacy-first confidential tokens on Solana with FHE
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl leading-relaxed mb-8">
            CVCT (Confidential Value Confidential Transfer) enables fully
            encrypted token balances and transfers on Solana using FHE. Build
            privacy-preserving applications without compromising on-chain
            verifiability.
          </p>

          <div className="flex gap-4">
            <Button size="lg" asChild>
              <Link href="/app">
                Launch App
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="bg-background/80 backdrop-blur-sm"
              asChild>
              <a
                href="https://github.com/VeilPayProtocol"
                target="_blank"
                rel="noopener noreferrer">
                View on GitHub
              </a>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
