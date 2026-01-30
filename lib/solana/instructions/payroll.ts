/**
 * Payroll Instructions
 * 
 * This module provides instruction builder functions for Payroll operations:
 * - Initialize Organization
 * - Set Operator
 * - Create Payroll
 * - Add Payroll Member
 * - Update Payroll Member
 * - Run Payroll for Member
 * - Pause/Resume/Close Payroll
 */

import { PublicKey, Transaction, TransactionInstruction } from "@solana/web3.js";
import {
  buildInstruction,
  INSTRUCTION_DISCRIMINATORS,
  getProgramIds,
  serializeI64,
  serializeBool,
  serializeBytes,
  serializeOptionPubkey,
} from "../program";
import {
  deriveOrgPda,
  derivePayrollPda,
  derivePayrollMemberPda,
  deriveCvctAccountPda,
} from "../pda";

const ids = getProgramIds();

// ============================================
//         Initialize Organization
// ============================================

export interface InitOrgAccounts {
  authority: PublicKey;
  cvctMint: PublicKey;
  treasury: PublicKey; // Admin's CVCT Account
}

/**
 * Build instruction to initialize an organization
 */
export function createInitOrgInstruction(
  accounts: InitOrgAccounts
): TransactionInstruction {
  const { authority, cvctMint, treasury } = accounts;

  // Derive Org PDA
  const org = deriveOrgPda(authority);

  const keys = [
    { pubkey: org.address, isSigner: false, isWritable: true },
    { pubkey: cvctMint, isSigner: false, isWritable: false },
    { pubkey: treasury, isSigner: false, isWritable: false },
    { pubkey: authority, isSigner: true, isWritable: true },
    { pubkey: ids.system, isSigner: false, isWritable: false },
  ];

  return buildInstruction(
    INSTRUCTION_DISCRIMINATORS.initOrg,
    Buffer.alloc(0), // No args
    keys
  );
}

/**
 * Build a transaction to initialize an organization
 */
export function buildInitOrgTx(accounts: InitOrgAccounts): Transaction {
  const tx = new Transaction();
  tx.add(createInitOrgInstruction(accounts));
  return tx;
}

// ============================================
//            Set Operator
// ============================================

export interface SetOperatorAccounts {
  authority: PublicKey;
  org: PublicKey;
}

export interface SetOperatorArgs {
  operator: PublicKey | null;
}

/**
 * Build instruction to set or clear the payroll operator
 */
export function createSetOperatorInstruction(
  accounts: SetOperatorAccounts,
  args: SetOperatorArgs
): TransactionInstruction {
  const { authority, org } = accounts;

  const keys = [
    { pubkey: org, isSigner: false, isWritable: true },
    { pubkey: authority, isSigner: true, isWritable: false },
  ];

  const data = serializeOptionPubkey(args.operator);

  return buildInstruction(
    INSTRUCTION_DISCRIMINATORS.setOperator,
    data,
    keys
  );
}

/**
 * Build a transaction to set operator
 */
export function buildSetOperatorTx(
  accounts: SetOperatorAccounts,
  args: SetOperatorArgs
): Transaction {
  const tx = new Transaction();
  tx.add(createSetOperatorInstruction(accounts, args));
  return tx;
}

// ============================================
//           Create Payroll
// ============================================

export interface CreatePayrollAccounts {
  admin: PublicKey;
  org: PublicKey;
}

export interface CreatePayrollArgs {
  /** Payment interval in seconds */
  interval: number;
}

/**
 * Build instruction to create a new payroll schedule
 */
export function createCreatePayrollInstruction(
  accounts: CreatePayrollAccounts,
  args: CreatePayrollArgs
): TransactionInstruction {
  const { admin, org } = accounts;

  // Derive Payroll PDA
  const payroll = derivePayrollPda(org, admin);

  const keys = [
    { pubkey: org, isSigner: false, isWritable: false },
    { pubkey: payroll.address, isSigner: false, isWritable: true },
    { pubkey: admin, isSigner: true, isWritable: true },
    { pubkey: ids.system, isSigner: false, isWritable: false },
  ];

  const data = serializeI64(args.interval);

  return buildInstruction(
    INSTRUCTION_DISCRIMINATORS.createPayroll,
    data,
    keys
  );
}

/**
 * Build a transaction to create a payroll
 */
export function buildCreatePayrollTx(
  accounts: CreatePayrollAccounts,
  args: CreatePayrollArgs
): Transaction {
  const tx = new Transaction();
  tx.add(createCreatePayrollInstruction(accounts, args));
  return tx;
}

// ============================================
//         Add Payroll Member
// ============================================

export interface AddPayrollMemberAccounts {
  admin: PublicKey;
  org: PublicKey;
  payroll: PublicKey;
  recipient: PublicKey;
  recipientCvctAccount: PublicKey;
}

export interface AddPayrollMemberArgs {
  /** Encrypted rate ciphertext (encrypted client-side) */
  rateCiphertext: Uint8Array;
}

