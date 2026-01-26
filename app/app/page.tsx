"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Wallet, Building2, Users, ArrowUpRight, Shield, Eye } from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const { connected, publicKey } = useWallet();

  if (!connected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-16 h-16 rounded-2xl bg-[#036678]/10 flex items-center justify-center mb-6">
          <Wallet className="w-8 h-8 text-[#036678]" />
        </div>
        <h1 className="text-2xl font-semibold text-primary mb-2">
          Connect Your Wallet
        </h1>
        <p className="text-primary/60 text-center max-w-md mb-6">
          Connect your Solana wallet to access the VeilPay dashboard and manage
          confidential payroll operations.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-primary">Overview</h1>
          <p className="text-primary/60 mt-1">
            Welcome back,{" "}
            <span className="font-mono">
              {publicKey?.toBase58().slice(0, 8)}...
            </span>
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm">
            <Eye className="w-4 h-4 mr-2" />
            View on Explorer
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-primary/60">
              CVCT Balance
            </CardTitle>
            <Shield className="w-4 h-4 text-[#036678]" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-primary">
              <span className="text-primary/30">●●●●●●</span>
            </div>
            <p className="text-xs text-primary/50 mt-2">
              Encrypted • Connect CVCT account to view
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-primary/60">
              Organization
            </CardTitle>
            <Building2 className="w-4 h-4 text-[#036678]" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-primary">—</div>
            <p className="text-xs text-primary/50 mt-2">
              No organization found
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-primary/60">
              Payroll Members
            </CardTitle>
            <Users className="w-4 h-4 text-[#036678]" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold text-primary">0</div>
            <p className="text-xs text-primary/50 mt-2">
              Active members on payroll
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="hover:border-[#036678]/30 transition-colors">
          <Link href="/app/wallet" className="block">
            <CardContent className="flex items-center gap-4 py-2">
              <div className="w-12 h-12 rounded-xl bg-[#036678]/10 flex items-center justify-center">
                <Wallet className="w-6 h-6 text-[#036678]" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-primary">Manage Wallet</h3>
                <p className="text-sm text-primary/60">
                  Deposit, withdraw, or transfer CVCT tokens
                </p>
              </div>
              <ArrowUpRight className="w-5 h-5 text-primary/30" />
            </CardContent>
          </Link>
        </Card>

        <Card className="hover:border-[#036678]/30 transition-colors">
          <Link href="/app/org" className="block">
            <CardContent className="flex items-center gap-4 py-2">
              <div className="w-12 h-12 rounded-xl bg-[#036678]/10 flex items-center justify-center">
                <Building2 className="w-6 h-6 text-[#036678]" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-primary">Organization</h3>
                <p className="text-sm text-primary/60">
                  Set up or manage your organization
                </p>
              </div>
              <ArrowUpRight className="w-5 h-5 text-primary/30" />
            </CardContent>
          </Link>
        </Card>
      </div>

      {/* Recent Activity Placeholder */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-12 h-12 rounded-full bg-primary/5 flex items-center justify-center mb-4">
              <Shield className="w-6 h-6 text-primary/30" />
            </div>
            <p className="text-primary/60">No recent activity</p>
            <p className="text-sm text-primary/40 mt-1">
              Your confidential transactions will appear here
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
