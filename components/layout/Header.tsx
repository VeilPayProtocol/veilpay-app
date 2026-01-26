"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { Search } from "lucide-react";

export function Header() {
  const { publicKey } = useWallet();

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/80 backdrop-blur-sm border-b border-primary/10">
      <div className="flex items-center justify-between h-full px-6">
        {/* Search */}
        <div className="relative w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/40" />
          <input
            type="text"
            placeholder="Search..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-primary/5 border-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#036678]/20 placeholder:text-primary/40"
          />
        </div>

        {/* Right side */}
        <div className="flex items-center gap-4">
          {publicKey && (
            <div className="text-sm text-primary/60">
              <span className="font-mono">
                {publicKey.toBase58().slice(0, 4)}...
                {publicKey.toBase58().slice(-4)}
              </span>
            </div>
          )}
          <WalletMultiButton
            style={{
              backgroundColor: "#036678",
              borderRadius: "12px",
              height: "40px",
              fontSize: "14px",
              fontWeight: 500,
            }}
          />
        </div>
      </div>
    </header>
  );
}
