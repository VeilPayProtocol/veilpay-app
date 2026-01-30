/**
 * Core Anchor program client setup for CVCT Payroll
 */

import { AnchorProvider, Program, BN } from "@coral-xyz/anchor";
import {
  Connection,
  PublicKey,
  Transaction,
  TransactionInstruction,
  Commitment,
} from "@solana/web3.js";
import { type CvctPayroll } from "@/lib/cvct_payroll";
import { PROGRAM_ID, INCO_LIGHTNING_ID, RPC_ENDPOINT } from "@/lib/constants";
import type { AnchorWallet } from "@solana/wallet-adapter-react";

// Re-export IDL type
export type { CvctPayroll } from "@/lib/cvct_payroll";

// IDL import - the IDL is exported as a type, we need the actual object
// In a real scenario, this would be imported from the built IDL JSON file
// For now, we construct a minimal program instance

/**
 * Get a Solana connection instance
 */
export function getConnection(
  commitment: Commitment = "confirmed"
): Connection {
  return new Connection(RPC_ENDPOINT, commitment);
}

/**
 * Create an Anchor provider from a wallet adapter
 */
export function createProvider(
  wallet: AnchorWallet,
  connection?: Connection
): AnchorProvider {
  const conn = connection ?? getConnection();
  return new AnchorProvider(conn, wallet, {
    commitment: "confirmed",
    preflightCommitment: "confirmed",
  });
}

/**
 * Program account discriminator bytes (first 8 bytes of sha256("account:<AccountName>"))
 */
export const DISCRIMINATORS = {
  cvctMint: [247, 130, 112, 191, 4, 201, 28, 190],
  cvctAccount: [212, 185, 95, 56, 223, 80, 175, 12],
  vault: [211, 8, 232, 43, 2, 152, 117, 119],
  organization: [145, 38, 152, 251, 91, 57, 118, 160],
  payroll: [194, 86, 146, 159, 169, 29, 234, 51],
  payrollMember: [88, 90, 48, 99, 158, 29, 50, 190],
} as const;

/**
 * Instruction discriminator bytes (first 8 bytes of sha256("global:<instruction_name>"))
 */
export const INSTRUCTION_DISCRIMINATORS = {
  initializeCvctMint: [220, 19, 202, 15, 55, 235, 253, 207],
  initializeCvctAccount: [98, 239, 207, 132, 242, 183, 171, 176],
  depositAndMint: [97, 126, 119, 210, 67, 186, 64, 23],
  burnAndWithdraw: [216, 117, 35, 35, 239, 192, 140, 79],
  transferCvct: [122, 150, 151, 58, 121, 135, 93, 194],
  initOrg: [159, 225, 34, 170, 187, 34, 218, 4],
  setOperator: [238, 153, 101, 169, 243, 131, 36, 1],
  createPayroll: [40, 230, 68, 228, 73, 190, 205, 53],
  addPayrollMember: [235, 255, 167, 72, 111, 220, 108, 241],
  updatePayrollMember: [86, 209, 22, 121, 230, 213, 201, 8],
  runPayrollForMember: [94, 107, 33, 184, 11, 98, 26, 216],
  pausePayroll: [77, 167, 122, 250, 144, 199, 60, 243],
  resumePayroll: [66, 189, 169, 90, 216, 243, 136, 57],
  closePayroll: [172, 185, 165, 227, 174, 119, 187, 113],
} as const;

/**
 * Build a transaction instruction from discriminator and data
 */
export function buildInstruction(
  discriminator: readonly number[],
  data: Buffer,
  keys: { pubkey: PublicKey; isSigner: boolean; isWritable: boolean }[]
): TransactionInstruction {
  const instructionData = Buffer.concat([
    Buffer.from(discriminator),
    data,
  ]);

  return new TransactionInstruction({
    programId: PROGRAM_ID,
    keys,
    data: instructionData,
  });
}

/**
 * Serialize a u64 value to a buffer (little-endian)
 */
export function serializeU64(value: number | BN): Buffer {
  const bn = BN.isBN(value) ? value : new BN(value);
  const buffer = Buffer.alloc(8);
  buffer.writeBigUInt64LE(BigInt(bn.toString()));
  return buffer;
}

/**
 * Serialize an i64 value to a buffer (little-endian)
 */
export function serializeI64(value: number | BN): Buffer {
  const bn = BN.isBN(value) ? value : new BN(value);
  const buffer = Buffer.alloc(8);
  buffer.writeBigInt64LE(BigInt(bn.toString()));
  return buffer;
}

/**
 * Serialize a boolean value to a buffer
 */
export function serializeBool(value: boolean): Buffer {
  return Buffer.from([value ? 1 : 0]);
}

/**
 * Serialize bytes (Vec<u8>) with length prefix
 */
export function serializeBytes(data: Uint8Array | Buffer): Buffer {
  const length = Buffer.alloc(4);
  length.writeUInt32LE(data.length);
  return Buffer.concat([length, Buffer.from(data)]);
}

/**
 * Serialize an optional pubkey
 */
export function serializeOptionPubkey(pubkey: PublicKey | null): Buffer {
  if (pubkey === null) {
    return Buffer.from([0]); // None variant
  }
  return Buffer.concat([Buffer.from([1]), pubkey.toBuffer()]); // Some variant
}

/**
 * System Program ID
 */
export const SYSTEM_PROGRAM_ID = new PublicKey(
  "11111111111111111111111111111111"
);

/**
 * Token Program ID
 */
export const TOKEN_PROGRAM_ID = new PublicKey(
  "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
);

/**
 * Associated Token Program ID
 */
export const ASSOCIATED_TOKEN_PROGRAM_ID = new PublicKey(
  "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL"
);

/**
 * Get program IDs for instruction building
 */
export function getProgramIds() {
  return {
    program: PROGRAM_ID,
    incoLightning: INCO_LIGHTNING_ID,
    system: SYSTEM_PROGRAM_ID,
    token: TOKEN_PROGRAM_ID,
    associatedToken: ASSOCIATED_TOKEN_PROGRAM_ID,
  };
}

/**
 * Send and confirm a transaction
 */
export async function sendAndConfirmTransaction(
  connection: Connection,
  transaction: Transaction,
  wallet: AnchorWallet
): Promise<string> {
  // Get recent blockhash
  const { blockhash, lastValidBlockHeight } =
    await connection.getLatestBlockhash("confirmed");

  transaction.recentBlockhash = blockhash;
  transaction.feePayer = wallet.publicKey;

  // Sign transaction
  const signed = await wallet.signTransaction(transaction);

  // Send transaction
  const signature = await connection.sendRawTransaction(signed.serialize(), {
    skipPreflight: false,
    preflightCommitment: "confirmed",
  });

  // Confirm transaction
  await connection.confirmTransaction(
    {
      signature,
      blockhash,
      lastValidBlockHeight,
    },
    "confirmed"
  );

  return signature;
}
