/**
 * Test Token Faucet - For devnet testing only
 * 
 * This module provides a test SPL token that users can mint to try vault features.
 * Each user creates their own mint with their wallet as the mint authority.
 * Mint address is derived deterministically from the user's wallet.
 */

import { 
  Connection, 
  Keypair, 
  PublicKey, 
  Transaction,
  SystemProgram,
} from "@solana/web3.js";
import {
  createInitializeMint2Instruction,
  createAssociatedTokenAccountInstruction,
  createMintToInstruction,
  getAssociatedTokenAddress,
  getMinimumBalanceForRentExemptMint,
  MINT_SIZE,
  TOKEN_PROGRAM_ID,
} from "@solana/spl-token";

// Seed prefix for generating user-specific mint keypairs
const MINT_SEED_PREFIX = "veilpay-test-mint-v1";

/**
 * Generate a deterministic mint keypair for a specific user
 * Each user gets their own unique mint based on their wallet address
 */
export function getUserMintKeypair(userWallet: PublicKey): Keypair {
  // Create a deterministic seed from the user's wallet and our prefix
  const seedData = new TextEncoder().encode(MINT_SEED_PREFIX + userWallet.toBase58());
  
  // Hash the seed data to get exactly 32 bytes
  // Using a simple hash approach (taking first 32 bytes of repeated data)
  const seed = new Uint8Array(32);
  for (let i = 0; i < 32; i++) {
    seed[i] = seedData[i % seedData.length] ^ (i * 7);
  }
  
  return Keypair.fromSeed(seed);
}

/**
 * Get the test mint address for a specific user
 */
export function getUserMintAddress(userWallet: PublicKey): PublicKey {
  return getUserMintKeypair(userWallet).publicKey;
}

// Test token configuration
export const TEST_TOKEN_CONFIG = {
  name: "VeilPay Test Token",
  symbol: "VPT",
  decimals: 6,
  // Default amount to mint (100 tokens)
  defaultMintAmount: 100 * 1_000_000, // 100 tokens with 6 decimals
};

/**
 * Check if the user's test mint exists
 */
export async function checkUserMintExists(
  connection: Connection, 
  userWallet: PublicKey
): Promise<boolean> {
  const mintAddress = getUserMintAddress(userWallet);
  try {
    const info = await connection.getAccountInfo(mintAddress);
    return info !== null;
  } catch {
    return false;
  }
}

/**
 * Build transaction to create the user's test mint
 * The user's wallet will be set as the mint authority
 * Returns the transaction and the mint keypair (for signing)
 */
export async function buildCreateUserMintTx(
  userWallet: PublicKey,
  connection: Connection
): Promise<{ tx: Transaction; mintKeypair: Keypair } | null> {
  const mintKeypair = getUserMintKeypair(userWallet);
  const mintAddress = mintKeypair.publicKey;

  // Check if already exists
  const exists = await checkUserMintExists(connection, userWallet);
  if (exists) {
    return null; // Already exists, no need to create
  }

  const mintRent = await getMinimumBalanceForRentExemptMint(connection);

  const tx = new Transaction().add(
    // Create account for mint
    SystemProgram.createAccount({
      fromPubkey: userWallet,
      newAccountPubkey: mintAddress,
      space: MINT_SIZE,
      lamports: mintRent,
      programId: TOKEN_PROGRAM_ID,
    }),
    // Initialize the mint with USER as the mint authority
    createInitializeMint2Instruction(
      mintAddress,
      TEST_TOKEN_CONFIG.decimals,
      userWallet, // Mint authority is the USER'S WALLET
      null, // No freeze authority
      TOKEN_PROGRAM_ID
    )
  );

  return { tx, mintKeypair };
}

/**
 * Build a transaction to mint test tokens to the user
 * User must sign since they are the mint authority
 */
export async function buildMintTokensTx(
  userWallet: PublicKey,
  connection: Connection,
  amount: number = TEST_TOKEN_CONFIG.defaultMintAmount
): Promise<Transaction> {
  const mintAddress = getUserMintAddress(userWallet);

  // Get or create user's associated token account
  const userAta = await getAssociatedTokenAddress(
    mintAddress,
    userWallet
  );

  const tx = new Transaction();

  // Check if ATA exists
  const ataInfo = await connection.getAccountInfo(userAta);
  if (!ataInfo) {
    // Create the ATA
    tx.add(
      createAssociatedTokenAccountInstruction(
        userWallet, // payer
        userAta,
        userWallet, // owner
        mintAddress
      )
    );
  }

  // Mint tokens to the user
  // User signs this since they are the mint authority
  tx.add(
    createMintToInstruction(
      mintAddress,
      userAta,
      userWallet, // Mint authority is the user
      amount
    )
  );

  return tx;
}

/**
 * Get user's test token balance
 */
export async function getUserTokenBalance(
  connection: Connection,
  userWallet: PublicKey
): Promise<{ raw: bigint; formatted: string }> {
  const mintAddress = getUserMintAddress(userWallet);
  const ata = await getAssociatedTokenAddress(mintAddress, userWallet);

  try {
    const balance = await connection.getTokenAccountBalance(ata);
    return {
      raw: BigInt(balance.value.amount),
      formatted: balance.value.uiAmountString || "0",
    };
  } catch {
    return { raw: BigInt(0), formatted: "0" };
  }
}

// ============================================================
// Legacy exports for backward compatibility (deprecated)
// ============================================================

/** @deprecated Use getUserMintKeypair instead */
export function getTestMintKeypair(): Keypair {
  // Return a dummy keypair - this should not be used anymore
  console.warn("getTestMintKeypair is deprecated. Use getUserMintKeypair(userWallet) instead.");
  return Keypair.generate();
}

/** @deprecated Use getUserMintAddress instead */
export function getTestMintAddress(): PublicKey {
  console.warn("getTestMintAddress is deprecated. Use getUserMintAddress(userWallet) instead.");
  return PublicKey.default;
}
