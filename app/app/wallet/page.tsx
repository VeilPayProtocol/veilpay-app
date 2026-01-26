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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  Wallet,
  ArrowDownToLine,
  ArrowUpFromLine,
  Send,
  Shield,
  Plus,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

export default function WalletPage() {
  const { connected, publicKey } = useWallet();

  if (!connected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="size-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
          <Wallet className="size-8 text-primary" />
        </div>
        <h1 className="text-2xl font-semibold mb-2">Connect Your Wallet</h1>
        <p className="text-muted-foreground text-center max-w-md">
          Connect your Solana wallet to manage your CVCT tokens.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Wallet</h1>
          <p className="text-muted-foreground mt-1">
            Manage your confidential CVCT tokens
          </p>
        </div>
        <Button variant="outline" size="sm">
          <RefreshCw className="size-4" />
          Refresh
        </Button>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-primary text-primary-foreground border-0">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-primary-foreground/70 text-sm font-medium">
                CVCT Balance
              </span>
              <Shield className="size-5 text-primary-foreground/50" />
            </div>
            <div className="text-4xl font-bold mb-2">
              <span className="opacity-50">●●●●●●</span>
            </div>
            <p className="text-primary-foreground/60 text-sm">
              Encrypted balance • Decryption required
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-4"
            >
              Decrypt Balance
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-muted-foreground text-sm font-medium">
                SOL Balance
              </span>
              <Badge variant="outline">Native</Badge>
            </div>
            <div className="text-4xl font-bold mb-2">0.00</div>
            <p className="text-muted-foreground text-sm">
              Available for transactions
            </p>
          </CardContent>
        </Card>
      </div>

      {/* CVCT Account Status */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>CVCT Account</CardTitle>
              <CardDescription>Your confidential token account</CardDescription>
            </div>
            <Button size="sm">
              <Plus className="size-4" />
              Initialize Account
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <div className="size-10 rounded-full bg-amber-500/20 flex items-center justify-center">
              <AlertCircle className="size-5 text-amber-600" />
            </div>
            <div>
              <p className="font-medium text-amber-900 dark:text-amber-100">
                No CVCT Account Found
              </p>
              <p className="text-sm text-amber-700 dark:text-amber-200">
                Initialize a CVCT account to start using confidential tokens
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions Tabs */}
      <Card>
        <CardHeader>
          <CardTitle>Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="deposit" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-6">
              <TabsTrigger value="deposit" className="gap-2">
                <ArrowDownToLine className="size-4" />
                Deposit
              </TabsTrigger>
              <TabsTrigger value="withdraw" className="gap-2">
                <ArrowUpFromLine className="size-4" />
                Withdraw
              </TabsTrigger>
              <TabsTrigger value="transfer" className="gap-2">
                <Send className="size-4" />
                Transfer
              </TabsTrigger>
            </TabsList>

            <TabsContent value="deposit" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="deposit-amount">Amount (SPL Tokens)</Label>
                <Input
                  id="deposit-amount"
                  type="number"
                  placeholder="0.00"
                  className="text-lg h-12"
                />
              </div>
              <p className="text-sm text-muted-foreground">
                Deposit SPL tokens to mint equivalent CVCT (encrypted) tokens.
              </p>
              <Button className="w-full" size="lg" disabled>
                <ArrowDownToLine className="size-4" />
                Deposit & Mint CVCT
              </Button>
            </TabsContent>

            <TabsContent value="withdraw" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="withdraw-amount">Amount (CVCT)</Label>
                <Input
                  id="withdraw-amount"
                  type="number"
                  placeholder="0.00"
                  className="text-lg h-12"
                />
              </div>
              <p className="text-sm text-muted-foreground">
                Burn CVCT tokens and withdraw equivalent SPL tokens from the
                vault.
              </p>
              <Button className="w-full" size="lg" disabled>
                <ArrowUpFromLine className="size-4" />
                Burn & Withdraw
              </Button>
            </TabsContent>

            <TabsContent value="transfer" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="recipient">Recipient Address</Label>
                <Input
                  id="recipient"
                  type="text"
                  placeholder="Enter Solana address..."
                  className="font-mono text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="transfer-amount">Amount (CVCT)</Label>
                <Input
                  id="transfer-amount"
                  type="number"
                  placeholder="0.00"
                  className="text-lg h-12"
                />
              </div>
              <p className="text-sm text-muted-foreground">
                Transfer CVCT tokens confidentially. Amount will be encrypted
                on-chain.
              </p>
              <Button className="w-full" size="lg" disabled>
                <Send className="size-4" />
                Send Confidential Transfer
              </Button>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
