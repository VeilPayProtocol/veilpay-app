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
  Loader2,
  CheckCircle,
  XCircle,
  Copy,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { WalletConnectPrompt } from "@/components/wallet/WalletConnectPrompt";
import { toast } from "sonner";
import {
  useOrganization,
  usePayroll,
} from "@/lib/solana/hooks";
import { PAYROLL_INTERVALS, getIntervalLabel } from "@/lib/solana/types";

export default function PayrollPage() {
  const { connected, publicKey } = useWallet();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedInterval, setSelectedInterval] = useState(String(PAYROLL_INTERVALS.MONTHLY));

  // Use organization hook
  const {
    organization,
    orgAddress,
    exists: orgExists,
    loading: orgLoading,
  } = useOrganization();

  // Use payroll hook (dependent on org)
  const {
    payroll,
    payrollAddress,
    exists: payrollExists,
    loading: payrollLoading,
    create: createPayroll,
    pause: pausePayroll,
    resume: resumePayroll,
    close: closePayroll,
    creating,
    pausing,
    resuming,
    closing,
    refetch: refetchPayroll,
    error: payrollError,
  } = usePayroll(orgAddress);

  // Show errors
  useEffect(() => {
    if (payrollError) {
      toast.error(payrollError);
    }
  }, [payrollError]);

  const handleCreatePayroll = async () => {
    const interval = parseInt(selectedInterval);
    await createPayroll(interval);
    setShowCreateForm(false);
  };

  const handlePausePayroll = async () => {
    await pausePayroll();
  };

  const handleResumePayroll = async () => {
    await resumePayroll();
  };

  const handleClosePayroll = async () => {
    await closePayroll();
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  if (!connected) {
    return (
      <WalletConnectPrompt
        description="Connect your Solana wallet to manage payroll."
        icon={FileText}
      />
    );
  }

  const isLoading = orgLoading || payrollLoading;

  // Calculate next payment date (mock for demo)
  const getNextPaymentDate = () => {
    if (!payroll) return "N/A";
    const interval = payroll.interval.toNumber();
    const now = Date.now() / 1000;
    const nextPayment = new Date((now + interval) * 1000);
    return nextPayment.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Payroll <span className="text-muted-foreground text-lg font-normal">(CVCT Example)</span></h1>
          <p className="text-muted-foreground mt-1">
            Example application: Confidential payroll using CVCT
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => refetchPayroll()}>
            <RefreshCw className={`size-4 ${payrollLoading ? "animate-spin" : ""}`} />
          </Button>
          {orgExists && !payrollExists && (
            <Button onClick={() => setShowCreateForm(true)}>
              <Plus className="size-4" />
              Create Payroll
            </Button>
          )}
        </div>
      </div>

      {/* Alert - No Org */}
      {!orgExists && !orgLoading && (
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
      )}

      {/* Active Payroll Card */}
      {payrollExists && payroll && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Active Payroll</CardTitle>
                <CardDescription>
                  Your current payroll configuration
                </CardDescription>
              </div>
              <Badge variant={payroll.active ? "default" : "secondary"} className="gap-1">
                {payroll.active ? (
                  <>
                    <span className="size-1.5 rounded-full bg-green-500" />
                    Active
                  </>
                ) : (
                  <>
                    <span className="size-1.5 rounded-full bg-gray-500" />
                    Paused
                  </>
                )}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-lg bg-muted">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="size-4 text-primary" />
                  <span className="text-sm font-medium">Interval</span>
                </div>
                <p className="text-lg font-semibold">
                  {getIntervalLabel(payroll.interval.toNumber())}
                </p>
              </div>

              <div className="p-4 rounded-lg bg-muted">
                <div className="flex items-center gap-2 mb-2">
                  <Users className="size-4 text-primary" />
                  <span className="text-sm font-medium">Members</span>
                </div>
                <p className="text-lg font-semibold">
                  <Link href="/app/org/members" className="hover:underline">
                    View Members →
                  </Link>
                </p>
              </div>

              <div className="p-4 rounded-lg bg-muted">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="size-4 text-primary" />
                  <span className="text-sm font-medium">Next Payment</span>
                </div>
                <p className="text-lg font-semibold">{getNextPaymentDate()}</p>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-muted-foreground text-xs uppercase tracking-wide">
                Payroll PDA
              </Label>
              <div className="flex items-center gap-2">
                <code className="flex-1 text-sm font-mono bg-muted px-3 py-2 rounded-md truncate">
                  {payrollAddress?.toBase58()}
                </code>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => copyToClipboard(payrollAddress?.toBase58() || "")}
                >
                  <Copy className="size-4" />
                </Button>
              </div>
            </div>

            <Separator />

            <div className="flex gap-3">
              {payroll.active ? (
                <Button
                  variant="outline"
                  onClick={handlePausePayroll}
                  disabled={pausing}
                >
                  {pausing ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Pause className="size-4" />
                  )}
                  Pause Payroll
                </Button>
              ) : (
                <>
                  <Button
                    onClick={handleResumePayroll}
                    disabled={resuming}
                  >
                    {resuming ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Play className="size-4" />
                    )}
                    Resume Payroll
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={handleClosePayroll}
                    disabled={closing}
                  >
                    {closing ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <XCircle className="size-4" />
                    )}
                    Close Payroll
                  </Button>
                </>
              )}
              <Button asChild>
                <Link href="/app/org/members">
                  <Users className="size-4" />
                  Manage Members
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Create Payroll Form */}
      {showCreateForm && orgExists && (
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
                <Select 
                  value={selectedInterval} 
                  onValueChange={setSelectedInterval}
                >
                  <SelectTrigger id="interval">
                    <SelectValue placeholder="Select interval" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={String(PAYROLL_INTERVALS.DAILY)}>
                      Daily (24 hours)
                    </SelectItem>
                    <SelectItem value={String(PAYROLL_INTERVALS.WEEKLY)}>
                      Weekly (7 days)
                    </SelectItem>
                    <SelectItem value={String(PAYROLL_INTERVALS.BIWEEKLY)}>
                      Bi-weekly (14 days)
                    </SelectItem>
                    <SelectItem value={String(PAYROLL_INTERVALS.MONTHLY)}>
                      Monthly (30 days)
                    </SelectItem>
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
              <Button onClick={handleCreatePayroll} disabled={creating}>
                {creating ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <FileText className="size-4" />
                )}
                Create Payroll
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {!showCreateForm && !payrollExists && orgExists && (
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
              <Button onClick={() => setShowCreateForm(true)}>
                <Plus className="size-4" />
                Create Payroll
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Payroll How It Works */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">How Payroll Works</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg border border-dashed">
              <div className="flex items-center gap-2 mb-3">
                <Badge variant="secondary" className="size-6 rounded-full p-0 flex items-center justify-center">
                  1
                </Badge>
                <span className="font-medium">Add Members</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Add recipients with encrypted payment rates (CVCT feature)
              </p>
            </div>

            <div className="p-4 rounded-lg border border-dashed">
              <div className="flex items-center gap-2 mb-3">
                <Badge variant="secondary" className="size-6 rounded-full p-0 flex items-center justify-center">
                  2
                </Badge>
                <span className="font-medium">Fund Treasury</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Deposit CVCT tokens to your organization treasury
              </p>
            </div>

            <div className="p-4 rounded-lg border border-dashed">
              <div className="flex items-center gap-2 mb-3">
                <Badge variant="secondary" className="size-6 rounded-full p-0 flex items-center justify-center">
                  3
                </Badge>
                <span className="font-medium">Run Payroll</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Execute confidential transfers automatically (CVCT in action)
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
