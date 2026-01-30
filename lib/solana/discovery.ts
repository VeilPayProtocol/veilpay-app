/**
 * Member Discovery Module
 * 
 * Provides utilities to discover and list all payroll members
 * using getProgramAccounts with proper filters.
 */

import { Connection, PublicKey, GetProgramAccountsFilter } from "@solana/web3.js";
import { BN } from "@coral-xyz/anchor";
import { PROGRAM_ID } from "@/lib/constants";
import { DISCRIMINATORS } from "./program";
import type {
  PayrollMember,
  Payroll,
  Organization,
  CvctAccount,
  Euint128,
} from "./types";

// ============================================
//            Account Deserialization
// ============================================

/**
 * Read a PublicKey from buffer at offset
 */
function readPubkey(data: Buffer, offset: number): PublicKey {
  return new PublicKey(data.subarray(offset, offset + 32));
}

/**
 * Read an Euint128 from buffer at offset
 */
function readEuint128(data: Buffer, offset: number): Euint128 {
  const bytes = data.subarray(offset, offset + 16);
  const hex = Buffer.from(bytes).reverse().toString("hex");
  return { "0": new BN(hex, 16) };
}

/**
 * Read an i64 from buffer at offset
 */
function readI64(data: Buffer, offset: number): BN {
  const low = data.readBigInt64LE(offset);
  return new BN(low.toString());
}

/**
 * Read a bool from buffer at offset
 */
function readBool(data: Buffer, offset: number): boolean {
  return data.readUInt8(offset) === 1;
}

// ============================================
//            Member Discovery Types
// ============================================

/**
 * Extended PayrollMember with address and metadata
 */
export interface PayrollMemberInfo extends PayrollMember {
  /** The on-chain address of this member account */
  address: PublicKey;
  /** The recipient's wallet address (derived from cvctWallet owner) */
  recipient?: PublicKey;
  /** Short address for display */
  shortAddress: string;
}

/**
 * Extended Payroll with member list
 */
export interface PayrollWithMembers {
  payroll: Payroll;
  payrollAddress: PublicKey;
  members: PayrollMemberInfo[];
  totalMembers: number;
  activeMembers: number;
}

/**
 * Discovery result summary
 */
export interface DiscoveryResult {
  /** Total accounts discovered */
  total: number;
  /** Time taken in ms */
  duration: number;
  /** Any errors encountered */
  errors: string[];
}

// ============================================
//         Member Discovery Functions
// ============================================

/**
 * Discover all payroll members for a specific payroll
 * 
 * @param connection - Solana connection
 * @param payrollAddress - The payroll PDA address
 * @returns Array of PayrollMemberInfo
 */
export async function discoverPayrollMembers(
  connection: Connection,
  payrollAddress: PublicKey
): Promise<PayrollMemberInfo[]> {
  // Create filter for payroll member accounts
  const filters: GetProgramAccountsFilter[] = [
    // Filter by discriminator (first 8 bytes)
    {
      memcmp: {
        offset: 0,
        bytes: Buffer.from(DISCRIMINATORS.payrollMember).toString("base64"),
      },
    },
    // Filter by payroll address (bytes 8-40)
    {
      memcmp: {
        offset: 8,
        bytes: payrollAddress.toBase58(),
      },
    },
  ];

  const accounts = await connection.getProgramAccounts(PROGRAM_ID, {
    filters,
    commitment: "confirmed",
  });

  return accounts.map(({ pubkey, account }) => {
    const data = Buffer.from(account.data);
    
    // Deserialize: payroll (32) + cvctWallet (32) + rate (16) + lastPaid (8) + active (1)
    const member: PayrollMemberInfo = {
      address: pubkey,
      payroll: readPubkey(data, 8),
      cvctWallet: readPubkey(data, 40),
      rate: readEuint128(data, 72),
      lastPaid: readI64(data, 88),
      active: readBool(data, 96),
      shortAddress: pubkey.toBase58().slice(0, 8) + "...",
    };

    return member;
  });
}

/**
 * Discover all payroll members for an organization
 * 
 * First discovers all payrolls for the org, then discovers members for each.
 * 
 * @param connection - Solana connection
 * @param orgAddress - The organization PDA address
 * @returns Array of PayrollWithMembers
 */
export async function discoverOrgPayrollsWithMembers(
  connection: Connection,
  orgAddress: PublicKey
): Promise<PayrollWithMembers[]> {
  // First, discover all payrolls for this org
  const payrollFilters: GetProgramAccountsFilter[] = [
    {
      memcmp: {
        offset: 0,
        bytes: Buffer.from(DISCRIMINATORS.payroll).toString("base64"),
      },
    },
    {
      memcmp: {
        offset: 8,
        bytes: orgAddress.toBase58(),
      },
    },
  ];

  const payrollAccounts = await connection.getProgramAccounts(PROGRAM_ID, {
    filters: payrollFilters,
    commitment: "confirmed",
  });

  // For each payroll, discover its members
  const results: PayrollWithMembers[] = [];

  for (const { pubkey: payrollAddress, account } of payrollAccounts) {
    const data = Buffer.from(account.data);
    
    // Deserialize payroll: org (32) + interval (8) + active (1)
    const payroll: Payroll = {
      org: readPubkey(data, 8),
      interval: readI64(data, 40),
      active: readBool(data, 48),
    };

    const members = await discoverPayrollMembers(connection, payrollAddress);

    results.push({
      payroll,
      payrollAddress,
      members,
      totalMembers: members.length,
      activeMembers: members.filter((m) => m.active).length,
    });
  }

  return results;
}

