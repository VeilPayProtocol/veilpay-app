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
} from "lucide-react";
import { useState } from "react";

export default function MembersPage() {
  const { connected } = useWallet();
  const [showAddForm, setShowAddForm] = useState(false);

  if (!connected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="size-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
          <Users className="size-8 text-primary" />
        </div>
        <h1 className="text-2xl font-semibold mb-2">Connect Your Wallet</h1>
        <p className="text-muted-foreground text-center max-w-md">
          Connect your Solana wallet to manage payroll members.
        </p>
      </div>
    );
  }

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
        <Button onClick={() => setShowAddForm(true)}>
          <Plus className="size-4" />
          Add Member
        </Button>
      </div>

      {/* Add Member Form */}
      {showAddForm && (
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
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="rate">Payment Rate (per interval)</Label>
                  <Input
                    id="rate"
                    type="number"
                    placeholder="1000.00"
                  />
                  <p className="text-xs text-muted-foreground">
                    This rate will be encrypted before storing on-chain
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="payroll">Select Payroll</Label>
                  <Select>
                    <SelectTrigger id="payroll">
                      <SelectValue placeholder="Select a payroll..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none" disabled>
                        No payrolls available
                      </SelectItem>
                    </SelectContent>
                  </Select>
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
                    Payments verified via zero-knowledge proofs
                  </li>
                </ul>
              </div>
            </div>

            <Separator />

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setShowAddForm(false)}>
                Cancel
              </Button>
              <Button disabled>
                <Users className="size-4" />
                Add Member
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search & Filter */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input type="text" placeholder="Search members..." className="pl-10" />
        </div>
        <Select defaultValue="all">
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

      {/* Members Table */}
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
          </TableBody>
        </Table>
      </Card>

      {/* Example Member Row (Preview) */}
      <Card className="opacity-50">
        <CardHeader>
          <CardTitle className="text-base">Example Member (Preview)</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="border border-dashed rounded-lg overflow-hidden mx-6 mb-6">
            <Table>
              <TableBody>
                <TableRow>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="size-8">
                        <AvatarFallback className="text-xs">JD</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-sm">7xKp...4mNq</p>
                        <p className="text-xs text-muted-foreground">Developer</p>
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
                        Jan 1, 2026
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="gap-1">
                      <span className="size-1.5 rounded-full bg-green-500" />
                      Active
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
                        <DropdownMenuItem>
                          <Play className="size-4" />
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
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
