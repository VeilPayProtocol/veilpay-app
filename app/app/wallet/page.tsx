"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { 
  Wallet, 
  ArrowDownToLine, 
  ArrowUpFromLine, 
  Send, 
  Shield,
  Plus,
  RefreshCw
} from "lucide-react";
import { useState } from "react";

export default function WalletPage() {
  const { connected, publicKey } = useWallet();
  const [activeTab, setActiveTab] = useState<"deposit" | "withdraw" | "transfer">("deposit");

  if (!connected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-16 h-16 rounded-2xl bg-[#036678]/10 flex items-center justify-center mb-6">
          <Wallet className="w-8 h-8 text-[#036678]" />
        </div>
        <h1 className="text-2xl font-semibold text-primary mb-2">
          Connect Your Wallet
        </h1>
        <p className="text-primary/60 text-center max-w-md">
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
          <h1 className="text-2xl font-semibold text-primary">Wallet</h1>
          <p className="text-primary/60 mt-1">
            Manage your confidential CVCT tokens
          </p>
        </div>
        <Button variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-gradient-to-br from-[#036678] to-[#024455] text-white border-0">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-white/70 text-sm font-medium">CVCT Balance</span>
              <Shield className="w-5 h-5 text-white/50" />
            </div>
            <div className="text-4xl font-bold mb-2">
              <span className="opacity-50">●●●●●●</span>
            </div>
            <p className="text-white/60 text-sm">
              Encrypted balance • Decryption required
            </p>
            <Button 
              variant="secondary" 
              size="sm" 
              className="mt-4 bg-white/20 hover:bg-white/30 text-white border-0"
            >
              Decrypt Balance
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-primary/60 text-sm font-medium">SOL Balance</span>
              <img src="/img/vector/isolated-layout.svg" alt="" className="w-5 h-5 opacity-50" />
            </div>
            <div className="text-4xl font-bold text-primary mb-2">
              0.00
            </div>
            <p className="text-primary/50 text-sm">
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
              <Plus className="w-4 h-4 mr-2" />
              Initialize Account
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 p-4 rounded-xl bg-amber-50 border border-amber-200">
            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
              <Shield className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="font-medium text-amber-800">No CVCT Account Found</p>
              <p className="text-sm text-amber-600">
                Initialize a CVCT account to start using confidential tokens
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Actions</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Tabs */}
          <div className="flex gap-2 mb-6">
            <button
              onClick={() => setActiveTab("deposit")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                activeTab === "deposit"
                  ? "bg-[#036678] text-white"
                  : "bg-primary/5 text-primary/60 hover:bg-primary/10"
              }`}
            >
              <ArrowDownToLine className="w-4 h-4" />
              Deposit
            </button>
            <button
              onClick={() => setActiveTab("withdraw")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                activeTab === "withdraw"
                  ? "bg-[#036678] text-white"
                  : "bg-primary/5 text-primary/60 hover:bg-primary/10"
              }`}
            >
              <ArrowUpFromLine className="w-4 h-4" />
              Withdraw
            </button>
            <button
              onClick={() => setActiveTab("transfer")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                activeTab === "transfer"
                  ? "bg-[#036678] text-white"
                  : "bg-primary/5 text-primary/60 hover:bg-primary/10"
              }`}
            >
              <Send className="w-4 h-4" />
              Transfer
            </button>
          </div>

          {/* Tab Content */}
          {activeTab === "deposit" && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-primary/70 mb-2">
                  Amount (SPL Tokens)
                </label>
                <input
                  type="number"
                  placeholder="0.00"
                  className="w-full px-4 py-3 text-lg bg-primary/5 border-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#036678]/20"
                />
              </div>
              <p className="text-sm text-primary/50">
                Deposit SPL tokens to mint equivalent CVCT (encrypted) tokens.
              </p>
              <Button className="w-full" size="lg" disabled>
                <ArrowDownToLine className="w-4 h-4 mr-2" />
                Deposit & Mint CVCT
              </Button>
            </div>
          )}

          {activeTab === "withdraw" && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-primary/70 mb-2">
                  Amount (CVCT)
                </label>
                <input
                  type="number"
                  placeholder="0.00"
                  className="w-full px-4 py-3 text-lg bg-primary/5 border-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#036678]/20"
                />
              </div>
              <p className="text-sm text-primary/50">
                Burn CVCT tokens and withdraw equivalent SPL tokens from the vault.
              </p>
              <Button className="w-full" size="lg" disabled>
                <ArrowUpFromLine className="w-4 h-4 mr-2" />
                Burn & Withdraw
              </Button>
            </div>
          )}

          {activeTab === "transfer" && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-primary/70 mb-2">
                  Recipient Address
                </label>
                <input
                  type="text"
                  placeholder="Enter Solana address..."
                  className="w-full px-4 py-3 bg-primary/5 border-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#036678]/20 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-primary/70 mb-2">
                  Amount (CVCT)
                </label>
                <input
                  type="number"
                  placeholder="0.00"
                  className="w-full px-4 py-3 text-lg bg-primary/5 border-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#036678]/20"
                />
              </div>
              <p className="text-sm text-primary/50">
                Transfer CVCT tokens confidentially. Amount will be encrypted on-chain.
              </p>
              <Button className="w-full" size="lg" disabled>
                <Send className="w-4 h-4 mr-2" />
                Send Confidential Transfer
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
