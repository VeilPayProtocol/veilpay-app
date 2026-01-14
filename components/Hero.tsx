"use client";

import { Section } from "@/components/ui/Section";
import { motion } from "framer-motion";

export function Hero() {
  return (
    <Section className="relative overflow-hidden pt-32 pb-32 md:pt-48 md:pb-40">
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 -z-10 opacity-20" 
        style={{
          backgroundImage: "linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          maskImage: "linear-gradient(to bottom, black, transparent 90%)"
        }} 
      />
      
      {/* Abstract Geometric Form */}
      <div className="absolute top-20 right-0 -z-10 opacity-10 md:opacity-20 pointer-events-none">
        <svg width="400" height="400" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-[300px] h-[300px] md:w-[500px] md:h-[500px]">
          <circle cx="200" cy="200" r="150" stroke="currentColor" strokeWidth="2" />
          <path d="M200 50 V350 M50 200 H350" stroke="currentColor" strokeWidth="2" />
          <rect x="125" y="125" width="150" height="150" stroke="currentColor" strokeWidth="2" transform="rotate(45 200 200)" />
        </svg>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="max-w-4xl"
      >
        <div className="inline-block py-1 px-3 mb-6 border border-primary/20 rounded-full text-xs font-mono text-primary/70 tracking-wider">
          SOLANA PROTOCOL
        </div>

        <h1 className="text-4xl md:text-6xl lg:text-7xl font-semibold tracking-tight leading-[1.1] mb-8 text-primary">
          Privacy-first, compliant payroll protocol on Solana
        </h1>

        <p className="text-lg md:text-xl text-primary/80 max-w-2xl leading-relaxed">
          VeilPay enables organizations to run on-chain payroll without exposing salaries, headcount, or internal compensation structure — while remaining auditable through selective disclosure.
        </p>
      </motion.div>
    </Section>
  );
}
