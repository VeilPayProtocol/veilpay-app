/**
 * React hooks for CVCT token operations
 */

"use client";

import { useState, useCallback, useEffect } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { PublicKey, Transaction } from "@solana/web3.js";
import { toast } from "sonner";

import {
  buildInitializeCvctMintTx,
  buildInitializeCvctAccountTx,
  buildDepositAndMintTx,
  buildBurnAndWithdrawTx,
  buildTransferCvctTx,
  getCvctPdas,
} from "../instructions";
import {
  fetchCvctMint,
  fetchCvctAccount,
  fetchCvctMintByAuthority,
  fetchCvctAccountByOwner,
  fetchVaultByCvctMint,
} from "../accounts";
import { deriveCvctMintPda, deriveCvctAccountPda, deriveAta } from "../pda";
import type { CvctMint, CvctAccount, Vault, TransactionResult } from "../types";

// ============================================
//            Hook Return Types
// ============================================

export interface UseCvctMintResult {
  cvctMint: CvctMint | null;
  cvctMintAddress: PublicKey | null;
  exists: boolean;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  initialize: (backingMint: PublicKey) => Promise<TransactionResult>;
  initializing: boolean;
}

export interface UseCvctAccountResult {
  cvctAccount: CvctAccount | null;
  cvctAccountAddress: PublicKey | null;
  exists: boolean;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  initialize: (cvctMint: PublicKey) => Promise<TransactionResult>;
  initializing: boolean;
}

export interface UseCvctOperationsResult {
  deposit: (amount: number, cvctMint: PublicKey, backingMint: PublicKey) => Promise<TransactionResult>;
  withdraw: (amount: number, cvctMint: PublicKey, backingMint: PublicKey) => Promise<TransactionResult>;
  transfer: (
    amount: number,
    recipient: PublicKey,
    cvctMint: PublicKey,
    ciphertext: Uint8Array
  ) => Promise<TransactionResult>;
  depositing: boolean;
  withdrawing: boolean;
  transferring: boolean;
}

// ============================================
//            useCvctMint Hook
// ============================================

/**
 * Hook to manage CVCT Mint for the connected wallet
 */
