"use client";

import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { FileText, LucideIcon, Wallet } from "lucide-react";

interface WalletConnectPromptProps {
  title?: string;
  description?: string;
  icon?: LucideIcon;
}

export function WalletConnectPrompt({
  title = "Connect Your Wallet",
  description = "Connect your Solana wallet to access this feature.",
  icon: Icon = Wallet,
}: WalletConnectPromptProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <div className="size-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
        <Icon className="size-8 text-primary" />
      </div>
      <h1 className="text-2xl font-semibold mb-2">{title}</h1>
      <p className="text-muted-foreground text-center max-w-md mb-6">{description}</p>
      <WalletMultiButton
        style={{
          backgroundColor: "var(--primary)",
          color: "var(--primary-foreground)",
          borderRadius: "var(--radius)",
        }}
      />
    </div>
  );
}
