/**
 * React hooks for Payroll operations
 */

"use client";

import { useState, useCallback, useEffect } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
import { BN } from "@coral-xyz/anchor";
import { toast } from "sonner";

import {
  buildInitOrgTx,
  buildSetOperatorTx,
  buildCreatePayrollTx,
  buildAddPayrollMemberTx,
  buildUpdatePayrollMemberTx,
  buildRunPayrollForMemberTx,
  buildPausePayrollTx,
  buildResumePayrollTx,
  buildClosePayrollTx,
  getOrgPdas,
  getPayrollMemberPda,
  getRunPayrollPdas,
} from "../instructions";
import {
  fetchOrganization,
  fetchOrganizationByAuthority,
  fetchPayroll,
  fetchPayrollByOrgAndAdmin,
  fetchPayrollMember,
  fetchPayrollMemberByPayrollAndRecipient,
} from "../accounts";
import { deriveOrgPda, derivePayrollPda, derivePayrollMemberPda, deriveCvctAccountPda } from "../pda";
import type {
  Organization,
  Payroll,
  PayrollMember,
  TransactionResult,
} from "../types";

// ============================================
//            Hook Return Types
// ============================================

export interface UseOrganizationResult {
  organization: Organization | null;
  orgAddress: PublicKey | null;
  exists: boolean;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  initialize: (cvctMint: PublicKey, treasury: PublicKey) => Promise<TransactionResult>;
  setOperator: (operator: PublicKey | null) => Promise<TransactionResult>;
  initializing: boolean;
  settingOperator: boolean;
}

export interface UsePayrollResult {
  payroll: Payroll | null;
  payrollAddress: PublicKey | null;
  exists: boolean;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  create: (intervalSeconds: number) => Promise<TransactionResult>;
  pause: () => Promise<TransactionResult>;
  resume: () => Promise<TransactionResult>;
  close: () => Promise<TransactionResult>;
  creating: boolean;
  pausing: boolean;
  resuming: boolean;
  closing: boolean;
}

export interface UsePayrollMembersResult {
  addMember: (
    recipient: PublicKey,
    rateCiphertext: Uint8Array
  ) => Promise<TransactionResult>;
  updateMember: (
    memberAddress: PublicKey,
    newRateCiphertext: Uint8Array,
    active: boolean
  ) => Promise<TransactionResult>;
  runPayrollForMember: (
    memberAddress: PublicKey,
    memberCvctAccount: PublicKey
  ) => Promise<TransactionResult>;
  adding: boolean;
  updating: boolean;
  running: boolean;
}

export interface UsePayrollMemberDataResult {
  member: PayrollMember | null;
  memberAddress: PublicKey | null;
  exists: boolean;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

// ============================================
//          useOrganization Hook
// ============================================

/**
 * Hook to manage Organization for the connected wallet
 */
export function useOrganization(): UseOrganizationResult {
  const { connection } = useConnection();
  const { publicKey, signTransaction } = useWallet();

  const [organization, setOrganization] = useState<Organization | null>(null);
  const [orgAddress, setOrgAddress] = useState<PublicKey | null>(null);
  const [exists, setExists] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initializing, setInitializing] = useState(false);
  const [settingOperator, setSettingOperator] = useState(false);

