/**
 * Transaction History Hook
 * 
 * Manages transaction history storage and retrieval for the UI
 */

"use client";

import { useState, useCallback, useEffect } from "react";
import { useWallet } from "@solana/wallet-adapter-react";

// ============================================
//            Types
// ============================================

export type TransactionType = 
  | "deposit"
  | "withdraw"
  | "transfer"
  | "initialize_account"
  | "initialize_org"
  | "create_payroll"
  | "add_member"
  | "update_member"
  | "run_payroll"
  | "pause_payroll"
  | "resume_payroll"
  | "close_payroll"
  | "set_operator"
  | "unknown";

export type TransactionStatus = "pending" | "confirmed" | "failed";

export interface TransactionRecord {
  /** Unique ID for this record */
  id: string;
  /** Transaction signature */
  signature: string;
  /** Type of transaction */
  type: TransactionType;
  /** Human-readable description */
  description: string;
  /** Transaction status */
  status: TransactionStatus;
  /** Timestamp (ISO string) */
  timestamp: string;
  /** Amount involved (if applicable) */
  amount?: number;
  /** Token/currency symbol */
  symbol?: string;
  /** Recipient address (if applicable) */
  recipient?: string;
  /** Error message (if failed) */
  error?: string;
}

export interface UseTransactionHistoryResult {
  /** All transaction records */
  transactions: TransactionRecord[];
  /** Recent transactions (last 10) */
  recentTransactions: TransactionRecord[];
  /** Add a new transaction */
  addTransaction: (tx: Omit<TransactionRecord, "id" | "timestamp">) => void;
  /** Update transaction status */
  updateTransaction: (signature: string, updates: Partial<TransactionRecord>) => void;
  /** Clear all history */
  clearHistory: () => void;
  /** Get transaction by signature */
  getTransaction: (signature: string) => TransactionRecord | undefined;
}

// ============================================
//            Storage Keys
// ============================================

const STORAGE_KEY = "veilpay_tx_history";
const MAX_STORED_TRANSACTIONS = 100;

// ============================================
//            Helper Functions
// ============================================

function generateId(): string {
  return `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function loadFromStorage(walletAddress: string): TransactionRecord[] {
  if (typeof window === "undefined") return [];
  
  try {
    const key = `${STORAGE_KEY}_${walletAddress}`;
    const stored = localStorage.getItem(key);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

function saveToStorage(walletAddress: string, transactions: TransactionRecord[]): void {
  if (typeof window === "undefined") return;
  
  try {
    const key = `${STORAGE_KEY}_${walletAddress}`;
    // Keep only the most recent transactions
    const trimmed = transactions.slice(0, MAX_STORED_TRANSACTIONS);
    localStorage.setItem(key, JSON.stringify(trimmed));
  } catch {
    // Storage full or unavailable
  }
}

// ============================================
//            Hook
// ============================================

export function useTransactionHistory(): UseTransactionHistoryResult {
  const { publicKey } = useWallet();
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);

  // Load transactions from storage when wallet connects
  useEffect(() => {
    if (!publicKey) {
      setTransactions([]);
      return;
    }

    const stored = loadFromStorage(publicKey.toBase58());
    setTransactions(stored);
  }, [publicKey]);

  // Add a new transaction
  const addTransaction = useCallback(
    (tx: Omit<TransactionRecord, "id" | "timestamp">) => {
      if (!publicKey) return;

      const newTx: TransactionRecord = {
        ...tx,
        id: generateId(),
        timestamp: new Date().toISOString(),
      };

      setTransactions((prev) => {
        const updated = [newTx, ...prev];
        saveToStorage(publicKey.toBase58(), updated);
        return updated;
      });
    },
    [publicKey]
  );

  // Update an existing transaction
  const updateTransaction = useCallback(
    (signature: string, updates: Partial<TransactionRecord>) => {
      if (!publicKey) return;

      setTransactions((prev) => {
        const updated = prev.map((tx) =>
          tx.signature === signature ? { ...tx, ...updates } : tx
        );
        saveToStorage(publicKey.toBase58(), updated);
        return updated;
      });
    },
    [publicKey]
  );

  // Clear all history
  const clearHistory = useCallback(() => {
    if (!publicKey) return;

    setTransactions([]);
    saveToStorage(publicKey.toBase58(), []);
  }, [publicKey]);

  // Get transaction by signature
  const getTransaction = useCallback(
    (signature: string): TransactionRecord | undefined => {
      return transactions.find((tx) => tx.signature === signature);
    },
    [transactions]
  );

  // Recent transactions (last 10)
  const recentTransactions = transactions.slice(0, 10);

  return {
    transactions,
    recentTransactions,
    addTransaction,
    updateTransaction,
    clearHistory,
    getTransaction,
  };
}

// ============================================
//            Type Label Helpers
// ============================================

export function getTransactionTypeLabel(type: TransactionType): string {
  const labels: Record<TransactionType, string> = {
    deposit: "Deposit",
    withdraw: "Withdraw",
    transfer: "Transfer",
    initialize_account: "Initialize Account",
    initialize_org: "Create Organization",
    create_payroll: "Create Payroll",
    add_member: "Add Member",
    update_member: "Update Member",
    run_payroll: "Run Payroll",
    pause_payroll: "Pause Payroll",
    resume_payroll: "Resume Payroll",
    close_payroll: "Close Payroll",
    set_operator: "Set Operator",
    unknown: "Transaction",
  };
  return labels[type] || "Transaction";
}

export function getTransactionTypeIcon(type: TransactionType): string {
  const icons: Record<TransactionType, string> = {
    deposit: "↓",
    withdraw: "↑",
    transfer: "→",
    initialize_account: "+",
    initialize_org: "🏢",
    create_payroll: "📅",
    add_member: "👤",
    update_member: "✏️",
    run_payroll: "▶️",
    pause_payroll: "⏸️",
    resume_payroll: "▶️",
    close_payroll: "⏹️",
    set_operator: "🔑",
    unknown: "📝",
  };
  return icons[type] || "📝";
}

export function formatTransactionTime(timestamp: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function getSolscanUrl(signature: string, network: string = "devnet"): string {
  const baseUrl = network === "mainnet-beta" 
    ? "https://solscan.io" 
    : `https://solscan.io`;
  const cluster = network === "mainnet-beta" ? "" : `?cluster=${network}`;
  return `${baseUrl}/tx/${signature}${cluster}`;
}
