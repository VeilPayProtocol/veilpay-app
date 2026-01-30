/**
 * CVCT Token Instructions
 * 
 * This module provides instruction builder functions for CVCT operations:
 * - Initialize CVCT Mint
 * - Initialize CVCT Account
 * - Deposit and Mint
 * - Burn and Withdraw
 * - Transfer CVCT
 */

import { PublicKey, Transaction, TransactionInstruction } from "@solana/web3.js";
import {
  buildInstruction,
  INSTRUCTION_DISCRIMINATORS,
  getProgramIds,
  serializeU64,
  serializeBytes,
} from "../program";
import {
  deriveCvctMintPda,
  deriveVaultPda,
  deriveCvctAccountPda,
  deriveAta,
} from "../pda";

const ids = getProgramIds();

// ============================================
//          Initialize CVCT Mint
// ============================================

export interface InitializeCvctMintAccounts {
  authority: PublicKey;
  backingMint: PublicKey;
}

/**
 * Build instruction to initialize a new CVCT Mint
 * 
 * This creates:
 * - CVCT Mint PDA
 * - Vault PDA
 * - Vault token account (ATA)
 */
export function createInitializeCvctMintInstruction(
  accounts: InitializeCvctMintAccounts
): TransactionInstruction {
  const { authority, backingMint } = accounts;

  // Derive PDAs
  const cvctMint = deriveCvctMintPda(authority);
  const vault = deriveVaultPda(cvctMint.address);
  const vaultTokenAccount = deriveAta(vault.address, backingMint);

  const keys = [
    { pubkey: cvctMint.address, isSigner: false, isWritable: true },
    { pubkey: vault.address, isSigner: false, isWritable: true },
    { pubkey: backingMint, isSigner: false, isWritable: false },
    { pubkey: vaultTokenAccount, isSigner: false, isWritable: true },
    { pubkey: authority, isSigner: true, isWritable: true },
    { pubkey: ids.system, isSigner: false, isWritable: false },
    { pubkey: ids.token, isSigner: false, isWritable: false },
    { pubkey: ids.associatedToken, isSigner: false, isWritable: false },
    { pubkey: ids.incoLightning, isSigner: false, isWritable: false },
  ];

  return buildInstruction(
    INSTRUCTION_DISCRIMINATORS.initializeCvctMint,
    Buffer.alloc(0), // No args
    keys
  );
}

/**
 * Build a transaction to initialize a CVCT Mint
 */
export function buildInitializeCvctMintTx(
  accounts: InitializeCvctMintAccounts
): Transaction {
  const tx = new Transaction();
  tx.add(createInitializeCvctMintInstruction(accounts));
  return tx;
}

// ============================================
//        Initialize CVCT Account
// ============================================

export interface InitializeCvctAccountAccounts {
  owner: PublicKey;
  cvctMint: PublicKey;
  /** Optional: allowance accounts for granting balance access */
  remainingAccounts?: PublicKey[];
}

/**
 * Build instruction to initialize a CVCT Account for a user
 */
export function createInitializeCvctAccountInstruction(
  accounts: InitializeCvctAccountAccounts
): TransactionInstruction {
  const { owner, cvctMint, remainingAccounts = [] } = accounts;

  // Derive CVCTAccount PDA
  const cvctAccount = deriveCvctAccountPda(cvctMint, owner);

  const keys = [
    { pubkey: cvctAccount.address, isSigner: false, isWritable: true },
    { pubkey: cvctMint, isSigner: false, isWritable: false },
    { pubkey: owner, isSigner: true, isWritable: true },
    { pubkey: ids.system, isSigner: false, isWritable: false },
    { pubkey: ids.incoLightning, isSigner: false, isWritable: false },
    // Add remaining accounts for allowance
    ...remainingAccounts.map((pubkey, i) => ({
      pubkey,
      isSigner: false,
      isWritable: i % 2 === 0, // Alternating: allowance (mut), address (readonly)
    })),
  ];

  return buildInstruction(
    INSTRUCTION_DISCRIMINATORS.initializeCvctAccount,
    Buffer.alloc(0), // No args
    keys
  );
}

