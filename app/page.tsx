"use client";

import { CVCTOverview } from "@/components/CVCTOverview";
import { DesignedFor } from "@/components/DesignedFor";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { LandingHeader } from "@/components/LandingHeader";
import { Problem } from "@/components/Problem";
import { Solution } from "@/components/Solution";
import { Status } from "@/components/Status";
import { TechnicalFoundation } from "@/components/TechnicalFoundation";
import { UseCases } from "@/components/UseCases";
import { WalletProvider } from "@/providers/WalletProvider";

export default function Home() {
  return (
    <WalletProvider>
      <div className="min-h-screen bg-background">
        <LandingHeader />
        <main>
          <Hero />
          <CVCTOverview />
          <Problem />
          <Solution />
          <TechnicalFoundation />
          <UseCases />
          <DesignedFor />
          <Status />
        </main>
        <Footer />
      </div>
    </WalletProvider>
  );
}
