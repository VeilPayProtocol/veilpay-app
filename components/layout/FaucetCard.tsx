"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, Droplets, CheckCircle, Plus } from "lucide-react";
import { useTestFaucet } from "@/lib/solana/hooks";
import { useWallet } from "@solana/wallet-adapter-react";
import { TEST_TOKEN_CONFIG } from "@/lib/solana/testFaucet";

export function FaucetCard() {
  const { connected } = useWallet();
  const {
    mintAddress,
    mintExists,
    balance,
    loading,
    minting,
    creatingMint,
    createMint,
    mintTokens,
  } = useTestFaucet();

  const [mintAmount, setMintAmount] = useState("100");

  if (!connected) {
    return null;
  }

  const handleMint = () => {
    const amount = parseFloat(mintAmount);
    if (isNaN(amount) || amount <= 0) return;
    
    // Convert to smallest unit (with 6 decimals)
    const amountInSmallestUnit = Math.floor(amount * Math.pow(10, TEST_TOKEN_CONFIG.decimals));
    mintTokens(amountInSmallestUnit);
  };

  return (
    <div className="p-3 rounded-lg bg-sidebar-accent border border-sidebar-border">
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <div className="size-6 rounded-full bg-primary/20 flex items-center justify-center">
          <Droplets className="size-3 text-primary" />
        </div>
        <span className="text-sm font-medium text-sidebar-foreground">Test Faucet</span>
        <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 ml-auto">
          {TEST_TOKEN_CONFIG.symbol}
        </Badge>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground py-2">
          <Loader2 className="size-4 animate-spin" />
          <span>Loading...</span>
        </div>
      ) : !mintExists ? (
        /* Mint not created - Show Create Mint button */
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">
            Create a test token mint to get started with testing.
          </p>
          <Button
            size="sm"
            className="w-full h-8 text-xs"
            onClick={createMint}
            disabled={creatingMint}
          >
            {creatingMint ? (
              <Loader2 className="size-3 animate-spin" />
            ) : (
              <Plus className="size-3" />
            )}
            {creatingMint ? "Creating..." : "Create Test Mint"}
          </Button>
        </div>
      ) : (
        /* Mint exists - Show balance and airdrop controls */
        <div className="space-y-3">
          {/* Balance Display */}
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-bold text-sidebar-foreground">
                {balance}
              </span>
              <span className="text-xs text-muted-foreground">{TEST_TOKEN_CONFIG.symbol}</span>
            </div>
            <div className="flex items-center gap-1 mt-1">
              <CheckCircle className="size-3 text-green-500" />
              <p className="text-[10px] text-muted-foreground font-mono truncate">
                {mintAddress ? `${mintAddress.slice(0, 8)}...${mintAddress.slice(-4)}` : ""}
              </p>
            </div>
          </div>

          {/* Airdrop Controls */}
          <div className="space-y-2">
            <div className="flex gap-2">
              <Input
                type="number"
                placeholder="Amount"
                value={mintAmount}
                onChange={(e) => setMintAmount(e.target.value)}
                className="h-8 text-xs"
                min="1"
              />
            </div>
            <Button
              size="sm"
              className="w-full h-8 text-xs"
              onClick={handleMint}
              disabled={minting || !mintAmount}
            >
              {minting ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <Droplets className="size-3" />
              )}
              {minting ? "Minting..." : `Get ${mintAmount || "0"} ${TEST_TOKEN_CONFIG.symbol}`}
            </Button>
          </div>
        </div>
      )}

      {/* Info text */}
      <p className="text-[10px] text-muted-foreground mt-2 text-center">
        {mintExists ? "Free test tokens for testing" : "One-time setup required"}
      </p>
    </div>
  );
}