/**
 * Build a transaction to initialize a CVCT Account
 */
export function buildInitializeCvctAccountTx(
  accounts: InitializeCvctAccountAccounts
): Transaction {
  const tx = new Transaction();
  tx.add(createInitializeCvctAccountInstruction(accounts));
  return tx;
}

// ============================================
//           Deposit and Mint
// ============================================

export interface DepositAndMintAccounts {
  user: PublicKey;
  cvctMint: PublicKey;
  backingMint: PublicKey;
  userTokenAccount: PublicKey;
  /** Optional: allowance accounts for granting balance access */
  remainingAccounts?: PublicKey[];
}

export interface DepositAndMintArgs {
  amount: number | bigint;
}

/**
 * Build instruction to deposit backing tokens and mint CVCT
 */
export function createDepositAndMintInstruction(
  accounts: DepositAndMintAccounts,
  args: DepositAndMintArgs
): TransactionInstruction {
  const { user, cvctMint, backingMint, userTokenAccount, remainingAccounts = [] } = accounts;

  // Derive PDAs
  const vault = deriveVaultPda(cvctMint);
  const cvctAccount = deriveCvctAccountPda(cvctMint, user);
  const vaultTokenAccount = deriveAta(vault.address, backingMint);

  const keys = [
    { pubkey: cvctMint, isSigner: false, isWritable: true },
    { pubkey: vault.address, isSigner: false, isWritable: true },
    { pubkey: cvctAccount.address, isSigner: false, isWritable: true },
    { pubkey: user, isSigner: true, isWritable: true },
    { pubkey: userTokenAccount, isSigner: false, isWritable: true },
    { pubkey: vaultTokenAccount, isSigner: false, isWritable: true },
    { pubkey: ids.token, isSigner: false, isWritable: false },
    { pubkey: ids.system, isSigner: false, isWritable: false },
    { pubkey: ids.incoLightning, isSigner: false, isWritable: false },
    // Add remaining accounts for allowance
    ...remainingAccounts.map((pubkey, i) => ({
      pubkey,
      isSigner: false,
      isWritable: i % 2 === 0, // Alternating: allowance (mut), address (readonly)
    })),
  ];

  const data = serializeU64(args.amount);

  return buildInstruction(
    INSTRUCTION_DISCRIMINATORS.depositAndMint,
    data,
    keys
  );
}

/**
 * Build a transaction to deposit and mint CVCT
 */
export function buildDepositAndMintTx(
  accounts: DepositAndMintAccounts,
  args: DepositAndMintArgs
): Transaction {
  const tx = new Transaction();
  tx.add(createDepositAndMintInstruction(accounts, args));
  return tx;
}

// ============================================
//          Burn and Withdraw
// ============================================

export interface BurnAndWithdrawAccounts {
  user: PublicKey;
  cvctMint: PublicKey;
  backingMint: PublicKey;
  userTokenAccount: PublicKey;
  /** Optional: allowance accounts for granting balance access */
  remainingAccounts?: PublicKey[];
}

export interface BurnAndWithdrawArgs {
  amount: number | bigint;
}

/**
 * Build instruction to burn CVCT and withdraw backing tokens
 * 
 * NOTE: Only the CVCT mint authority can call this instruction
 */
