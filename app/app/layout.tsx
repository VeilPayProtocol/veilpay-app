"use client";

import { WalletProvider } from "@/providers/WalletProvider";
import { AppLayout } from "@/components/layout/AppLayout";
import { TestFaucetProvider } from "@/lib/solana/hooks/useTestFaucet";

export default function AppRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <WalletProvider>
      <TestFaucetProvider>
        <AppLayout>{children}</AppLayout>
      </TestFaucetProvider>
    </WalletProvider>
  );
}
