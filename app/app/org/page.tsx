"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { WalletConnectPrompt } from "@/components/wallet/WalletConnectPrompt";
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
  Loader2,
  Copy,
  ExternalLink,
} from "lucide-react";
import { useState } from "react";
import { PublicKey } from "@solana/web3.js";
import { toast } from "sonner";
import {
  useOrganization,
  useCvctMint,
  useCvctAccount,
} from "@/lib/solana/hooks";
import { deriveCvctAccountPda } from "@/lib/solana/pda";

export default function OrganizationPage() {
  const { connected, publicKey } = useWallet();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [cvctMintInput, setCvctMintInput] = useState("");
  const [operatorInput, setOperatorInput] = useState("");

  // Use the organization hook
  const {
    organization,
    orgAddress,
    exists: orgExists,
    loading: orgLoading,
    initialize: initializeOrg,
    setOperator,
    initializing,
    settingOperator,
    refetch: refetchOrg,
  } = useOrganization();

  // Use CVCT hooks to get user's CVCT mint and account
  const {
    cvctMint,
    cvctMintAddress,
    exists: cvctMintExists,
  } = useCvctMint();

  const {
    cvctAccountAddress,
    exists: cvctAccountExists,
  } = useCvctAccount(cvctMintAddress);

  const handleInitializeOrg = async () => {
    if (!publicKey) return;

    let cvctMintPubkey: PublicKey;
    let treasuryPubkey: PublicKey;

    try {
      // Use input or default to user's CVCT mint
      if (cvctMintInput) {
        cvctMintPubkey = new PublicKey(cvctMintInput);
      } else if (cvctMintAddress) {
        cvctMintPubkey = cvctMintAddress;
      } else {
        toast.error("Please enter a CVCT Mint address");
        return;
      }

      // Derive user's CVCT account as treasury
      const treasuryPda = deriveCvctAccountPda(cvctMintPubkey, publicKey);
      treasuryPubkey = treasuryPda.address;

      await initializeOrg(cvctMintPubkey, treasuryPubkey);
      setShowCreateForm(false);
      setCvctMintInput("");
    } catch (err) {
      toast.error("Invalid CVCT Mint address");
    }
  };

  const handleSetOperator = async () => {
    if (!operatorInput) {
      await setOperator(null);
      setOperatorInput("");
      return;
    }

    try {
      const operatorPubkey = new PublicKey(operatorInput);
      await setOperator(operatorPubkey);
      setOperatorInput("");
    } catch {
      toast.error("Invalid operator address");
    }
  };

  const handleRemoveOperator = async () => {
    await setOperator(null);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  if (!connected) {
    return (
      <WalletConnectPrompt
        description="Connect your Solana wallet to manage your organization."
        icon={Building2}
      />
    );
  }

  // Show organization details if it exists
  if (orgExists && organization) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Organization</h1>
            <p className="text-muted-foreground mt-1">
              Manage your organization settings and CVCT payroll example
            </p>
          </div>
          <Badge variant="default" className="gap-1">
            <CheckCircle className="size-3" />
            Active
          </Badge>
        </div>

        {/* Organization Info */}
        <Card>
          <CardHeader>
            <CardTitle>Organization Details</CardTitle>
            <CardDescription>
              Your on-chain organization configuration
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-muted-foreground text-xs uppercase tracking-wide">
                  Organization PDA
                </Label>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-sm font-mono bg-muted px-3 py-2 rounded-md truncate">
                    {orgAddress?.toBase58()}
                  </code>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => copyToClipboard(orgAddress?.toBase58() || "")}
                  >
                    <Copy className="size-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-muted-foreground text-xs uppercase tracking-wide">
                  Authority
                </Label>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-sm font-mono bg-muted px-3 py-2 rounded-md truncate">
                    {organization.authority.toBase58().slice(0, 20)}...
                  </code>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => copyToClipboard(organization.authority.toBase58())}
                  >
                    <Copy className="size-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-muted-foreground text-xs uppercase tracking-wide">
                  CVCT Mint
                </Label>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-sm font-mono bg-muted px-3 py-2 rounded-md truncate">
                    {organization.cvctMint.toBase58().slice(0, 20)}...
                  </code>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => copyToClipboard(organization.cvctMint.toBase58())}
                  >
                    <Copy className="size-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-muted-foreground text-xs uppercase tracking-wide">
                  Treasury
                </Label>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-sm font-mono bg-muted px-3 py-2 rounded-md truncate">
                    {organization.treasury.toBase58().slice(0, 20)}...
                  </code>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => copyToClipboard(organization.treasury.toBase58())}
                  >
                    <Copy className="size-4" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Operator Management */}
        <Card>
          <CardHeader>
            <CardTitle>Payroll Operator</CardTitle>
            <CardDescription>
              Set a designated operator who can run payroll on your behalf
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {organization.operator ? (
              <div className="flex items-center justify-between p-4 rounded-lg bg-muted">
                <div>
                  <p className="text-sm font-medium">Current Operator</p>
                  <code className="text-xs font-mono text-muted-foreground">
                    {organization.operator.toBase58()}
                  </code>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleRemoveOperator}
                  disabled={settingOperator}
                >
                  {settingOperator ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    "Remove Operator"
                  )}
                </Button>
              </div>
            ) : (
              <div className="flex gap-3">
                <Input
                  placeholder="Enter operator wallet address..."
                  className="font-mono text-sm"
                  value={operatorInput}
                  onChange={(e) => setOperatorInput(e.target.value)}
                />
                <Button
                  onClick={handleSetOperator}
                  disabled={settingOperator || !operatorInput}
                >
                  {settingOperator ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    "Set Operator"
                  )}
                </Button>
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              The operator can run payroll instructions but cannot modify organization settings.
            </p>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="hover:border-primary/50 transition-colors cursor-pointer">
            <CardContent className="pt-6">
              <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <Users className="size-5 text-primary" />
              </div>
              <CardTitle className="text-base mb-1">Team Members</CardTitle>
              <CardDescription>
                Add and manage payroll members
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="hover:border-primary/50 transition-colors cursor-pointer">
            <CardContent className="pt-6">
              <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <Wallet className="size-5 text-primary" />
              </div>
              <CardTitle className="text-base mb-1">Treasury</CardTitle>
              <CardDescription>
                Fund your organization treasury
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="hover:border-primary/50 transition-colors cursor-pointer">
            <CardContent className="pt-6">
              <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <Settings className="size-5 text-primary" />
              </div>
              <CardTitle className="text-base mb-1">Payroll</CardTitle>
              <CardDescription>
                Configure payment schedules
              </CardDescription>
            </CardContent>
          </Card>
        </div>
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
            Manage your organization settings and CVCT payroll example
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
              Set up your organization to manage CVCT-powered payroll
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
                    placeholder={cvctMintAddress?.toBase58() || "Enter CVCT mint address..."}
                    className="font-mono text-sm"
                    value={cvctMintInput}
                    onChange={(e) => setCvctMintInput(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    {cvctMintExists 
                      ? "Leave empty to use your CVCT mint"
                      : "The CVCT mint your organization will use for payroll"
                    }
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="treasury">Treasury Account</Label>
                  <Input
                    id="treasury"
                    type="text"
                    placeholder={cvctAccountAddress?.toBase58().slice(0, 30) + "..." || "Auto-derived from CVCT Account"}
                    className="font-mono text-sm"
                    disabled
                  />
                  <p className="text-xs text-muted-foreground">
                    Your CVCT account will serve as the organization treasury (auto-derived)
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
              <Button 
                onClick={handleInitializeOrg}
                disabled={initializing || (!cvctMintInput && !cvctMintExists)}
              >
                {initializing ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Building2 className="size-4" />
                )}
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
                  All financial data is encrypted on-chain using CVCT and FHE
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
                  Add team members with encrypted payment rates (CVCT)
                </CardDescription>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <Settings className="size-5 text-primary" />
                </div>
                <CardTitle className="text-base mb-1">CVCT Payroll</CardTitle>
                <CardDescription>
                  Example: Configure intervals and automate confidential payments
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
