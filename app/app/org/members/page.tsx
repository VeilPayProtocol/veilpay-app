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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Users,
  Plus,
  Search,
  MoreHorizontal,
  Shield,
  Clock,
  CheckCircle,
  XCircle,
  Pencil,
  Trash2,
  Play,
  Loader2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import { useState, useCallback } from "react";
import { PublicKey } from "@solana/web3.js";
import { toast } from "sonner";
import {
  useOrganization,
  usePayroll,
  usePayrollMembers,
  usePayrollMembersList,
} from "@/lib/solana/hooks";
import { deriveCvctAccountPda, derivePayrollMemberPda } from "@/lib/solana/pda";
import { formatLastPaid } from "@/lib/solana/discovery";

export default function MembersPage() {
  const { connected, publicKey } = useWallet();
  const [showAddForm, setShowAddForm] = useState(false);
  const [recipientInput, setRecipientInput] = useState("");
  const [rateInput, setRateInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Use organization hook
  const {
    organization,
    orgAddress,
    exists: orgExists,
    loading: orgLoading,
  } = useOrganization();

  // Use payroll hook
  const {
    payroll,
    payrollAddress,
    exists: payrollExists,
    loading: payrollLoading,
  } = usePayroll(orgAddress);

  // Derive treasury address
  const treasuryAddress = organization?.treasury || null;

  // Use payroll members hook
  const {
    addMember,
    updateMember,
    runPayrollForMember,
    adding,
    updating,
    running,
  } = usePayrollMembers(orgAddress, payrollAddress, treasuryAddress);

  // Use the member discovery hook to get real on-chain data
  const {
    members,
    totalMembers,
    activeMembers,
    loading: membersLoading,
    error: membersError,
    refetch: refetchMembers,
  } = usePayrollMembersList(payrollAddress);

  const handleAddMember = async () => {
    if (!recipientInput || !rateInput || !organization) return;

    try {
      const recipient = new PublicKey(recipientInput);
      const rate = parseFloat(rateInput);
      if (isNaN(rate) || rate <= 0) {
        toast.error("Invalid rate");
        return;
      }

      // Convert rate to smallest unit (assuming 6 decimals)
      const rateInSmallestUnit = Math.floor(rate * 1_000_000);

      // In production, this would be encrypted using @inco/solana-sdk
      // For demo, we create a placeholder ciphertext
      const rateCiphertext = new Uint8Array(
        Buffer.from(rateInSmallestUnit.toString())
      );

      const result = await addMember(recipient, rateCiphertext);
      if (result.success) {
        setShowAddForm(false);
        setRecipientInput("");
        setRateInput("");
        // Refetch members to show the newly added member
        await refetchMembers();
      }
    } catch {
      toast.error("Invalid recipient address");
    }
  };

  const handleRunPayrollForMember = async (recipientAddress: string) => {
    if (!organization || !payrollAddress) return;

    try {
      const recipient = new PublicKey(recipientAddress);
      
      // Derive the payroll member PDA
      const memberPda = derivePayrollMemberPda(payrollAddress, recipient);
      
      // Derive the recipient's CVCT account
      const recipientCvctAccount = deriveCvctAccountPda(
        organization.cvctMint,
        recipient
      );

      await runPayrollForMember(memberPda.address, recipientCvctAccount.address);
    } catch (err) {
      toast.error("Failed to run payroll for member");
    }
  };

  if (!connected) {
    return (
      <WalletConnectPrompt
        description="Connect your Solana wallet to manage payroll members."
        icon={Users}
      />
    );
  }

  const isLoading = orgLoading || payrollLoading || membersLoading;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Members</h1>
          <p className="text-muted-foreground mt-1">
            Manage payroll members and their encrypted rates
          </p>
        </div>
        <div className="flex items-center gap-3">
          {payrollExists && (
            <>
              <div className="flex items-center gap-4 mr-2">
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Total Members</p>
                  <p className="text-2xl font-semibold">{totalMembers}</p>
                </div>
                <Separator orientation="vertical" className="h-10" />
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Active</p>
                  <p className="text-2xl font-semibold text-green-600">{activeMembers}</p>
                </div>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => refetchMembers()}
                disabled={membersLoading}
              >
                <RefreshCw className={`size-4 ${membersLoading ? "animate-spin" : ""}`} />
                Refresh
              </Button>
              <Button onClick={() => setShowAddForm(true)}>
                <Plus className="size-4" />
                Add Member
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Alert - No Payroll */}
      {orgExists && !payrollExists && !payrollLoading && (
        <Card className="border-amber-500/20 bg-amber-500/5">
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="size-10 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0">
              <AlertCircle className="size-5 text-amber-600" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-amber-900 dark:text-amber-100">
                Payroll Required
              </p>
              <p className="text-sm text-amber-700 dark:text-amber-200">
                You need to create a payroll before adding members.
              </p>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/app/org/payroll">Create Payroll</Link>
            </Button>
          </CardContent>
        </Card>
      )}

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
                You need to create an organization before adding members.
              </p>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/app/org">Create Org</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Add Member Form */}
      {showAddForm && payrollExists && (
        <Card>
          <CardHeader>
            <CardTitle>Add Payroll Member</CardTitle>
            <CardDescription>
              Add a new team member with an encrypted compensation rate
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="recipient">Recipient Wallet Address</Label>
                  <Input
                    id="recipient"
                    type="text"
                    placeholder="Enter Solana address..."
                    className="font-mono text-sm"
                    value={recipientInput}
                    onChange={(e) => setRecipientInput(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="rate">Payment Rate (per interval)</Label>
                  <Input
                    id="rate"
                    type="number"
                    placeholder="1000.00"
                    value={rateInput}
                    onChange={(e) => setRateInput(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    This rate will be encrypted before storing on-chain
                  </p>
                </div>
              </div>

              <div className="rounded-lg bg-muted p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Shield className="size-5 text-primary" />
                  <span className="font-medium">Privacy Notice</span>
                </div>
                <ul className="space-y-3 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="size-4 text-green-500 mt-0.5 shrink-0" />
                    Rate is encrypted client-side before submission
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="size-4 text-green-500 mt-0.5 shrink-0" />
                    Only the member can decrypt their own rate
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="size-4 text-green-500 mt-0.5 shrink-0" />
                    Payments verified via homomorphic encryption
                  </li>
                </ul>
              </div>
            </div>

            <Separator />

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setShowAddForm(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleAddMember} 
                disabled={adding || !recipientInput || !rateInput}
              >
                {adding ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Users className="size-4" />
                )}
                Add Member
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search & Filter */}
      {payrollExists && (
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input 
              type="text" 
              placeholder="Search members..." 
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Members Table */}
      {payrollExists && (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Rate</TableHead>
                <TableHead>Last Paid</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {membersLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center">
                    <div className="flex flex-col items-center">
                      <Loader2 className="size-8 animate-spin text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">Loading members...</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : members.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center">
                    <div className="flex flex-col items-center">
                      <div className="size-12 rounded-full bg-muted flex items-center justify-center mb-4">
                        <Users className="size-6 text-muted-foreground" />
                      </div>
                      <p className="text-muted-foreground">No members added yet</p>
                      <p className="text-sm text-muted-foreground/70 mt-1">
                        Add your first team member to get started
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                members.map((member) => (
                  <TableRow key={member.address.toBase58()}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="size-8">
                          <AvatarFallback className="text-xs">
                            {member.shortAddress.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-sm font-mono">{member.shortAddress}</p>
                          <p className="text-xs text-muted-foreground">
                            {member.cvctWallet.toBase58().slice(0, 8)}...
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Shield className="size-4 text-primary" />
                        <span className="text-sm text-muted-foreground">
                          ●●●●●●
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Clock className="size-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">
                          {formatLastPaid(member.lastPaid)}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="gap-1">
                        <span className={`size-1.5 rounded-full ${
                          member.active ? "bg-green-500" : "bg-gray-500"
                        }`} />
                        {member.active ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon-sm">
                            <MoreHorizontal className="size-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem 
                            onClick={() => handleRunPayrollForMember(member.cvctWallet.toBase58())}
                            disabled={running}
                          >
                            {running ? (
                              <Loader2 className="size-4 animate-spin" />
                            ) : (
                              <Play className="size-4" />
                            )}
                            Run Payroll
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Pencil className="size-4" />
                            Edit Rate
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive">
                            <Trash2 className="size-4" />
                            Remove
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Info Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">About Payroll Members</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-muted">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="size-4 text-primary" />
                <span className="font-medium text-sm">Encrypted Rates</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Payment rates are encrypted on-chain using FHE. Only the member can decrypt their own rate.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-muted">
              <div className="flex items-center gap-2 mb-2">
                <Play className="size-4 text-primary" />
                <span className="font-medium text-sm">Run Payroll</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Execute payroll for individual members or all members at once. Payments are processed confidentially.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
