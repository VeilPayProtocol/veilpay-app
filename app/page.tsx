import { DesignedFor } from "@/components/DesignedFor";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { Problem } from "@/components/Problem";
import { Solution } from "@/components/Solution";
import { Status } from "@/components/Status";
import { Technical } from "@/components/Technical";

export default function Home() {
  return (
    <main className="min-h-screen">
      <Hero />
      <Problem />
      <Solution />
      <DesignedFor />
      <Technical />
      <Status />
      <Footer />
    </main>
  );
}
