"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search } from "lucide-react";

export function Header() {
  const { publicKey, connected } = useWallet();

  return (
    <header className="sticky top-0 z-30 h-16 bg-background/80 backdrop-blur-sm border-b">
      <div className="flex items-center justify-between h-full px-6">
        {/* Search */}
        <div className="relative w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search..."
            className="pl-10 h-9"
          />
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {connected && publicKey && (
            <Badge variant="secondary" className="font-mono text-xs">
              {publicKey.toBase58().slice(0, 4)}...
              {publicKey.toBase58().slice(-4)}
            </Badge>
          )}
          <WalletMultiButton
            style={{
              backgroundColor: "hsl(var(--primary))",
              borderRadius: "var(--radius)",
              height: "36px",
              fontSize: "14px",
              fontWeight: 500,
              padding: "0 16px",
            }}
          />
        </div>
      </div>
    </header>
  );
}
