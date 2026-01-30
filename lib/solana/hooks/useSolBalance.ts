/**
 * Hook to fetch and display SOL balance
 */

"use client";

import { useState, useEffect, useCallback } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";

export function useSolBalance() {
  const { connection } = useConnection();
  const { publicKey } = useWallet();
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBalance = useCallback(async () => {
    if (!publicKey) {
      setBalance(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const lamports = await connection.getBalance(publicKey);
      const sol = lamports / LAMPORTS_PER_SOL;
      setBalance(sol);
    } catch (err: any) {
      console.error("Error fetching SOL balance:", err);
      setError(err.message || "Failed to fetch balance");
      setBalance(null);
    } finally {
      setLoading(false);
    }
  }, [connection, publicKey]);

  // Fetch on mount and when wallet changes
  useEffect(() => {
    fetchBalance();
  }, [fetchBalance]);

  // Format balance for display
  const formattedBalance = balance !== null 
    ? balance.toLocaleString(undefined, { 
        minimumFractionDigits: 2, 
        maximumFractionDigits: 4 
      })
    : "0.00";

  return {
    balance,
    formattedBalance,
    loading,
    error,
    refetch: fetchBalance,
  };
}
