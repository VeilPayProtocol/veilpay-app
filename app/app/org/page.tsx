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
import { Separator } from "@/components/ui/separator";
import {
  Building2,
  Plus,
  Users,
  Wallet,
  Settings,
  Shield,
  CheckCircle,
} from "lucide-react";
import { useState } from "react";

export default function OrganizationPage() {
  const { connected, publicKey } = useWallet();
  const [showCreateForm, setShowCreateForm] = useState(false);

  if (!connected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="size-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
          <Building2 className="size-8 text-primary" />
        </div>
        <h1 className="text-2xl font-semibold mb-2">Connect Your Wallet</h1>
        <p className="text-muted-foreground text-center max-w-md">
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
          <h1 className="text-2xl font-semibold">Organization</h1>
          <p className="text-muted-foreground mt-1">
            Manage your organization and payroll settings
          </p>
        </div>
        {!showCreateForm && (
          <Button onClick={() => setShowCreateForm(true)}>
            <Plus className="size-4" />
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
                <div className="space-y-2">
                  <Label htmlFor="cvct-mint">CVCT Mint Address</Label>
                  <Input
                    id="cvct-mint"
                    type="text"
                    placeholder="Select or enter CVCT mint..."
                    className="font-mono text-sm"
                  />
                  <p className="text-xs text-muted-foreground">
                    The CVCT mint your organization will use for payroll
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="treasury">Treasury Account</Label>
                  <Input
                    id="treasury"
                    type="text"
                    placeholder="Your CVCT account address..."
                    className="font-mono text-sm"
                  />
                  <p className="text-xs text-muted-foreground">
                    Your CVCT account that will serve as the organization
                    treasury
                  </p>
                </div>
              </div>

              <div className="rounded-lg bg-muted p-6">
                <h4 className="font-medium mb-4">What happens next?</h4>
                <ul className="space-y-3 text-sm text-muted-foreground">
                  <li className="flex items-start gap-3">
                    <Badge
                      variant="secondary"
                      className="size-5 rounded-full p-0 flex items-center justify-center shrink-0 mt-0.5"
                    >
                      1
                    </Badge>
                    Organization PDA is created on-chain
                  </li>
                  <li className="flex items-start gap-3">
                    <Badge
                      variant="secondary"
                      className="size-5 rounded-full p-0 flex items-center justify-center shrink-0 mt-0.5"
                    >
                      2
                    </Badge>
                    Your wallet becomes the organization authority
                  </li>
                  <li className="flex items-start gap-3">
                    <Badge
                      variant="secondary"
                      className="size-5 rounded-full p-0 flex items-center justify-center shrink-0 mt-0.5"
                    >
                      3
                    </Badge>
                    You can create payrolls and add members
                  </li>
                </ul>
              </div>
            </div>

            <Separator />

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setShowCreateForm(false)}>
                Cancel
              </Button>
              <Button disabled>
                <Building2 className="size-4" />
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
                <div className="size-16 rounded-2xl bg-muted flex items-center justify-center mb-6">
                  <Building2 className="size-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-2">
                  No Organization Found
                </h3>
                <p className="text-muted-foreground max-w-md mb-6">
                  Create an organization to start managing confidential payroll
                  for your team.
                </p>
                <Button onClick={() => setShowCreateForm(true)}>
                  <Plus className="size-4" />
                  Create Organization
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <Shield className="size-5 text-primary" />
                </div>
                <CardTitle className="text-base mb-1">Privacy First</CardTitle>
                <CardDescription>
                  All payroll data is encrypted on-chain using zero-knowledge
                  proofs
                </CardDescription>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <Users className="size-5 text-primary" />
                </div>
                <CardTitle className="text-base mb-1">Team Management</CardTitle>
                <CardDescription>
                  Add team members with encrypted compensation rates
                </CardDescription>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <Settings className="size-5 text-primary" />
                </div>
                <CardTitle className="text-base mb-1">Flexible Payroll</CardTitle>
                <CardDescription>
                  Configure payment intervals and automate disbursements
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
