/**
 * PDA (Program Derived Address) derivation utilities for CVCT Payroll program
 */

import { PublicKey } from "@solana/web3.js";
import { PROGRAM_ID, SEEDS } from "@/lib/constants";
import type { PdaInfo } from "./types";

// ============================================
//              CVCT PDAs
// ============================================

/**
 * Derive the CVCT Mint PDA for a given authority
 */
export function deriveCvctMintPda(authority: PublicKey): PdaInfo {
  const [address, bump] = PublicKey.findProgramAddressSync(
    [Buffer.from(SEEDS.CVCT_MINT), authority.toBuffer()],
    PROGRAM_ID
  );
  return { address, bump };
}

/**
 * Derive the Vault PDA for a given CVCT Mint
 */
export function deriveVaultPda(cvctMint: PublicKey): PdaInfo {
  const [address, bump] = PublicKey.findProgramAddressSync(
    [Buffer.from(SEEDS.VAULT), cvctMint.toBuffer()],
    PROGRAM_ID
  );
  return { address, bump };
}

/**
 * Derive a CVCT Account PDA for a given mint and owner
 */
export function deriveCvctAccountPda(
  cvctMint: PublicKey,
  owner: PublicKey
): PdaInfo {
  const [address, bump] = PublicKey.findProgramAddressSync(
    [Buffer.from(SEEDS.CVCT_ACCOUNT), cvctMint.toBuffer(), owner.toBuffer()],
    PROGRAM_ID
  );
  return { address, bump };
}

// ============================================
//            Payroll PDAs
// ============================================

/**
 * Derive the Organization PDA for a given authority
 */
export function deriveOrgPda(authority: PublicKey): PdaInfo {
  const [address, bump] = PublicKey.findProgramAddressSync(
    [Buffer.from(SEEDS.ORG), authority.toBuffer()],
    PROGRAM_ID
  );
  return { address, bump };
}

/**
 * Derive the Payroll PDA for a given org and admin
 */
export function derivePayrollPda(org: PublicKey, admin: PublicKey): PdaInfo {
  const [address, bump] = PublicKey.findProgramAddressSync(
    [Buffer.from(SEEDS.PAYROLL), org.toBuffer(), admin.toBuffer()],
    PROGRAM_ID
  );
  return { address, bump };
}

/**
 * Derive the Payroll Member PDA for a given payroll and recipient
 */
export function derivePayrollMemberPda(
  payroll: PublicKey,
  recipient: PublicKey
): PdaInfo {
  const [address, bump] = PublicKey.findProgramAddressSync(
    [Buffer.from(SEEDS.PAYROLL_MEMBER), payroll.toBuffer(), recipient.toBuffer()],
    PROGRAM_ID
  );
  return { address, bump };
}

// ============================================
//            SPL Token PDAs
// ============================================

/** SPL Token program ID */
export const TOKEN_PROGRAM_ID = new PublicKey(
  "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
);

/** SPL Associated Token program ID */
export const ASSOCIATED_TOKEN_PROGRAM_ID = new PublicKey(
  "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL"
);

import { INCO_LIGHTNING_ID } from "@/lib/constants";

/**
 * Derive the Inco Allowance PDA for a given handle and owner
 * Seeds: [handle_le_bytes, allowed_address]
 */
export function deriveAllowancePda(handle: bigint | Uint8Array, owner: PublicKey): PdaInfo {
  let handleBuffer: Buffer;

  if (handle instanceof Uint8Array) {
    handleBuffer = Buffer.from(handle);
  } else {
    // Convert BigInt handle to 16-byte LE buffer
    handleBuffer = Buffer.alloc(16);
    let h = handle;
    for (let i = 0; i < 16; i++) {
        handleBuffer[i] = Number(h & BigInt(0xff));
        h = h >> BigInt(8);
    }
  }

  const [address, bump] = PublicKey.findProgramAddressSync(
    [handleBuffer, owner.toBuffer()],
    INCO_LIGHTNING_ID
  );
  return { address, bump };
}

/**
 * Derive the Associated Token Account address
 */
export function deriveAta(owner: PublicKey, mint: PublicKey): PublicKey {
  const [address] = PublicKey.findProgramAddressSync(
    [owner.toBuffer(), TOKEN_PROGRAM_ID.toBuffer(), mint.toBuffer()],
    ASSOCIATED_TOKEN_PROGRAM_ID
  );
  return address;
}

// ============================================
//          Batch PDA Derivations
// ============================================

/**
 * Derive all CVCT-related PDAs for a user
 */
export function deriveUserCvctPdas(authority: PublicKey, owner: PublicKey) {
  const cvctMint = deriveCvctMintPda(authority);
  const vault = deriveVaultPda(cvctMint.address);
  const cvctAccount = deriveCvctAccountPda(cvctMint.address, owner);

  return {
    cvctMint,
    vault,
    cvctAccount,
  };
}

/**
 * Derive all organization-related PDAs for an admin
 */
export function deriveOrgPdas(admin: PublicKey) {
  const org = deriveOrgPda(admin);
  const payroll = derivePayrollPda(org.address, admin);

  return {
    org,
    payroll,
  };
}

/**
 * Derive all PDAs needed for a payroll member
 */
export function derivePayrollMemberPdas(
  authority: PublicKey,
  admin: PublicKey,
  recipient: PublicKey
) {
  const org = deriveOrgPda(admin);
  const payroll = derivePayrollPda(org.address, admin);
  const cvctMint = deriveCvctMintPda(authority);
  const payrollMember = derivePayrollMemberPda(payroll.address, recipient);
  const recipientCvctAccount = deriveCvctAccountPda(cvctMint.address, recipient);

  return {
    org,
    payroll,
    cvctMint,
    payrollMember,
    recipientCvctAccount,
  };
}
