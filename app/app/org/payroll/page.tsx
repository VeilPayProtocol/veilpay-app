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
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FileText,
  Plus,
  Play,
  Pause,
  Users,
  Clock,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function PayrollPage() {
  const { connected } = useWallet();
  const [showCreateForm, setShowCreateForm] = useState(false);

  if (!connected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="size-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
          <FileText className="size-8 text-primary" />
        </div>
        <h1 className="text-2xl font-semibold mb-2">Connect Your Wallet</h1>
        <p className="text-muted-foreground text-center max-w-md">
          Connect your Solana wallet to manage payroll.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Payroll</h1>
          <p className="text-muted-foreground mt-1">
            Create and manage confidential payroll schedules
          </p>
        </div>
        <Button onClick={() => setShowCreateForm(true)}>
          <Plus className="size-4" />
          Create Payroll
        </Button>
      </div>

      {/* Alert - No Org */}
      <Card className="border-amber-500/20 bg-amber-500/5">
        <CardContent className="flex items-center gap-4 pt-6">
          <div className="size-10 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0">
            <AlertCircle className="size-5 text-amber-600" />
          </div>
          <div className="flex-1">
            <p className="font-medium text-amber-900 dark:text-amber-100">
              Organization Required
            </p>
            <p className="text-sm text-amber-700 dark:text-amber-200">
              You need to create an organization before setting up payroll.
            </p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/app/org">Create Org</Link>
          </Button>
        </CardContent>
      </Card>

      {/* Create Payroll Form */}
      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle>Create Payroll Schedule</CardTitle>
            <CardDescription>
              Set up a new payroll with a payment interval
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="interval">Payment Interval</Label>
                <Select defaultValue="2592000">
                  <SelectTrigger id="interval">
                    <SelectValue placeholder="Select interval" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="86400">Daily (24 hours)</SelectItem>
                    <SelectItem value="604800">Weekly (7 days)</SelectItem>
                    <SelectItem value="1209600">Bi-weekly (14 days)</SelectItem>
                    <SelectItem value="2592000">Monthly (30 days)</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  How often payments will be processed
                </p>
              </div>

              <div className="rounded-lg bg-muted p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="size-4 text-primary" />
                  <span className="text-sm font-medium">Interval Info</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Members will be paid their encrypted rate every interval
                  period. Payments can be triggered manually or by an authorized
                  operator.
                </p>
              </div>
            </div>

            <Separator />

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setShowCreateForm(false)}>
                Cancel
              </Button>
              <Button disabled>
                <FileText className="size-4" />
                Create Payroll
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {!showCreateForm && (
        <Card>
          <CardContent className="py-12">
            <div className="flex flex-col items-center text-center">
              <div className="size-16 rounded-2xl bg-muted flex items-center justify-center mb-6">
                <FileText className="size-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No Payrolls Yet</h3>
              <p className="text-muted-foreground max-w-md mb-6">
                Create a payroll schedule to start managing team payments with
                encrypted rates.
              </p>
              <Button onClick={() => setShowCreateForm(true)} disabled>
                <Plus className="size-4" />
                Create Payroll
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Payroll Preview */}
      <Card className="opacity-50">
        <CardHeader>
          <CardTitle className="text-base">Example Payroll (Preview)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="border border-dashed rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="size-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                  <Play className="size-5 text-green-600" />
                </div>
                <div>
                  <h4 className="font-medium">Monthly Payroll</h4>
                  <p className="text-sm text-muted-foreground">
                    30-day interval
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <Badge variant="secondary">
                  <span className="size-1.5 rounded-full bg-green-500 mr-1.5" />
                  Active
                </Badge>
                <div className="text-right">
                  <p className="text-sm font-medium">3 members</p>
                  <p className="text-xs text-muted-foreground">
                    Next run: Jan 31
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon-sm">
                    <Pause className="size-4" />
                  </Button>
                  <Button variant="ghost" size="icon-sm">
                    <Users className="size-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