/**
 * Discover all CVCT accounts owned by a specific user
 * 
 * @param connection - Solana connection
 * @param owner - The owner's public key
 * @returns Array of CVCT accounts with addresses
 */
export async function discoverUserCvctAccounts(
  connection: Connection,
  owner: PublicKey
): Promise<Array<{ address: PublicKey; account: CvctAccount }>> {
  const filters: GetProgramAccountsFilter[] = [
    {
      memcmp: {
        offset: 0,
        bytes: Buffer.from(DISCRIMINATORS.cvctAccount).toString("base64"),
      },
    },
    {
      memcmp: {
        offset: 8,
        bytes: owner.toBase58(),
      },
    },
  ];

  const accounts = await connection.getProgramAccounts(PROGRAM_ID, {
    filters,
    commitment: "confirmed",
  });

  return accounts.map(({ pubkey, account }) => {
    const data = Buffer.from(account.data);
    
    // Deserialize: owner (32) + cvctMint (32) + balance (16)
    const cvctAccount: CvctAccount = {
      owner: readPubkey(data, 8),
      cvctMint: readPubkey(data, 40),
      balance: readEuint128(data, 72),
    };

    return { address: pubkey, account: cvctAccount };
  });
}

/**
 * Discover all organizations where user is authority or operator
 * 
 * @param connection - Solana connection
 * @param user - The user's public key
 * @returns Array of organizations
 */
export async function discoverUserOrganizations(
  connection: Connection,
  user: PublicKey
): Promise<Array<{ address: PublicKey; org: Organization; role: "authority" | "operator" }>> {
  // First, find orgs where user is authority
  const authorityFilters: GetProgramAccountsFilter[] = [
    {
      memcmp: {
        offset: 0,
        bytes: Buffer.from(DISCRIMINATORS.organization).toString("base64"),
      },
    },
    {
      memcmp: {
        offset: 8,
        bytes: user.toBase58(),
      },
    },
  ];

  const authorityAccounts = await connection.getProgramAccounts(PROGRAM_ID, {
    filters: authorityFilters,
    commitment: "confirmed",
  });

  const results: Array<{ address: PublicKey; org: Organization; role: "authority" | "operator" }> = [];

  for (const { pubkey, account } of authorityAccounts) {
    const data = Buffer.from(account.data);
    
    // Deserialize: authority (32) + cvctMint (32) + treasury (32) + operator (1 + 32)
    const org: Organization = {
      authority: readPubkey(data, 8),
      cvctMint: readPubkey(data, 40),
      treasury: readPubkey(data, 72),
      operator: readOptionPubkey(data, 104),
    };

    results.push({ address: pubkey, org, role: "authority" });
  }

  // TODO: Finding orgs where user is operator requires scanning all orgs
  // This is expensive, so we skip it for now. Could be optimized with indexer.

  return results;
}

/**
 * Read an Option<Pubkey> from buffer
 */
function readOptionPubkey(data: Buffer, offset: number): PublicKey | null {
  const tag = data.readUInt8(offset);
  if (tag === 0) {
    return null;
  }
  return readPubkey(data, offset + 1);
}

// ============================================
//         Member Stats & Utilities
// ============================================

/**
 * Calculate payroll statistics from member list
 */
export function calculatePayrollStats(members: PayrollMemberInfo[]) {
  return {
    totalMembers: members.length,
    activeMembers: members.filter((m) => m.active).length,
    inactiveMembers: members.filter((m) => !m.active).length,
    // Note: Actual rate sums would require decryption
    hasEncryptedRates: true,
  };
}

/**
 * Format last paid timestamp for display
 */
export function formatLastPaid(lastPaid: BN): string {
  const timestamp = lastPaid.toNumber();
  if (timestamp === 0) {
    return "Never";
  }
  return new Date(timestamp * 1000).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Check if a member is eligible for payment
 * 
 * @param member - The payroll member
 * @param interval - Payment interval in seconds
 * @returns Whether the member can be paid now
 */
export function isMemberPaymentEligible(
  member: PayrollMember,
  interval: BN
): boolean {
  if (!member.active) return false;
  
  const now = Math.floor(Date.now() / 1000);
  const lastPaid = member.lastPaid.toNumber();
  const intervalSeconds = interval.toNumber();
  
  return now >= lastPaid + intervalSeconds;
}

/**
 * Get time until next payment for a member
 * 
 * @param member - The payroll member
 * @param interval - Payment interval in seconds
 * @returns Seconds until next payment, or 0 if eligible now
 */
export function getTimeUntilNextPayment(
  member: PayrollMember,
  interval: BN
): number {
  const now = Math.floor(Date.now() / 1000);
  const lastPaid = member.lastPaid.toNumber();
  const intervalSeconds = interval.toNumber();
  const nextPayment = lastPaid + intervalSeconds;
  
  return Math.max(0, nextPayment - now);
}

/**
 * Format time until payment for display
 */
export function formatTimeUntilPayment(seconds: number): string {
  if (seconds === 0) return "Ready";
  
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  
  if (days > 0) {
    return `${days}d ${hours}h`;
  }
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}
