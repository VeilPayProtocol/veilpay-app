"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Send,
  Plus,
  Building2,
  Calendar,
  UserPlus,
  Pencil,
  Play,
  Pause,
  Square,
  Key,
  FileText,
  ExternalLink,
  Trash2,
  Loader2,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";
import {
  useTransactionHistory,
  type TransactionRecord,
  type TransactionType,
  formatTransactionTime,
  getSolscanUrl,
} from "@/lib/solana/hooks/useTransactionHistory";
import { NETWORK } from "@/lib/constants";

// ============================================
//            Icon Mapping
// ============================================

const typeIcons: Record<TransactionType, React.ReactNode> = {
  deposit: <ArrowDownToLine className="size-4" />,
  withdraw: <ArrowUpFromLine className="size-4" />,
  transfer: <Send className="size-4" />,
  initialize_account: <Plus className="size-4" />,
  initialize_org: <Building2 className="size-4" />,
  create_payroll: <Calendar className="size-4" />,
  add_member: <UserPlus className="size-4" />,
  update_member: <Pencil className="size-4" />,
  run_payroll: <Play className="size-4" />,
  pause_payroll: <Pause className="size-4" />,
  resume_payroll: <Play className="size-4" />,
  close_payroll: <Square className="size-4" />,
  set_operator: <Key className="size-4" />,
  unknown: <FileText className="size-4" />,
};

const statusIcons: Record<string, React.ReactNode> = {
  pending: <Loader2 className="size-4 animate-spin text-amber-500" />,
  confirmed: <CheckCircle className="size-4 text-green-500" />,
  failed: <XCircle className="size-4 text-red-500" />,
};

const statusColors: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  pending: "secondary",
  confirmed: "default",
  failed: "destructive",
};

// ============================================
//            Transaction Row
// ============================================

interface TransactionRowProps {
  tx: TransactionRecord;
}

function TransactionRow({ tx }: TransactionRowProps) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
      {/* Icon */}
      <div className="size-10 rounded-full bg-muted flex items-center justify-center shrink-0">
        {typeIcons[tx.type]}
      </div>
      
      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium text-sm truncate">{tx.description}</span>
          <Badge variant={statusColors[tx.status]} className="text-xs">
            {tx.status}
          </Badge>
        </div>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs text-muted-foreground">
            {formatTransactionTime(tx.timestamp)}
          </span>
          {tx.amount && tx.symbol && (
            <span className="text-xs font-mono text-muted-foreground">
              {tx.type === "deposit" ? "+" : tx.type === "withdraw" ? "-" : ""}
              {tx.amount.toLocaleString()} {tx.symbol}
            </span>
          )}
        </div>
      </div>

      {/* Status & Actions */}
      <div className="flex items-center gap-2 shrink-0">
        {statusIcons[tx.status]}
        <a
          href={getSolscanUrl(tx.signature, NETWORK)}
          target="_blank"
          rel="noopener noreferrer"
          className="p-1.5 rounded-md hover:bg-muted transition-colors"
          title="View on Solscan"
        >
          <ExternalLink className="size-4 text-muted-foreground" />
        </a>
      </div>
    </div>
  );
}

// ============================================
//        Transaction History Card
// ============================================

interface TransactionHistoryProps {
  title?: string;
  showClear?: boolean;
  maxItems?: number;
  className?: string;
}

export function TransactionHistory({
  title = "Recent Transactions",
  showClear = true,
  maxItems = 10,
  className = "",
}: TransactionHistoryProps) {
  const { recentTransactions, clearHistory } = useTransactionHistory();
  
  const displayedTransactions = recentTransactions.slice(0, maxItems);

  if (displayedTransactions.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-lg">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Clock className="size-10 text-muted-foreground/50 mb-3" />
            <p className="text-muted-foreground text-sm">
              No transactions yet
            </p>
            <p className="text-muted-foreground/60 text-xs mt-1">
              Your transaction history will appear here
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">{title}</CardTitle>
        {showClear && displayedTransactions.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearHistory}
            className="text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="size-4" />
            Clear
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-1">
        {displayedTransactions.map((tx) => (
          <TransactionRow key={tx.id} tx={tx} />
        ))}
      </CardContent>
    </Card>
  );
}

// ============================================
//        Compact Transaction List
// ============================================

interface CompactTransactionListProps {
  maxItems?: number;
}

export function CompactTransactionList({ maxItems = 5 }: CompactTransactionListProps) {
  const { recentTransactions } = useTransactionHistory();
  
  const displayedTransactions = recentTransactions.slice(0, maxItems);

  if (displayedTransactions.length === 0) {
    return (
      <div className="text-center py-4 text-muted-foreground text-sm">
        No recent transactions
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {displayedTransactions.map((tx) => (
        <div
          key={tx.id}
          className="flex items-center justify-between gap-2 text-sm"
        >
          <div className="flex items-center gap-2 min-w-0">
            {statusIcons[tx.status]}
            <span className="truncate">{tx.description}</span>
          </div>
          <span className="text-muted-foreground text-xs shrink-0">
            {formatTransactionTime(tx.timestamp)}
          </span>
        </div>
      ))}
    </div>
  );
}

export default TransactionHistory;