/**
 * Build instruction to add a member to payroll
 * 
 * The rate must be encrypted client-side using @inco/solana-sdk
 */
export function createAddPayrollMemberInstruction(
  accounts: AddPayrollMemberAccounts,
  args: AddPayrollMemberArgs
): TransactionInstruction {
  const { admin, org, payroll, recipient, recipientCvctAccount } = accounts;

  // Derive PayrollMember PDA
  const payrollMember = derivePayrollMemberPda(payroll, recipient);

  const keys = [
    { pubkey: org, isSigner: false, isWritable: false },
    { pubkey: payroll, isSigner: false, isWritable: false },
    { pubkey: payrollMember.address, isSigner: false, isWritable: true },
    { pubkey: recipient, isSigner: false, isWritable: false },
    { pubkey: recipientCvctAccount, isSigner: false, isWritable: false },
    { pubkey: admin, isSigner: true, isWritable: true },
    { pubkey: ids.system, isSigner: false, isWritable: false },
    { pubkey: ids.incoLightning, isSigner: false, isWritable: false },
  ];

  const data = serializeBytes(args.rateCiphertext);

  return buildInstruction(
    INSTRUCTION_DISCRIMINATORS.addPayrollMember,
    data,
    keys
  );
}

/**
 * Build a transaction to add a payroll member
 */
export function buildAddPayrollMemberTx(
  accounts: AddPayrollMemberAccounts,
  args: AddPayrollMemberArgs
): Transaction {
  const tx = new Transaction();
  tx.add(createAddPayrollMemberInstruction(accounts, args));
  return tx;
}

// ============================================
//       Update Payroll Member
// ============================================

export interface UpdatePayrollMemberAccounts {
  admin: PublicKey;
  org: PublicKey;
  payroll: PublicKey;
  payrollMemberState: PublicKey;
}

export interface UpdatePayrollMemberArgs {
  /** New encrypted rate ciphertext */
  newRateCiphertext: Uint8Array;
  /** Whether the member is active */
  active: boolean;
}

/**
 * Build instruction to update a payroll member
 */
export function createUpdatePayrollMemberInstruction(
  accounts: UpdatePayrollMemberAccounts,
  args: UpdatePayrollMemberArgs
): TransactionInstruction {
  const { admin, org, payroll, payrollMemberState } = accounts;

  const keys = [
    { pubkey: org, isSigner: false, isWritable: false },
    { pubkey: payroll, isSigner: false, isWritable: false },
    { pubkey: payrollMemberState, isSigner: false, isWritable: true },
    { pubkey: admin, isSigner: true, isWritable: true },
    { pubkey: ids.system, isSigner: false, isWritable: false },
    { pubkey: ids.incoLightning, isSigner: false, isWritable: false },
  ];

  const data = Buffer.concat([
    serializeBytes(args.newRateCiphertext),
    serializeBool(args.active),
  ]);

  return buildInstruction(
    INSTRUCTION_DISCRIMINATORS.updatePayrollMember,
    data,
    keys
  );
}

/**
 * Build a transaction to update a payroll member
 */
export function buildUpdatePayrollMemberTx(
  accounts: UpdatePayrollMemberAccounts,
  args: UpdatePayrollMemberArgs
): Transaction {
  const tx = new Transaction();
  tx.add(createUpdatePayrollMemberInstruction(accounts, args));
  return tx;
}

// ============================================
//       Run Payroll for Member
// ============================================

export interface RunPayrollForMemberAccounts {
  payer: PublicKey;
  org: PublicKey;
  payroll: PublicKey;
  payrollMemberState: PublicKey;
  orgTreasury: PublicKey;
  memberCvctAccount: PublicKey;
  /** Optional: allowance accounts for treasury and member */
  remainingAccounts?: PublicKey[];
}

/**
 * Build instruction to run payroll for a specific member
 * 
 * Only the org authority or designated operator can call this
 */
export function createRunPayrollForMemberInstruction(
  accounts: RunPayrollForMemberAccounts
): TransactionInstruction {
  const {
    payer,
    org,
    payroll,
    payrollMemberState,
    orgTreasury,
    memberCvctAccount,
    remainingAccounts = [],
  } = accounts;

  const keys = [
    { pubkey: org, isSigner: false, isWritable: false },
    { pubkey: payroll, isSigner: false, isWritable: false },
    { pubkey: payrollMemberState, isSigner: false, isWritable: true },
    { pubkey: orgTreasury, isSigner: false, isWritable: true },
    { pubkey: memberCvctAccount, isSigner: false, isWritable: true },
    { pubkey: payer, isSigner: true, isWritable: true },
    { pubkey: ids.system, isSigner: false, isWritable: false },
    { pubkey: ids.incoLightning, isSigner: false, isWritable: false },
    // Add remaining accounts for allowances
    ...remainingAccounts.map((pubkey, i) => ({
      pubkey,
      isSigner: false,
      isWritable: i % 2 === 0,
    })),
  ];

  return buildInstruction(
    INSTRUCTION_DISCRIMINATORS.runPayrollForMember,
    Buffer.alloc(0), // No args
    keys
  );
}

