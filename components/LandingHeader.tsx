"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Shield, Wallet } from "lucide-react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { useEffect, useState } from "react";

const navLinks = [
  { name: "Home", href: "#" },
  { name: "CVCT Protocol", href: "#cvct-protocol" },
  { name: "How it works", href: "#how-it-works" },
  // { name: "Use Cases", href: "#use-cases" },
];

export function LandingHeader() {
  const { publicKey, disconnect, connecting } = useWallet();
  const { setVisible } = useWalletModal();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleConnect = () => {
    if (publicKey) {
      disconnect();
    } else {
      setVisible(true);
    }
  };

  const truncateAddress = (address: string) => {
    return `${address.slice(0, 4)}...${address.slice(-4)}`;
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-background/60 backdrop-blur-xl border-b border-border/50"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-5xl mx-auto px-6 h-20 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3">
          <div className="size-12 rounded-xl bg-primary flex items-center justify-center">
            <Shield className="size-6 text-primary-foreground" />
          </div>
          <span className="font-bold text-2xl tracking-tight">VeilPay</span>
        </Link>

        {/* Navigation - hidden on mobile */}
        <nav className="hidden md:flex items-center gap-12">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-lg font-semibold text-foreground/80 hover:text-foreground transition-colors"
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Connect Wallet Button */}
        <Button onClick={handleConnect} disabled={connecting} size="lg" className="font-semibold">
          <Wallet className="size-4" />
          {connecting
            ? "Connecting..."
            : publicKey
              ? truncateAddress(publicKey.toBase58())
              : "Connect Wallet"}
        </Button>
      </div>
    </header>
  );
}
