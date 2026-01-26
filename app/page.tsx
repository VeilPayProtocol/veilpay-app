"use client";

import { DesignedFor } from "@/components/DesignedFor";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { LandingHeader } from "@/components/LandingHeader";
import { Problem } from "@/components/Problem";
import { Solution } from "@/components/Solution";
import { Status } from "@/components/Status";
import { WalletProvider } from "@/providers/WalletProvider";

export default function Home() {
  return (
    <WalletProvider>
      <main className="min-h-screen bg-background">
        <LandingHeader />
        <Hero />
        <Problem />
        <Solution />
        <DesignedFor />
        <Status />
        <Footer />
      </main>
    </WalletProvider>
  );
}
