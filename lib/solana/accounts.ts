/**
 * Account fetching utilities for CVCT Payroll program
 * 
 * This module provides functions to fetch and decode on-chain account data
 */

import { Connection, PublicKey } from "@solana/web3.js";
import { BN } from "@coral-xyz/anchor";
import { getConnection, DISCRIMINATORS } from "./program";
import {
  deriveCvctMintPda,
  deriveVaultPda,
  deriveCvctAccountPda,
  deriveOrgPda,
  derivePayrollPda,
  derivePayrollMemberPda,
} from "./pda";
import type {
  CvctMint,
  CvctAccount,
  Vault,
  Organization,
  Payroll,
  PayrollMember,
  AccountInfo,
  Euint128,
} from "./types";

// ============================================
//          Deserialization Helpers
// ============================================

/**
 * Read a PublicKey from a buffer at offset
 */
function readPubkey(data: Buffer, offset: number): PublicKey {
  return new PublicKey(data.subarray(offset, offset + 32));
}

/**
 * Read an Euint128 from a buffer at offset
 */
function readEuint128(data: Buffer, offset: number): Euint128 {
  // Euint128 is stored as a u128 (16 bytes) but we represent it as BN
  const bytes = data.subarray(offset, offset + 16);
  // Convert little-endian bytes to BN
  const hex = Buffer.from(bytes).reverse().toString("hex");
  return { "0": new BN(hex, 16) };
}

/**
 * Read an i64 from a buffer at offset
 */
function readI64(data: Buffer, offset: number): BN {
  const bytes = data.subarray(offset, offset + 8);
  // Safe parsing for browser compatibility (readBigInt64LE may be missing)
  const be = Buffer.from(bytes).reverse();
  return new BN(be);
}

/**
 * Read a u8 from a buffer at offset
 */
function readU8(data: Buffer, offset: number): number {
  return data.readUInt8(offset);
}

/**
 * Read a bool from a buffer at offset
 */
function readBool(data: Buffer, offset: number): boolean {
  return data.readUInt8(offset) === 1;
}

/**
 * Read an Option<Pubkey> from a buffer at offset
 */
function readOptionPubkey(data: Buffer, offset: number): PublicKey | null {
  const tag = data.readUInt8(offset);
  if (tag === 0) {
    return null;
  }
  return readPubkey(data, offset + 1);
}

/**
 * Verify account discriminator matches expected
 */
function verifyDiscriminator(data: Buffer, expected: readonly number[]): boolean {
  for (let i = 0; i < 8; i++) {
    if (data[i] !== expected[i]) {
      return false;
    }
  }
  return true;
}

// ============================================
//        CVCT Account Fetchers
// ============================================

/**
 * Fetch and decode a CVCT Mint account
 */
export async function fetchCvctMint(
  connection: Connection,
  address: PublicKey
): Promise<AccountInfo<CvctMint>> {
  const accountInfo = await connection.getAccountInfo(address);

  if (!accountInfo) {
    return { exists: false, address, data: null };
  }

  const data = Buffer.from(accountInfo.data);

  if (!verifyDiscriminator(data, DISCRIMINATORS.cvctMint)) {
    return { exists: false, address, data: null };
  }

  // Deserialize: authority (32) + backingMint (32) + totalSupply (16) + decimals (1)
  const cvctMint: CvctMint = {
    authority: readPubkey(data, 8),
    backingMint: readPubkey(data, 40),
    totalSupply: readEuint128(data, 72),
    decimals: readU8(data, 88),
  };

  return { exists: true, address, data: cvctMint };
}

/**
 * Fetch CVCT Mint for a given authority
 */
export async function fetchCvctMintByAuthority(
  connection: Connection,
  authority: PublicKey
): Promise<AccountInfo<CvctMint>> {
  const { address } = deriveCvctMintPda(authority);
  return fetchCvctMint(connection, address);
}

/**
 * Fetch and decode a CVCT Account
 */
export async function fetchCvctAccount(
  connection: Connection,
  address: PublicKey
): Promise<AccountInfo<CvctAccount>> {
  const accountInfo = await connection.getAccountInfo(address);

  if (!accountInfo) {
    return { exists: false, address, data: null };
  }

  const data = Buffer.from(accountInfo.data);

  if (!verifyDiscriminator(data, DISCRIMINATORS.cvctAccount)) {
    return { exists: false, address, data: null };
  }

  // Deserialize: owner (32) + cvctMint (32) + balance (16)
  const cvctAccount: CvctAccount = {
    owner: readPubkey(data, 8),
    cvctMint: readPubkey(data, 40),
    balance: readEuint128(data, 72),
  };

  return { exists: true, address, data: cvctAccount };
}

/**
 * Fetch CVCT Account for a given mint and owner
 */
export async function fetchCvctAccountByOwner(
  connection: Connection,
  cvctMint: PublicKey,
  owner: PublicKey
): Promise<AccountInfo<CvctAccount>> {
  const { address } = deriveCvctAccountPda(cvctMint, owner);
  return fetchCvctAccount(connection, address);
}

/**
 * Fetch and decode a Vault account
 */
export async function fetchVault(
  connection: Connection,
  address: PublicKey
): Promise<AccountInfo<Vault>> {
  const accountInfo = await connection.getAccountInfo(address);

  if (!accountInfo) {
    return { exists: false, address, data: null };
  }

  const data = Buffer.from(accountInfo.data);

  if (!verifyDiscriminator(data, DISCRIMINATORS.vault)) {
    return { exists: false, address, data: null };
  }

  // Deserialize: cvctMint (32) + backingMint (32) + backingTokenAccount (32) + totalLocked (16)
  const vault: Vault = {
    cvctMint: readPubkey(data, 8),
    backingMint: readPubkey(data, 40),
    backingTokenAccount: readPubkey(data, 72),
    totalLocked: readEuint128(data, 104),
  };

  return { exists: true, address, data: vault };
}

