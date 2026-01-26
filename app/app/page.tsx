"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Wallet,
  Building2,
  Users,
  ArrowUpRight,
  Shield,
  Eye,
  Activity,
} from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const { connected, publicKey } = useWallet();

  if (!connected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="size-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
          <Wallet className="size-8 text-primary" />
        </div>
        <h1 className="text-2xl font-semibold mb-2">Connect Your Wallet</h1>
        <p className="text-muted-foreground text-center max-w-md">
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
          <h1 className="text-2xl font-semibold">Overview</h1>
          <p className="text-muted-foreground mt-1">
            Welcome back,{" "}
            <code className="text-xs bg-muted px-1.5 py-0.5 rounded">
              {publicKey?.toBase58().slice(0, 8)}...
            </code>
          </p>
        </div>
        <Button variant="outline" size="sm">
          <Eye className="size-4" />
          View on Explorer
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription>CVCT Balance</CardDescription>
              <Shield className="size-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold tracking-tight">
              <span className="text-muted-foreground/50">●●●●●●</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Encrypted • Connect CVCT account to view
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription>Organization</CardDescription>
              <Building2 className="size-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold tracking-tight">—</div>
            <p className="text-xs text-muted-foreground mt-2">
              No organization found
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription>Payroll Members</CardDescription>
              <Users className="size-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold tracking-tight">0</div>
            <p className="text-xs text-muted-foreground mt-2">
              Active members on payroll
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="group hover:border-primary/50 transition-colors">
          <Link href="/app/wallet" className="block">
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <Wallet className="size-6 text-primary" />
              </div>
              <div className="flex-1">
                <CardTitle className="text-base">Manage Wallet</CardTitle>
                <CardDescription>
                  Deposit, withdraw, or transfer CVCT tokens
                </CardDescription>
              </div>
              <ArrowUpRight className="size-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </CardContent>
          </Link>
        </Card>

        <Card className="group hover:border-primary/50 transition-colors">
          <Link href="/app/org" className="block">
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <Building2 className="size-6 text-primary" />
              </div>
              <div className="flex-1">
                <CardTitle className="text-base">Organization</CardTitle>
                <CardDescription>
                  Set up or manage your organization
                </CardDescription>
              </div>
              <ArrowUpRight className="size-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </CardContent>
          </Link>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Activity</CardTitle>
            <Badge variant="secondary">
              <Activity className="size-3 mr-1" />
              Live
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="size-12 rounded-full bg-muted flex items-center justify-center mb-4">
              <Shield className="size-6 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">No recent activity</p>
            <p className="text-sm text-muted-foreground/70 mt-1">
              Your confidential transactions will appear here
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