  const refetch = useCallback(async () => {
    if (!publicKey) {
      setOrganization(null);
      setOrgAddress(null);
      setExists(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await fetchOrganizationByAuthority(connection, publicKey);
      setOrgAddress(result.address);
      setOrganization(result.data);
      setExists(result.exists);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch Organization");
      setOrganization(null);
      setExists(false);
    } finally {
      setLoading(false);
    }
  }, [connection, publicKey]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const initialize = useCallback(
    async (cvctMint: PublicKey, treasury: PublicKey): Promise<TransactionResult> => {
      if (!publicKey || !signTransaction) {
        return { success: false, signature: null, error: "Wallet not connected" };
      }

      setInitializing(true);

      try {
        const tx = buildInitOrgTx({
          authority: publicKey,
          cvctMint,
          treasury,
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

        toast.success("Organization initialized successfully!");
        await refetch();

        return { success: true, signature, error: null };
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to initialize Organization";
        toast.error(message);
        return { success: false, signature: null, error: message };
      } finally {
        setInitializing(false);
      }
    },
    [connection, publicKey, signTransaction, refetch]
  );

  const setOperator = useCallback(
    async (operator: PublicKey | null): Promise<TransactionResult> => {
      if (!publicKey || !signTransaction || !orgAddress) {
        return { success: false, signature: null, error: "Wallet not connected or org not found" };
      }

      setSettingOperator(true);

      try {
        const tx = buildSetOperatorTx(
          {
            authority: publicKey,
            org: orgAddress,
          },
          { operator }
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

        toast.success(operator ? "Operator set successfully!" : "Operator removed successfully!");
        await refetch();

        return { success: true, signature, error: null };
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to set operator";
        toast.error(message);
        return { success: false, signature: null, error: message };
      } finally {
        setSettingOperator(false);
      }
    },
    [connection, publicKey, signTransaction, orgAddress, refetch]
  );

  return {
    organization,
    orgAddress,
    exists,
    loading,
    error,
    refetch,
    initialize,
    setOperator,
    initializing,
    settingOperator,
  };
}

// ============================================
//            usePayroll Hook
// ============================================

/**
 * Hook to manage Payroll for the connected wallet's organization
 */
export function usePayroll(orgAddress: PublicKey | null): UsePayrollResult {
  const { connection } = useConnection();
  const { publicKey, signTransaction } = useWallet();

  const [payroll, setPayroll] = useState<Payroll | null>(null);
  const [payrollAddress, setPayrollAddress] = useState<PublicKey | null>(null);
  const [exists, setExists] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [pausing, setPausing] = useState(false);
  const [resuming, setResuming] = useState(false);
  const [closing, setClosing] = useState(false);

  const refetch = useCallback(async () => {
    if (!publicKey || !orgAddress) {
      setPayroll(null);
      setPayrollAddress(null);
      setExists(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await fetchPayrollByOrgAndAdmin(connection, orgAddress, publicKey);
      setPayrollAddress(result.address);
      setPayroll(result.data);
      setExists(result.exists);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch Payroll");
      setPayroll(null);
      setExists(false);
    } finally {
      setLoading(false);
    }
  }, [connection, publicKey, orgAddress]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const create = useCallback(
    async (intervalSeconds: number): Promise<TransactionResult> => {
      if (!publicKey || !signTransaction || !orgAddress) {
        return { success: false, signature: null, error: "Wallet not connected or org not found" };
      }

      setCreating(true);

      try {
        const tx = buildCreatePayrollTx(
          {
            admin: publicKey,
            org: orgAddress,
          },
          { interval: intervalSeconds }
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

        toast.success("Payroll created successfully!");
        await refetch();

        return { success: true, signature, error: null };
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to create Payroll";
        toast.error(message);
        return { success: false, signature: null, error: message };
      } finally {
        setCreating(false);
      }
    },
    [connection, publicKey, signTransaction, orgAddress, refetch]
  );

  const pause = useCallback(async (): Promise<TransactionResult> => {
    if (!publicKey || !signTransaction || !orgAddress || !payrollAddress) {
      return { success: false, signature: null, error: "Wallet not connected or payroll not found" };
    }

    setPausing(true);

    try {
      const tx = buildPausePayrollTx({
        admin: publicKey,
        org: orgAddress,
        payroll: payrollAddress,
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

      toast.success("Payroll paused successfully!");
      await refetch();

      return { success: true, signature, error: null };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to pause Payroll";
      toast.error(message);
      return { success: false, signature: null, error: message };
    } finally {
      setPausing(false);
    }
  }, [connection, publicKey, signTransaction, orgAddress, payrollAddress, refetch]);

  const resume = useCallback(async (): Promise<TransactionResult> => {
    if (!publicKey || !signTransaction || !orgAddress || !payrollAddress) {
      return { success: false, signature: null, error: "Wallet not connected or payroll not found" };
    }

    setResuming(true);

    try {
      const tx = buildResumePayrollTx({
        admin: publicKey,
        org: orgAddress,
        payroll: payrollAddress,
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

      toast.success("Payroll resumed successfully!");
      await refetch();

      return { success: true, signature, error: null };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to resume Payroll";
      toast.error(message);
      return { success: false, signature: null, error: message };
    } finally {
      setResuming(false);
    }
  }, [connection, publicKey, signTransaction, orgAddress, payrollAddress, refetch]);

  const close = useCallback(async (): Promise<TransactionResult> => {
    if (!publicKey || !signTransaction || !orgAddress || !payrollAddress) {
      return { success: false, signature: null, error: "Wallet not connected or payroll not found" };
    }

    setClosing(true);

    try {
      const tx = buildClosePayrollTx({
        admin: publicKey,
        org: orgAddress,
        payroll: payrollAddress,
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

      toast.success("Payroll closed successfully!");
      await refetch();

      return { success: true, signature, error: null };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to close Payroll";
      toast.error(message);
      return { success: false, signature: null, error: message };
    } finally {
      setClosing(false);
    }
  }, [connection, publicKey, signTransaction, orgAddress, payrollAddress, refetch]);

  return {
    payroll,
    payrollAddress,
    exists,
    loading,
    error,
    refetch,
    create,
    pause,
    resume,
    close,
    creating,
    pausing,
    resuming,
    closing,
  };
}

// ============================================
//        usePayrollMembers Hook
// ============================================

/**
 * Hook for payroll member operations
 */
export function usePayrollMembers(
  orgAddress: PublicKey | null,
  payrollAddress: PublicKey | null,
  treasuryAddress: PublicKey | null
): UsePayrollMembersResult {
  const { connection } = useConnection();
  const { publicKey, signTransaction } = useWallet();

  const [adding, setAdding] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [running, setRunning] = useState(false);

  const addMember = useCallback(
    async (
      recipient: PublicKey,
      rateCiphertext: Uint8Array
    ): Promise<TransactionResult> => {
      if (!publicKey || !signTransaction || !orgAddress || !payrollAddress) {
        return { success: false, signature: null, error: "Wallet not connected or payroll not found" };
      }

      setAdding(true);

      try {
        // Derive recipient's CVCT account (we need to know the CVCT mint)
        // For now, assume we can get it from the organization
        const orgData = await fetchOrganization(connection, orgAddress);
        if (!orgData.data) {
          throw new Error("Organization not found");
        }

        const recipientCvctAccount = deriveCvctAccountPda(
          orgData.data.cvctMint,
          recipient
        );

        const tx = buildAddPayrollMemberTx(
          {
            admin: publicKey,
            org: orgAddress,
            payroll: payrollAddress,
            recipient,
            recipientCvctAccount: recipientCvctAccount.address,
          },
          { rateCiphertext }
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

        toast.success("Member added successfully!");
        return { success: true, signature, error: null };
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to add member";
        toast.error(message);
        return { success: false, signature: null, error: message };
      } finally {
        setAdding(false);
      }
    },
    [connection, publicKey, signTransaction, orgAddress, payrollAddress]
  );

  const updateMember = useCallback(
    async (
      memberAddress: PublicKey,
      newRateCiphertext: Uint8Array,
      active: boolean
    ): Promise<TransactionResult> => {
      if (!publicKey || !signTransaction || !orgAddress || !payrollAddress) {
        return { success: false, signature: null, error: "Wallet not connected or payroll not found" };
      }

      setUpdating(true);

      try {
        const tx = buildUpdatePayrollMemberTx(
          {
            admin: publicKey,
            org: orgAddress,
            payroll: payrollAddress,
            payrollMemberState: memberAddress,
          },
          { newRateCiphertext, active }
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

        toast.success("Member updated successfully!");
        return { success: true, signature, error: null };
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to update member";
        toast.error(message);
        return { success: false, signature: null, error: message };
      } finally {
        setUpdating(false);
      }
    },
    [connection, publicKey, signTransaction, orgAddress, payrollAddress]
  );

  const runPayrollForMember = useCallback(
    async (
      memberAddress: PublicKey,
      memberCvctAccount: PublicKey
    ): Promise<TransactionResult> => {
      if (!publicKey || !signTransaction || !orgAddress || !payrollAddress || !treasuryAddress) {
        return { success: false, signature: null, error: "Wallet not connected or payroll not found" };
      }

      setRunning(true);

      try {
        const tx = buildRunPayrollForMemberTx({
          payer: publicKey,
          org: orgAddress,
          payroll: payrollAddress,
          payrollMemberState: memberAddress,
          orgTreasury: treasuryAddress,
          memberCvctAccount,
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

        toast.success("Payroll executed successfully!");
        return { success: true, signature, error: null };
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to run payroll";
        toast.error(message);
        return { success: false, signature: null, error: message };
      } finally {
        setRunning(false);
      }
    },
    [connection, publicKey, signTransaction, orgAddress, payrollAddress, treasuryAddress]
  );

  return {
    addMember,
    updateMember,
    runPayrollForMember,
    adding,
    updating,
    running,
  };
}

// ============================================
//       usePayrollMemberData Hook
// ============================================

/**
 * Hook to fetch a single payroll member's data
 */
export function usePayrollMemberData(
  payrollAddress: PublicKey | null,
  recipientAddress: PublicKey | null
): UsePayrollMemberDataResult {
  const { connection } = useConnection();

  const [member, setMember] = useState<PayrollMember | null>(null);
  const [memberAddress, setMemberAddress] = useState<PublicKey | null>(null);
  const [exists, setExists] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!payrollAddress || !recipientAddress) {
      setMember(null);
      setMemberAddress(null);
      setExists(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await fetchPayrollMemberByPayrollAndRecipient(
        connection,
        payrollAddress,
        recipientAddress
      );
      setMemberAddress(result.address);
      setMember(result.data);
      setExists(result.exists);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch PayrollMember");
      setMember(null);
      setExists(false);
    } finally {
      setLoading(false);
    }
  }, [connection, payrollAddress, recipientAddress]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return {
    member,
    memberAddress,
    exists,
    loading,
    error,
    refetch,
  };
}

// ============================================
//          Utility Hooks
// ============================================

/**
 * Hook to get Organization PDAs for the connected wallet
 */
export function useOrgPdas() {
  const { publicKey } = useWallet();

  if (!publicKey) {
    return null;
  }

  return getOrgPdas(publicKey);
}

// ============================================
//      usePayrollMembersList Hook
// ============================================

import type { PayrollMemberInfo } from "../discovery";

/**
 * Result type for member list hook
 */
export interface UsePayrollMembersListResult {
  /** List of discovered members */
  members: PayrollMemberInfo[];
  /** Total number of members */
  totalMembers: number;
  /** Number of active members */
  activeMembers: number;
  /** Whether discovery is in progress */
  loading: boolean;
  /** Error message if discovery failed */
  error: string | null;
  /** Refresh the member list */
  refetch: () => Promise<void>;
}

/**
 * Hook to discover and list all payroll members
 * 
 * @param payrollAddress - The payroll PDA address
 * @returns Member list with stats
 */
export function usePayrollMembersList(
  payrollAddress: PublicKey | null
): UsePayrollMembersListResult {
  const { connection } = useConnection();
  
  const [members, setMembers] = useState<PayrollMemberInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!payrollAddress) {
      setMembers([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Dynamic import to avoid SSR issues
      const { discoverPayrollMembers } = await import("../discovery");
      const discoveredMembers = await discoverPayrollMembers(connection, payrollAddress);
      setMembers(discoveredMembers);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to discover members";
      setError(message);
      setMembers([]);
    } finally {
      setLoading(false);
    }
  }, [connection, payrollAddress]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const totalMembers = members.length;
  const activeMembers = members.filter((m) => m.active).length;

  return {
    members,
    totalMembers,
    activeMembers,
    loading,
    error,
    refetch,
  };
}

/**
 * Hook to check member payment eligibility
 */
export function useMemberPaymentStatus(
  member: PayrollMember | null,
  payrollInterval: BN | null
) {
  const [isEligible, setIsEligible] = useState(false);
  const [timeUntilPayment, setTimeUntilPayment] = useState(0);
  const [formattedTimeUntil, setFormattedTimeUntil] = useState("N/A");

  useEffect(() => {
    if (!member || !payrollInterval) {
      setIsEligible(false);
      setTimeUntilPayment(0);
      setFormattedTimeUntil("N/A");
      return;
    }

    const updateStatus = async () => {
      const { isMemberPaymentEligible, getTimeUntilNextPayment, formatTimeUntilPayment } = 
        await import("../discovery");
      
      setIsEligible(isMemberPaymentEligible(member, payrollInterval));
      const timeUntil = getTimeUntilNextPayment(member, payrollInterval);
      setTimeUntilPayment(timeUntil);
      setFormattedTimeUntil(formatTimeUntilPayment(timeUntil));
    };

    updateStatus();
    
    // Update every minute
    const interval = setInterval(updateStatus, 60000);
    return () => clearInterval(interval);
  }, [member, payrollInterval]);

  return {
    isEligible,
    timeUntilPayment,
    formattedTimeUntil,
  };
}