/**
 * Build a transaction to run payroll for a member
 */
export function buildRunPayrollForMemberTx(
  accounts: RunPayrollForMemberAccounts
): Transaction {
  const tx = new Transaction();
  tx.add(createRunPayrollForMemberInstruction(accounts));
  return tx;
}

// ============================================
//           Pause Payroll
// ============================================

export interface PausePayrollAccounts {
  admin: PublicKey;
  org: PublicKey;
  payroll: PublicKey;
}

/**
 * Build instruction to pause a payroll
 */
export function createPausePayrollInstruction(
  accounts: PausePayrollAccounts
): TransactionInstruction {
  const { admin, org, payroll } = accounts;

  const keys = [
    { pubkey: org, isSigner: false, isWritable: false },
    { pubkey: payroll, isSigner: false, isWritable: true },
    { pubkey: admin, isSigner: true, isWritable: false },
  ];

  return buildInstruction(
    INSTRUCTION_DISCRIMINATORS.pausePayroll,
    Buffer.alloc(0),
    keys
  );
}

/**
 * Build a transaction to pause a payroll
 */
export function buildPausePayrollTx(accounts: PausePayrollAccounts): Transaction {
  const tx = new Transaction();
  tx.add(createPausePayrollInstruction(accounts));
  return tx;
}

// ============================================
//          Resume Payroll
// ============================================

export interface ResumePayrollAccounts {
  admin: PublicKey;
  org: PublicKey;
  payroll: PublicKey;
}

/**
 * Build instruction to resume a payroll
 */
export function createResumePayrollInstruction(
  accounts: ResumePayrollAccounts
): TransactionInstruction {
  const { admin, org, payroll } = accounts;

  const keys = [
    { pubkey: org, isSigner: false, isWritable: false },
    { pubkey: payroll, isSigner: false, isWritable: true },
    { pubkey: admin, isSigner: true, isWritable: false },
  ];

  return buildInstruction(
    INSTRUCTION_DISCRIMINATORS.resumePayroll,
    Buffer.alloc(0),
    keys
  );
}

/**
 * Build a transaction to resume a payroll
 */
export function buildResumePayrollTx(accounts: ResumePayrollAccounts): Transaction {
  const tx = new Transaction();
  tx.add(createResumePayrollInstruction(accounts));
  return tx;
}

// ============================================
//           Close Payroll
// ============================================

export interface ClosePayrollAccounts {
  admin: PublicKey;
  org: PublicKey;
  payroll: PublicKey;
}

/**
 * Build instruction to close a payroll
 * 
 * NOTE: Payroll must be paused first
 */
export function createClosePayrollInstruction(
  accounts: ClosePayrollAccounts
): TransactionInstruction {
  const { admin, org, payroll } = accounts;

  const keys = [
    { pubkey: org, isSigner: false, isWritable: false },
    { pubkey: payroll, isSigner: false, isWritable: true },
    { pubkey: admin, isSigner: true, isWritable: true },
  ];

  return buildInstruction(
    INSTRUCTION_DISCRIMINATORS.closePayroll,
    Buffer.alloc(0),
    keys
  );
}

/**
 * Build a transaction to close a payroll
 */
export function buildClosePayrollTx(accounts: ClosePayrollAccounts): Transaction {
  const tx = new Transaction();
  tx.add(createClosePayrollInstruction(accounts));
  return tx;
}

// ============================================
//          Helper Functions
// ============================================

/**
 * Get PDAs for an organization setup
 */
export function getOrgPdas(authority: PublicKey) {
  const org = deriveOrgPda(authority);
  const payroll = derivePayrollPda(org.address, authority);

  return {
    org: org.address,
    payroll: payroll.address,
  };
}

/**
 * Get PDA for a payroll member
 */
export function getPayrollMemberPda(payroll: PublicKey, recipient: PublicKey) {
  const member = derivePayrollMemberPda(payroll, recipient);
  return member.address;
}

/**
 * Derive all PDAs needed for running payroll
 */
export function getRunPayrollPdas(
  authority: PublicKey,
  cvctMint: PublicKey,
  recipient: PublicKey
) {
  const org = deriveOrgPda(authority);
  const payroll = derivePayrollPda(org.address, authority);
  const payrollMember = derivePayrollMemberPda(payroll.address, recipient);
  const treasuryAccount = deriveCvctAccountPda(cvctMint, authority);
  const memberCvctAccount = deriveCvctAccountPda(cvctMint, recipient);

  return {
    org: org.address,
    payroll: payroll.address,
    payrollMember: payrollMember.address,
    treasuryAccount: treasuryAccount.address,
    memberCvctAccount: memberCvctAccount.address,
  };
}
