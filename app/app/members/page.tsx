"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { 
  Users, 
  Plus, 
  Search,
  MoreHorizontal,
  Shield,
  Clock,
  CheckCircle,
  XCircle
} from "lucide-react";
import { useState } from "react";

export default function MembersPage() {
  const { connected } = useWallet();
  const [showAddForm, setShowAddForm] = useState(false);

  if (!connected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-16 h-16 rounded-2xl bg-[#036678]/10 flex items-center justify-center mb-6">
          <Users className="w-8 h-8 text-[#036678]" />
        </div>
        <h1 className="text-2xl font-semibold text-primary mb-2">
          Connect Your Wallet
        </h1>
        <p className="text-primary/60 text-center max-w-md">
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
          <h1 className="text-2xl font-semibold text-primary">Members</h1>
          <p className="text-primary/60 mt-1">
            Manage payroll members and their encrypted rates
          </p>
        </div>
        <Button onClick={() => setShowAddForm(true)}>
          <Plus className="w-4 h-4 mr-2" />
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
                <div>
                  <label className="block text-sm font-medium text-primary/70 mb-2">
                    Recipient Wallet Address
                  </label>
                  <input
                    type="text"
                    placeholder="Enter Solana address..."
                    className="w-full px-4 py-3 bg-primary/5 border-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#036678]/20 font-mono text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-primary/70 mb-2">
                    Payment Rate (per interval)
                  </label>
                  <input
                    type="number"
                    placeholder="1000.00"
                    className="w-full px-4 py-3 bg-primary/5 border-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#036678]/20"
                  />
                  <p className="text-xs text-primary/50 mt-1">
                    This rate will be encrypted before storing on-chain
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-primary/70 mb-2">
                    Select Payroll
                  </label>
                  <select className="w-full px-4 py-3 bg-primary/5 border-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#036678]/20">
                    <option value="">Select a payroll...</option>
                  </select>
                </div>
              </div>

              <div className="bg-[#036678]/5 rounded-xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Shield className="w-5 h-5 text-[#036678]" />
                  <span className="font-medium text-primary">Privacy Notice</span>
                </div>
                <ul className="space-y-3 text-sm text-primary/70">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                    Rate is encrypted client-side before submission
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                    Only the member can decrypt their own rate
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                    Payments verified via zero-knowledge proofs
                  </li>
                </ul>
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setShowAddForm(false)}>
                Cancel
              </Button>
              <Button disabled>
                <Users className="w-4 h-4 mr-2" />
                Add Member
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search & Filter */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/40" />
          <input
            type="text"
            placeholder="Search members..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-primary/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#036678]/20"
          />
        </div>
        <select className="px-4 py-2 text-sm bg-white border border-primary/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#036678]/20">
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Members Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-primary/10">
                  <th className="text-left py-4 px-6 text-sm font-medium text-primary/60">
                    Member
                  </th>
                  <th className="text-left py-4 px-6 text-sm font-medium text-primary/60">
                    Rate
                  </th>
                  <th className="text-left py-4 px-6 text-sm font-medium text-primary/60">
                    Last Paid
                  </th>
                  <th className="text-left py-4 px-6 text-sm font-medium text-primary/60">
                    Status
                  </th>
                  <th className="text-right py-4 px-6 text-sm font-medium text-primary/60">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {/* Empty state row */}
                <tr>
                  <td colSpan={5} className="py-12 text-center">
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 rounded-full bg-primary/5 flex items-center justify-center mb-4">
                        <Users className="w-6 h-6 text-primary/30" />
                      </div>
                      <p className="text-primary/60">No members added yet</p>
                      <p className="text-sm text-primary/40 mt-1">
                        Add your first team member to get started
                      </p>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Example Member Row (Preview) */}
      <Card className="opacity-50">
        <CardHeader>
          <CardTitle className="text-base">Example Member (Preview)</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="border border-dashed border-primary/20 rounded-xl overflow-hidden">
            <table className="w-full">
              <tbody>
                <tr className="border-b border-primary/5 last:border-0">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#036678]/10 flex items-center justify-center">
                        <span className="text-xs font-medium text-[#036678]">JD</span>
                      </div>
                      <div>
                        <p className="font-medium text-primary text-sm">7xKp...4mNq</p>
                        <p className="text-xs text-primary/50">Developer</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-[#036678]" />
                      <span className="text-sm text-primary/60">●●●●●●</span>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-primary/40" />
                      <span className="text-sm text-primary/60">Jan 1, 2026</span>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                      <CheckCircle className="w-3 h-3" />
                      Active
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
