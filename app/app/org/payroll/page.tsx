"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { 
  FileText, 
  Plus, 
  Play,
  Pause,
  Users,
  Clock,
  AlertCircle
} from "lucide-react";
import { useState } from "react";

export default function PayrollPage() {
  const { connected } = useWallet();
  const [showCreateForm, setShowCreateForm] = useState(false);

  if (!connected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-16 h-16 rounded-2xl bg-[#036678]/10 flex items-center justify-center mb-6">
          <FileText className="w-8 h-8 text-[#036678]" />
        </div>
        <h1 className="text-2xl font-semibold text-primary mb-2">
          Connect Your Wallet
        </h1>
        <p className="text-primary/60 text-center max-w-md">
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
          <h1 className="text-2xl font-semibold text-primary">Payroll</h1>
          <p className="text-primary/60 mt-1">
            Create and manage confidential payroll schedules
          </p>
        </div>
        <Button onClick={() => setShowCreateForm(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Create Payroll
        </Button>
      </div>

      {/* Alert - No Org */}
      <div className="flex items-center gap-4 p-4 rounded-xl bg-amber-50 border border-amber-200">
        <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
          <AlertCircle className="w-5 h-5 text-amber-600" />
        </div>
        <div className="flex-1">
          <p className="font-medium text-amber-800">Organization Required</p>
          <p className="text-sm text-amber-600">
            You need to create an organization before setting up payroll.
          </p>
        </div>
        <Button variant="outline" size="sm" className="border-amber-300 text-amber-700 hover:bg-amber-100">
          Create Org
        </Button>
      </div>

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
              <div>
                <label className="block text-sm font-medium text-primary/70 mb-2">
                  Payment Interval
                </label>
                <select className="w-full px-4 py-3 bg-primary/5 border-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#036678]/20">
                  <option value="86400">Daily (24 hours)</option>
                  <option value="604800">Weekly (7 days)</option>
                  <option value="1209600">Bi-weekly (14 days)</option>
                  <option value="2592000" selected>Monthly (30 days)</option>
                </select>
                <p className="text-xs text-primary/50 mt-1">
                  How often payments will be processed
                </p>
              </div>

              <div className="bg-[#036678]/5 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4 text-[#036678]" />
                  <span className="text-sm font-medium text-primary">Interval Info</span>
                </div>
                <p className="text-sm text-primary/60">
                  Members will be paid their encrypted rate every interval period.
                  Payments can be triggered manually or by an authorized operator.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setShowCreateForm(false)}>
                Cancel
              </Button>
              <Button disabled>
                <FileText className="w-4 h-4 mr-2" />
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
              <div className="w-16 h-16 rounded-2xl bg-primary/5 flex items-center justify-center mb-6">
                <FileText className="w-8 h-8 text-primary/30" />
              </div>
              <h3 className="text-lg font-semibold text-primary mb-2">
                No Payrolls Yet
              </h3>
              <p className="text-primary/60 max-w-md mb-6">
                Create a payroll schedule to start managing team payments with encrypted rates.
              </p>
              <Button onClick={() => setShowCreateForm(true)} disabled>
                <Plus className="w-4 h-4 mr-2" />
                Create Payroll
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Payroll List Preview (for when payrolls exist) */}
      <Card className="opacity-50">
        <CardHeader>
          <CardTitle className="text-base">Example Payroll (Preview)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="border border-dashed border-primary/20 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                  <Play className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h4 className="font-medium text-primary">Monthly Payroll</h4>
                  <p className="text-sm text-primary/50">30-day interval • Active</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm font-medium text-primary">3 members</p>
                  <p className="text-xs text-primary/50">Next run: Jan 31</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm">
                    <Pause className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Users className="w-4 h-4" />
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