/**
 * Fetch Vault for a given CVCT Mint
 */
export async function fetchVaultByCvctMint(
  connection: Connection,
  cvctMint: PublicKey
): Promise<AccountInfo<Vault>> {
  const { address } = deriveVaultPda(cvctMint);
  return fetchVault(connection, address);
}

// ============================================
//       Payroll Account Fetchers
// ============================================

/**
 * Fetch and decode an Organization account
 */
export async function fetchOrganization(
  connection: Connection,
  address: PublicKey
): Promise<AccountInfo<Organization>> {
  const accountInfo = await connection.getAccountInfo(address);

  if (!accountInfo) {
    return { exists: false, address, data: null };
  }

  const data = Buffer.from(accountInfo.data);

  if (!verifyDiscriminator(data, DISCRIMINATORS.organization)) {
    return { exists: false, address, data: null };
  }

  // Deserialize: authority (32) + cvctMint (32) + treasury (32) + operator (1 + 32)
  const organization: Organization = {
    authority: readPubkey(data, 8),
    cvctMint: readPubkey(data, 40),
    treasury: readPubkey(data, 72),
    operator: readOptionPubkey(data, 104),
  };

  return { exists: true, address, data: organization };
}

/**
 * Fetch Organization for a given authority
 */
export async function fetchOrganizationByAuthority(
  connection: Connection,
  authority: PublicKey
): Promise<AccountInfo<Organization>> {
  const { address } = deriveOrgPda(authority);
  return fetchOrganization(connection, address);
}

/**
 * Fetch and decode a Payroll account
 */
export async function fetchPayroll(
  connection: Connection,
  address: PublicKey
): Promise<AccountInfo<Payroll>> {
  const accountInfo = await connection.getAccountInfo(address);

  if (!accountInfo) {
    return { exists: false, address, data: null };
  }

  const data = Buffer.from(accountInfo.data);

  if (!verifyDiscriminator(data, DISCRIMINATORS.payroll)) {
    return { exists: false, address, data: null };
  }

  // Deserialize: org (32) + interval (8) + active (1)
  const payroll: Payroll = {
    org: readPubkey(data, 8),
    interval: readI64(data, 40),
    active: readBool(data, 48),
  };

  return { exists: true, address, data: payroll };
}

/**
 * Fetch Payroll for a given org and admin
 */
export async function fetchPayrollByOrgAndAdmin(
  connection: Connection,
  org: PublicKey,
  admin: PublicKey
): Promise<AccountInfo<Payroll>> {
  const { address } = derivePayrollPda(org, admin);
  return fetchPayroll(connection, address);
}

/**
 * Fetch and decode a PayrollMember account
 */
export async function fetchPayrollMember(
  connection: Connection,
  address: PublicKey
): Promise<AccountInfo<PayrollMember>> {
  const accountInfo = await connection.getAccountInfo(address);

  if (!accountInfo) {
    return { exists: false, address, data: null };
  }

  const data = Buffer.from(accountInfo.data);

  if (!verifyDiscriminator(data, DISCRIMINATORS.payrollMember)) {
    return { exists: false, address, data: null };
  }

  // Deserialize: payroll (32) + cvctWallet (32) + rate (16) + lastPaid (8) + active (1)
  const payrollMember: PayrollMember = {
    payroll: readPubkey(data, 8),
    cvctWallet: readPubkey(data, 40),
    rate: readEuint128(data, 72),
    lastPaid: readI64(data, 88),
    active: readBool(data, 96),
  };

  return { exists: true, address, data: payrollMember };
}

/**
 * Fetch PayrollMember for a given payroll and recipient
 */
export async function fetchPayrollMemberByPayrollAndRecipient(
  connection: Connection,
  payroll: PublicKey,
  recipient: PublicKey
): Promise<AccountInfo<PayrollMember>> {
  const { address } = derivePayrollMemberPda(payroll, recipient);
  return fetchPayrollMember(connection, address);
}

// ============================================
//         Batch Fetchers
// ============================================

/**
 * Fetch all user-related accounts at once
 */
export async function fetchUserAccounts(
  connection: Connection,
  cvctMintAuthority: PublicKey,
  user: PublicKey
) {
  const cvctMint = deriveCvctMintPda(cvctMintAuthority);
  const cvctAccount = deriveCvctAccountPda(cvctMint.address, user);

  const [cvctMintData, cvctAccountData] = await Promise.all([
    fetchCvctMint(connection, cvctMint.address),
    fetchCvctAccount(connection, cvctAccount.address),
  ]);

  return {
    cvctMint: cvctMintData,
    cvctAccount: cvctAccountData,
  };
}

/**
 * Fetch all organization-related accounts at once
 */
export async function fetchOrgAccounts(
  connection: Connection,
  authority: PublicKey
) {
  const org = deriveOrgPda(authority);
  const payroll = derivePayrollPda(org.address, authority);

  const [orgData, payrollData] = await Promise.all([
    fetchOrganization(connection, org.address),
    fetchPayroll(connection, payroll.address),
  ]);

  return {
    org: orgData,
    payroll: payrollData,
  };
}

/**
 * Check if accounts exist (optimized for UI state)
 */
export async function checkAccountsExist(
  connection: Connection,
  addresses: PublicKey[]
): Promise<Map<string, boolean>> {
  const accountInfos = await connection.getMultipleAccountsInfo(addresses);

  const result = new Map<string, boolean>();
  addresses.forEach((address, i) => {
    result.set(address.toBase58(), accountInfos[i] !== null);
  });

  return result;
}