export function useCvctMint(): UseCvctMintResult {
  const { connection } = useConnection();
  const { publicKey, signTransaction } = useWallet();

  const [cvctMint, setCvctMint] = useState<CvctMint | null>(null);
  const [cvctMintAddress, setCvctMintAddress] = useState<PublicKey | null>(null);
  const [exists, setExists] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initializing, setInitializing] = useState(false);

  const refetch = useCallback(async () => {
    if (!publicKey) {
      setCvctMint(null);
      setCvctMintAddress(null);
      setExists(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await fetchCvctMintByAuthority(connection, publicKey);
      setCvctMintAddress(result.address);
      setCvctMint(result.data);
      setExists(result.exists);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch CVCT Mint");
      setCvctMint(null);
      setExists(false);
    } finally {
      setLoading(false);
    }
  }, [connection, publicKey]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const initialize = useCallback(
    async (backingMint: PublicKey): Promise<TransactionResult> => {
      if (!publicKey || !signTransaction) {
        return { success: false, signature: null, error: "Wallet not connected" };
      }

      setInitializing(true);

      try {
        const tx = buildInitializeCvctMintTx({
          authority: publicKey,
          backingMint,
        });

        const { blockhash, lastValidBlockHeight } =
          await connection.getLatestBlockhash("confirmed");

        tx.recentBlockhash = blockhash;
        tx.feePayer = publicKey;

        const signed = await signTransaction(tx);
        const signature = await connection.sendRawTransaction(signed.serialize());

        await connection.confirmTransaction(
          { signature, blockhash, lastValidBlockHeight },
          "confirmed"
        );

        toast.success("CVCT Mint initialized successfully!");
        await refetch();

        return { success: true, signature, error: null };
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to initialize CVCT Mint";
        toast.error(message);
        return { success: false, signature: null, error: message };
      } finally {
        setInitializing(false);
      }
    },
    [connection, publicKey, signTransaction, refetch]
  );

  return {
    cvctMint,
    cvctMintAddress,
    exists,
    loading,
    error,
    refetch,
    initialize,
    initializing,
  };
}

// ============================================
//          useCvctAccount Hook
// ============================================

/**
 * Hook to manage CVCT Account for the connected wallet
 */
export function useCvctAccount(cvctMint: PublicKey | null): UseCvctAccountResult {
  const { connection } = useConnection();
  const { publicKey, signTransaction } = useWallet();

  const [cvctAccount, setCvctAccount] = useState<CvctAccount | null>(null);
  const [cvctAccountAddress, setCvctAccountAddress] = useState<PublicKey | null>(null);
  const [exists, setExists] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initializing, setInitializing] = useState(false);

  const refetch = useCallback(async () => {
    if (!publicKey || !cvctMint) {
      setCvctAccount(null);
      setCvctAccountAddress(null);
      setExists(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await fetchCvctAccountByOwner(connection, cvctMint, publicKey);
      setCvctAccountAddress(result.address);
      setCvctAccount(result.data);
      setExists(result.exists);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch CVCT Account");
      setCvctAccount(null);
      setExists(false);
    } finally {
      setLoading(false);
    }
  }, [connection, publicKey, cvctMint]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const initialize = useCallback(
    async (mint: PublicKey): Promise<TransactionResult> => {
      if (!publicKey || !signTransaction) {
        return { success: false, signature: null, error: "Wallet not connected" };
      }

      setInitializing(true);

      try {
        const tx = buildInitializeCvctAccountTx({
          owner: publicKey,
          cvctMint: mint,
        });

        const { blockhash, lastValidBlockHeight } =
          await connection.getLatestBlockhash("confirmed");

        tx.recentBlockhash = blockhash;
        tx.feePayer = publicKey;

        const signed = await signTransaction(tx);
        const signature = await connection.sendRawTransaction(signed.serialize());

        await connection.confirmTransaction(
          { signature, blockhash, lastValidBlockHeight },
          "confirmed"
        );

        toast.success("CVCT Account initialized successfully!");
        await refetch();

        return { success: true, signature, error: null };
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to initialize CVCT Account";
        toast.error(message);
        return { success: false, signature: null, error: message };
      } finally {
        setInitializing(false);
      }
    },
    [connection, publicKey, signTransaction, refetch]
  );

  return {
    cvctAccount,
    cvctAccountAddress,
    exists,
    loading,
    error,
    refetch,
    initialize,
    initializing,
  };
}

// ============================================
//        useCvctOperations Hook
// ============================================

/**
 * Hook for CVCT deposit, withdraw, and transfer operations
 */
export function useCvctOperations(): UseCvctOperationsResult {
  const { connection } = useConnection();
  const { publicKey, signTransaction } = useWallet();

  const [depositing, setDepositing] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const [transferring, setTransferring] = useState(false);

  const deposit = useCallback(
    async (
      amount: number,
      cvctMint: PublicKey,
      backingMint: PublicKey
    ): Promise<TransactionResult> => {
      if (!publicKey || !signTransaction) {
        return { success: false, signature: null, error: "Wallet not connected" };
      }

      setDepositing(true);

      try {
        const userTokenAccount = deriveAta(publicKey, backingMint);

        const tx = buildDepositAndMintTx(
          {
            user: publicKey,
            cvctMint,
            userTokenAccount,
          },
          { amount }
        );

        const { blockhash, lastValidBlockHeight } =
          await connection.getLatestBlockhash("confirmed");

        tx.recentBlockhash = blockhash;
        tx.feePayer = publicKey;

        const signed = await signTransaction(tx);
        const signature = await connection.sendRawTransaction(signed.serialize());

        await connection.confirmTransaction(
          { signature, blockhash, lastValidBlockHeight },
          "confirmed"
        );

        toast.success(`Deposited ${amount} tokens successfully!`);
        return { success: true, signature, error: null };
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to deposit";
        toast.error(message);
        return { success: false, signature: null, error: message };
      } finally {
        setDepositing(false);
      }
    },
    [connection, publicKey, signTransaction]
  );

  const withdraw = useCallback(
    async (
      amount: number,
      cvctMint: PublicKey,
      backingMint: PublicKey
    ): Promise<TransactionResult> => {
      if (!publicKey || !signTransaction) {
        return { success: false, signature: null, error: "Wallet not connected" };
      }

      setWithdrawing(true);

      try {
        const userTokenAccount = deriveAta(publicKey, backingMint);

        const tx = buildBurnAndWithdrawTx(
          {
            user: publicKey,
            cvctMint,
            userTokenAccount,
          },
          { amount }
        );

        const { blockhash, lastValidBlockHeight } =
          await connection.getLatestBlockhash("confirmed");

        tx.recentBlockhash = blockhash;
        tx.feePayer = publicKey;

        const signed = await signTransaction(tx);
        const signature = await connection.sendRawTransaction(signed.serialize());

        await connection.confirmTransaction(
          { signature, blockhash, lastValidBlockHeight },
          "confirmed"
        );

        toast.success(`Withdrew ${amount} tokens successfully!`);
        return { success: true, signature, error: null };
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to withdraw";
        toast.error(message);
        return { success: false, signature: null, error: message };
      } finally {
        setWithdrawing(false);
      }
    },
    [connection, publicKey, signTransaction]
  );

  const transfer = useCallback(
    async (
      amount: number,
      recipient: PublicKey,
      cvctMint: PublicKey,
      ciphertext: Uint8Array
    ): Promise<TransactionResult> => {
      if (!publicKey || !signTransaction) {
        return { success: false, signature: null, error: "Wallet not connected" };
      }

      setTransferring(true);

      try {
        const tx = buildTransferCvctTx(
          {
            from: publicKey,
            toCvctAccountOwner: recipient,
            cvctMint,
          },
          { ciphertext }
        );

        const { blockhash, lastValidBlockHeight } =
          await connection.getLatestBlockhash("confirmed");

        tx.recentBlockhash = blockhash;
        tx.feePayer = publicKey;

        const signed = await signTransaction(tx);
        const signature = await connection.sendRawTransaction(signed.serialize());

        await connection.confirmTransaction(
          { signature, blockhash, lastValidBlockHeight },
          "confirmed"
        );

        toast.success("Transfer completed successfully!");
        return { success: true, signature, error: null };
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to transfer";
        toast.error(message);
        return { success: false, signature: null, error: message };
      } finally {
        setTransferring(false);
      }
    },
    [connection, publicKey, signTransaction]
  );

  return {
    deposit,
    withdraw,
    transfer,
    depositing,
    withdrawing,
    transferring,
  };
}

// ============================================
//          Utility Hooks
// ============================================

/**
 * Hook to get CVCT PDAs for the connected wallet
 */
export function useCvctPdas(cvctMintAuthority: PublicKey | null) {
  const { publicKey } = useWallet();

  if (!cvctMintAuthority || !publicKey) {
    return null;
  }

  return getCvctPdas(cvctMintAuthority, publicKey);
}

// ============================================
//       useBalanceDecryption Hook
// ============================================

/**
 * Result type for balance decryption hook
 */
export interface UseBalanceDecryptionResult {
  /** Decrypted balance (raw value in smallest unit) */
  decryptedBalance: bigint | null;
  /** Formatted balance for display */
  formattedBalance: string;
  /** Whether the balance is currently decrypted */
  isDecrypted: boolean;
  /** Whether decryption is in progress */
  decrypting: boolean;
  /** Error message if decryption failed */
  error: string | null;
  /** Trigger decryption */
  decrypt: () => Promise<void>;
  /** Clear decrypted data */
  clear: () => void;
}

/**
 * Hook for decrypting encrypted CVCT balance
 * 
 * @param cvctAccount - The CVCT account data (with encrypted balance)
 * @param decimals - Token decimals for formatting (default: 6)
 * @returns Decryption state and functions
 */
export function useBalanceDecryption(
  cvctAccount: CvctAccount | null,
  decimals: number = 6
): UseBalanceDecryptionResult {
  const { publicKey, signMessage } = useWallet();
  
  const [decryptedBalance, setDecryptedBalance] = useState<bigint | null>(null);
  const [formattedBalance, setFormattedBalance] = useState("●●●●●●");
  const [isDecrypted, setIsDecrypted] = useState(false);
  const [decrypting, setDecrypting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const decrypt = useCallback(async () => {
    if (!cvctAccount || !publicKey || !signMessage) {
      setError("Wallet not connected or no account");
      return;
    }

    setDecrypting(true);
    setError(null);

    try {
      // Import dynamically to avoid SSR issues
      const { euint128ToHandle, decryptBalance } = await import("../encryption");
      
      // Get the handle from the encrypted balance
      const handle = euint128ToHandle(cvctAccount.balance);
      
      // Request decryption
      const result = await decryptBalance(
        handle,
        publicKey,
        signMessage,
        decimals
      );

      setDecryptedBalance(result.rawValue);
      setFormattedBalance(result.formattedValue);
      setIsDecrypted(true);
      
      toast.success("Balance decrypted successfully!");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to decrypt balance";
      setError(message);
      toast.error(message);
    } finally {
      setDecrypting(false);
    }
  }, [cvctAccount, publicKey, signMessage, decimals]);

  const clear = useCallback(() => {
    setDecryptedBalance(null);
    setFormattedBalance("●●●●●●");
    setIsDecrypted(false);
    setError(null);
  }, []);

  // Clear when account changes
  useEffect(() => {
    clear();
  }, [cvctAccount, clear]);

  return {
    decryptedBalance,
    formattedBalance,
    isDecrypted,
    decrypting,
    error,
    decrypt,
    clear,
  };
}

