"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { 
  Building2, 
  Plus, 
  Users, 
  Wallet,
  Settings,
  Shield,
  ArrowRight
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function OrganizationPage() {
  const { connected, publicKey } = useWallet();
  const [showCreateForm, setShowCreateForm] = useState(false);

  if (!connected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-16 h-16 rounded-2xl bg-[#036678]/10 flex items-center justify-center mb-6">
          <Building2 className="w-8 h-8 text-[#036678]" />
        </div>
        <h1 className="text-2xl font-semibold text-primary mb-2">
          Connect Your Wallet
        </h1>
        <p className="text-primary/60 text-center max-w-md">
          Connect your Solana wallet to manage your organization.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-primary">Organization</h1>
          <p className="text-primary/60 mt-1">
            Manage your organization and payroll settings
          </p>
        </div>
        {!showCreateForm && (
          <Button onClick={() => setShowCreateForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Create Organization
          </Button>
        )}
      </div>

      {/* Create Organization Form */}
      {showCreateForm ? (
        <Card>
          <CardHeader>
            <CardTitle>Create Organization</CardTitle>
            <CardDescription>
              Set up your organization to manage confidential payroll
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-primary/70 mb-2">
                    CVCT Mint Address
                  </label>
                  <input
                    type="text"
                    placeholder="Select or enter CVCT mint..."
                    className="w-full px-4 py-3 bg-primary/5 border-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#036678]/20 font-mono text-sm"
                  />
                  <p className="text-xs text-primary/50 mt-1">
                    The CVCT mint your organization will use for payroll
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-primary/70 mb-2">
                    Treasury Account
                  </label>
                  <input
                    type="text"
                    placeholder="Your CVCT account address..."
                    className="w-full px-4 py-3 bg-primary/5 border-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#036678]/20 font-mono text-sm"
                  />
                  <p className="text-xs text-primary/50 mt-1">
                    Your CVCT account that will serve as the organization treasury
                  </p>
                </div>
              </div>

              <div className="bg-[#036678]/5 rounded-xl p-6">
                <h4 className="font-medium text-primary mb-4">What happens next?</h4>
                <ul className="space-y-3 text-sm text-primary/70">
                  <li className="flex items-start gap-2">
                    <div className="w-5 h-5 rounded-full bg-[#036678]/20 flex items-center justify-center mt-0.5 shrink-0">
                      <span className="text-xs font-medium text-[#036678]">1</span>
                    </div>
                    Organization PDA is created on-chain
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-5 h-5 rounded-full bg-[#036678]/20 flex items-center justify-center mt-0.5 shrink-0">
                      <span className="text-xs font-medium text-[#036678]">2</span>
                    </div>
                    Your wallet becomes the organization authority
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-5 h-5 rounded-full bg-[#036678]/20 flex items-center justify-center mt-0.5 shrink-0">
                      <span className="text-xs font-medium text-[#036678]">3</span>
                    </div>
                    You can create payrolls and add members
                  </li>
                </ul>
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setShowCreateForm(false)}>
                Cancel
              </Button>
              <Button disabled>
                <Building2 className="w-4 h-4 mr-2" />
                Initialize Organization
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* No Organization State */}
          <Card>
            <CardContent className="py-12">
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-2xl bg-primary/5 flex items-center justify-center mb-6">
                  <Building2 className="w-8 h-8 text-primary/30" />
                </div>
                <h3 className="text-lg font-semibold text-primary mb-2">
                  No Organization Found
                </h3>
                <p className="text-primary/60 max-w-md mb-6">
                  Create an organization to start managing confidential payroll for your team.
                </p>
                <Button onClick={() => setShowCreateForm(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Organization
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Quick Links */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="hover:border-[#036678]/30 transition-colors cursor-pointer">
              <CardContent className="pt-6">
                <div className="w-10 h-10 rounded-xl bg-[#036678]/10 flex items-center justify-center mb-4">
                  <Shield className="w-5 h-5 text-[#036678]" />
                </div>
                <h3 className="font-semibold text-primary mb-1">Privacy First</h3>
                <p className="text-sm text-primary/60">
                  All payroll data is encrypted on-chain using zero-knowledge proofs
                </p>
              </CardContent>
            </Card>

            <Card className="hover:border-[#036678]/30 transition-colors cursor-pointer">
              <CardContent className="pt-6">
                <div className="w-10 h-10 rounded-xl bg-[#036678]/10 flex items-center justify-center mb-4">
                  <Users className="w-5 h-5 text-[#036678]" />
                </div>
                <h3 className="font-semibold text-primary mb-1">Team Management</h3>
                <p className="text-sm text-primary/60">
                  Add team members with encrypted compensation rates
                </p>
              </CardContent>
            </Card>

            <Card className="hover:border-[#036678]/30 transition-colors cursor-pointer">
              <CardContent className="pt-6">
                <div className="w-10 h-10 rounded-xl bg-[#036678]/10 flex items-center justify-center mb-4">
                  <Settings className="w-5 h-5 text-[#036678]" />
                </div>
                <h3 className="font-semibold text-primary mb-1">Flexible Payroll</h3>
                <p className="text-sm text-primary/60">
                  Configure payment intervals and automate disbursements
                </p>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