export function createBurnAndWithdrawInstruction(
  accounts: BurnAndWithdrawAccounts,
  args: BurnAndWithdrawArgs
): TransactionInstruction {
  const { user, cvctMint, backingMint, userTokenAccount, remainingAccounts = [] } = accounts;

  // Derive PDAs
  const vault = deriveVaultPda(cvctMint);
  const cvctAccount = deriveCvctAccountPda(cvctMint, user);
  const vaultTokenAccount = deriveAta(vault.address, backingMint);

  const keys = [
    { pubkey: cvctMint, isSigner: false, isWritable: true },
    { pubkey: vault.address, isSigner: false, isWritable: true },
    { pubkey: cvctAccount.address, isSigner: false, isWritable: true },
    { pubkey: user, isSigner: true, isWritable: true },
    { pubkey: userTokenAccount, isSigner: false, isWritable: true },
    { pubkey: vaultTokenAccount, isSigner: false, isWritable: true },
    { pubkey: ids.token, isSigner: false, isWritable: false },
    { pubkey: ids.system, isSigner: false, isWritable: false },
    { pubkey: ids.incoLightning, isSigner: false, isWritable: false },
    // Add remaining accounts for allowance
    ...remainingAccounts.map((pubkey, i) => ({
      pubkey,
      isSigner: false,
      isWritable: i % 2 === 0,
    })),
  ];

  const data = serializeU64(args.amount);

  return buildInstruction(
    INSTRUCTION_DISCRIMINATORS.burnAndWithdraw,
    data,
    keys
  );
}

/**
 * Build a transaction to burn and withdraw
 */
export function buildBurnAndWithdrawTx(
  accounts: BurnAndWithdrawAccounts,
  args: BurnAndWithdrawArgs
): Transaction {
  const tx = new Transaction();
  tx.add(createBurnAndWithdrawInstruction(accounts, args));
  return tx;
}

// ============================================
//            Transfer CVCT
// ============================================

export interface TransferCvctAccounts {
  from: PublicKey;
  toCvctAccountOwner: PublicKey;
  cvctMint: PublicKey;
  /** Optional: allowance accounts for source and destination */
  remainingAccounts?: PublicKey[];
}

export interface TransferCvctArgs {
  /** Encrypted amount ciphertext */
  ciphertext: Uint8Array;
}

/**
 * Build instruction to transfer CVCT between accounts
 * 
 * The amount must be encrypted client-side before calling this instruction
 */
export function createTransferCvctInstruction(
  accounts: TransferCvctAccounts,
  args: TransferCvctArgs
): TransactionInstruction {
  const { from, toCvctAccountOwner, cvctMint, remainingAccounts = [] } = accounts;

  // Derive CVCT Account PDAs
  const fromCvctAccount = deriveCvctAccountPda(cvctMint, from);
  const toCvctAccount = deriveCvctAccountPda(cvctMint, toCvctAccountOwner);

  const keys = [
    { pubkey: cvctMint, isSigner: false, isWritable: false },
    { pubkey: fromCvctAccount.address, isSigner: false, isWritable: true },
    { pubkey: toCvctAccount.address, isSigner: false, isWritable: true },
    { pubkey: from, isSigner: true, isWritable: true },
    { pubkey: ids.system, isSigner: false, isWritable: false },
    { pubkey: ids.incoLightning, isSigner: false, isWritable: false },
    // Add remaining accounts for allowances
    ...remainingAccounts.map((pubkey, i) => ({
      pubkey,
      isSigner: false,
      isWritable: i % 2 === 0,
    })),
  ];

  const data = serializeBytes(args.ciphertext);

  return buildInstruction(
    INSTRUCTION_DISCRIMINATORS.transferCvct,
    data,
    keys
  );
}

/**
 * Build a transaction to transfer CVCT
 */
export function buildTransferCvctTx(
  accounts: TransferCvctAccounts,
  args: TransferCvctArgs
): Transaction {
  const tx = new Transaction();
  tx.add(createTransferCvctInstruction(accounts, args));
  return tx;
}

// ============================================
//            Helper Functions
// ============================================

/**
 * Get all CVCT-related PDAs for display
 */
export function getCvctPdas(authority: PublicKey, owner: PublicKey) {
  const cvctMint = deriveCvctMintPda(authority);
  const vault = deriveVaultPda(cvctMint.address);
  const cvctAccount = deriveCvctAccountPda(cvctMint.address, owner);

  return {
    cvctMint: cvctMint.address,
    vault: vault.address,
    cvctAccount: cvctAccount.address,
  };
}
