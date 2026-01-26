"use client";

import { WalletProvider } from "@/providers/WalletProvider";
import { AppLayout } from "@/components/layout/AppLayout";

export default function AppRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <WalletProvider>
      <AppLayout>{children}</AppLayout>
    </WalletProvider>
  );
}
