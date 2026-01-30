/**
 * TypeScript types for the CVCT Payroll program
 */

import { PublicKey } from "@solana/web3.js";
import { BN } from "@coral-xyz/anchor";

// ============================================
//                CVCT Types
// ============================================

/**
 * Encrypted unsigned 128-bit integer (handle from Inco Lightning)
 */
export interface Euint128 {
  /** The encrypted handle as a BN (u128 stored on-chain) */
  "0": BN;
}

/**
 * CVCT Mint account data
 */
export interface CvctMint {
  authority: PublicKey;
  backingMint: PublicKey;
  totalSupply: Euint128;
  decimals: number;
}

/**
 * CVCT Account data (user's encrypted token account)
 */
export interface CvctAccount {
  owner: PublicKey;
  cvctMint: PublicKey;
  balance: Euint128;
}

/**
 * Vault account data (holds backing SPL tokens)
 */
export interface Vault {
  cvctMint: PublicKey;
  backingMint: PublicKey;
  backingTokenAccount: PublicKey;
  totalLocked: Euint128;
}

// ============================================
//              Payroll Types
// ============================================

/**
 * Organization account data
 */
export interface Organization {
  authority: PublicKey;
  cvctMint: PublicKey;
  treasury: PublicKey;
  operator: PublicKey | null;
}

/**
 * Payroll schedule account data
 */
export interface Payroll {
  org: PublicKey;
  interval: BN;
  active: boolean;
}

/**
 * Payroll member account data
 */
export interface PayrollMember {
  payroll: PublicKey;
  cvctWallet: PublicKey;
  rate: Euint128;
  lastPaid: BN;
  active: boolean;
}

// ============================================
//           Derived Account Info
// ============================================

/**
 * Info about a derived PDA account
 */
export interface PdaInfo {
  address: PublicKey;
  bump: number;
}

/**
 * Account info with data and existence check
 */
export interface AccountInfo<T> {
  exists: boolean;
  address: PublicKey;
  data: T | null;
}

// ============================================
//           Transaction Results
// ============================================

/**
 * Result of a program transaction
 */
export interface TransactionResult {
  success: boolean;
  signature: string | null;
  error: string | null;
}

// ============================================
//              Input Types
// ============================================

/**
 * Input for creating a payroll
 */
export interface CreatePayrollInput {
  /** Payment interval in seconds */
  intervalSeconds: number;
}

/**
 * Input for adding a payroll member
 */
export interface AddPayrollMemberInput {
  /** Recipient wallet address */
  recipientAddress: string;
  /** Payment rate per interval (will be encrypted) */
  ratePerInterval: number;
}

/**
 * Input for updating a payroll member
 */
export interface UpdatePayrollMemberInput {
  /** New rate per interval (will be encrypted) */
  newRatePerInterval: number;
  /** Whether the member is active */
  active: boolean;
}

/**
 * Input for depositing and minting CVCT
 */
export interface DepositInput {
  /** Amount of backing tokens to deposit */
  amount: number;
}

/**
 * Input for burning and withdrawing CVCT
 */
export interface WithdrawInput {
  /** Amount of CVCT to burn */
  amount: number;
}

/**
 * Input for transferring CVCT
 */
export interface TransferInput {
  /** Recipient address */
  recipient: string;
  /** Amount to transfer (will be encrypted) */
  amount: number;
}

// ============================================
//             Interval Presets
// ============================================

/**
 * Common payroll interval presets in seconds
 */
export const PAYROLL_INTERVALS = {
  DAILY: 86400,
  WEEKLY: 604800,
  BIWEEKLY: 1209600,
  MONTHLY: 2592000,
} as const;

export type PayrollIntervalKey = keyof typeof PAYROLL_INTERVALS;

/**
 * Get human-readable label for an interval
 */
export function getIntervalLabel(seconds: number): string {
  switch (seconds) {
    case PAYROLL_INTERVALS.DAILY:
      return "Daily (24 hours)";
    case PAYROLL_INTERVALS.WEEKLY:
      return "Weekly (7 days)";
    case PAYROLL_INTERVALS.BIWEEKLY:
      return "Bi-weekly (14 days)";
    case PAYROLL_INTERVALS.MONTHLY:
      return "Monthly (30 days)";
    default:
      return `Custom (${seconds} seconds)`;
  }
}
