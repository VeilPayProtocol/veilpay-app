/**
 * Inco Lightning Encryption Utilities
 * 
 * This module provides utilities for encrypting and decrypting values
 * using Inco's FHE system via the @inco/solana-sdk package.
 */

import { PublicKey, TransactionInstruction } from "@solana/web3.js";
import { encryptValue as incoEncrypt, EncryptionError } from "@inco/solana-sdk/encryption";
import { decrypt as incoDecrypt, AttestedDecryptError, type AttestedDecryptResult, type DecryptOptions } from "@inco/solana-sdk/attested-decrypt";
import { BN } from "@coral-xyz/anchor";
import type { Euint128 } from "./types";

// ============================================
//            Type Exports
// ============================================

export type { AttestedDecryptResult, DecryptOptions };
export { EncryptionError, AttestedDecryptError };

/**
 * Result of encryption operation
 */
export interface EncryptionResult {
  /** Encrypted value as hex string */
  ciphertext: string;
  /** Encrypted value as bytes for instruction building */
  ciphertextBytes: Uint8Array;
}

/**
 * Result of balance decryption for display
 */
export interface DecryptedBalance {
  /** The decrypted raw value (in smallest unit) */
  rawValue: bigint;
  /** Formatted value with decimals */
  formattedValue: string;
  /** Handle that was decrypted */
  handle: string;
}

// ============================================
//            Encryption Functions
// ============================================

/**
 * Encrypt a bigint value for use with Inco's confidential computing
 * 
 * @param value - The value to encrypt (bigint)
 * @returns Encrypted result with hex string and bytes
 */
export async function encryptBigint(value: bigint): Promise<EncryptionResult> {
  const ciphertext = await incoEncrypt(value);
  const ciphertextBytes = hexToBytes(ciphertext);
  
  return {
    ciphertext,
    ciphertextBytes,
  };
}

/**
 * Encrypt an amount (human-readable) for confidential transfer
 * 
 * @param amount - The amount in human-readable format (e.g., 1000.50)
 * @param decimals - Token decimals (default: 6)
 * @returns Encrypted result
 */
export async function encryptAmount(
  amount: number,
  decimals: number = 6
): Promise<EncryptionResult> {
  const scaledValue = BigInt(Math.floor(amount * Math.pow(10, decimals)));
  return encryptBigint(scaledValue);
}

/**
 * Encrypt a rate for payroll (scaled by decimals)
 * 
 * @param rate - The rate in human-readable format
 * @param decimals - Token decimals (default: 6)
 * @returns Encrypted result
 */
export async function encryptRate(
  rate: number,
  decimals: number = 6
): Promise<EncryptionResult> {
  return encryptAmount(rate, decimals);
}

/**
 * Encrypt a boolean value
 * 
 * @param value - Boolean to encrypt
 * @returns Encrypted result
 */
export async function encryptBool(value: boolean): Promise<EncryptionResult> {
  const ciphertext = await incoEncrypt(value);
  const ciphertextBytes = hexToBytes(ciphertext);
  
  return {
    ciphertext,
    ciphertextBytes,
  };
}

// ============================================
//            Decryption Functions
// ============================================

/**
 * Wallet sign function type (compatible with wallet adapter)
 */
export type SignMessageFn = (message: Uint8Array) => Promise<Uint8Array>;

/**
 * Request decryption of encrypted handles
 * 
 * This function:
 * 1. Signs each handle with the wallet to prove ownership
 * 2. Queries the Inco covalidator to get plaintexts
 * 3. Returns Ed25519 verification instructions for on-chain attestation
 * 
 * @param handles - Array of encrypted handle strings (max 10)
 * @param walletAddress - The wallet public key
 * @param signMessage - Function to sign messages with the wallet
 * @returns Attested decryption result with plaintexts and Ed25519 instructions
 */
export async function requestDecryption(
  handles: string[],
  walletAddress: PublicKey,
  signMessage: SignMessageFn
): Promise<AttestedDecryptResult> {
  return incoDecrypt(handles, {
    address: walletAddress,
    signMessage,
  });
}

/**
 * Decrypt and format a balance for display
 * 
 * @param handle - The encrypted handle string
 * @param walletAddress - The wallet public key
 * @param signMessage - Function to sign messages
 * @param decimals - Token decimals for formatting
 * @returns Decrypted and formatted balance
 */
export async function decryptBalance(
  handle: string,
  walletAddress: PublicKey,
  signMessage: SignMessageFn,
  decimals: number = 6
): Promise<DecryptedBalance> {
  const result = await requestDecryption([handle], walletAddress, signMessage);
  const plaintext = result.plaintexts[0];
  
  // Handle both numeric strings and hex strings from Inco
  const rawValue = parseIncoPlaintext(plaintext);
  
  return {
    rawValue,
    formattedValue: formatDecryptedValue(rawValue, decimals),
    handle,
  };
}

/**
 * Decrypt multiple balances at once
 * 
 * @param handles - Array of encrypted handle strings
 * @param walletAddress - The wallet public key
 * @param signMessage - Function to sign messages
 * @param decimals - Token decimals for formatting
 * @returns Array of decrypted balances
 */
export async function decryptBalances(
  handles: string[],
  walletAddress: PublicKey,
  signMessage: SignMessageFn,
  decimals: number = 6
): Promise<DecryptedBalance[]> {
  const result = await requestDecryption(handles, walletAddress, signMessage);
  
  return result.plaintexts.map((plaintext, i) => {
    // Handle both numeric strings and hex strings from Inco
    const rawValue = parseIncoPlaintext(plaintext);
    return {
      rawValue,
      formattedValue: formatDecryptedValue(rawValue, decimals),
      handle: result.handles[i],
    };
  });
}

// ============================================
//            Utility Functions
// ============================================

/**
 * Parse plaintext value returned from Inco covalidator
 * 
 * The Inco covalidator can return values as:
 * - Regular numeric strings: "12345"
 * - Hex strings without prefix: "28d26cd575c89e97d59d71f7ff084737"
 * 
 * @param plaintext - The plaintext string from Inco
 * @returns BigInt value
 */
export function parseIncoPlaintext(plaintext: string): bigint {
  // If it's a valid decimal number (only digits), parse directly
  if (/^\d+$/.test(plaintext)) {
    return BigInt(plaintext);
  }
  
  // Otherwise, treat as hex string and add 0x prefix
  const cleanHex = plaintext.startsWith("0x") ? plaintext : `0x${plaintext}`;
  return BigInt(cleanHex);
}

/**
 * Convert Euint128 (on-chain encrypted handle) to string handle for decryption
 * 
 * The Inco SDK expects handles as numeric strings (decimal) or hex with 0x prefix.
 * It internally calls BigInt(handle), so we convert to decimal string format.
 * 
 * @param euint - The Euint128 value from on-chain account
 * @returns Handle string for use with decrypt function
 */
export function euint128ToHandle(euint: Euint128): string {
  const bn = euint["0"];
  // Convert BN to decimal string (Inco SDK calls BigInt() on this)
  return bn.toString(10);
}

/**
 * Convert hex string to bytes
 */
export function hexToBytes(hex: string): Uint8Array {
  const cleanHex = hex.startsWith("0x") ? hex.slice(2) : hex;
  const bytes = new Uint8Array(cleanHex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(cleanHex.substr(i * 2, 2), 16);
  }
  return bytes;
}

/**
 * Convert bytes to hex string
 */
export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Format a decrypted value for display
 * 
 * @param value - Raw decrypted value (in smallest unit)
 * @param decimals - Token decimals
 * @returns Formatted string (e.g., "1,000.50")
 */
export function formatDecryptedValue(
  value: bigint,
  decimals: number = 6
): string {
  const divisor = BigInt(Math.pow(10, decimals));
  const whole = value / divisor;
  const fraction = value % divisor;
  
  const wholeFormatted = whole.toLocaleString();
  const fractionStr = fraction.toString().padStart(decimals, "0").slice(0, 2);
  
  return `${wholeFormatted}.${fractionStr}`;
}

/**
 * Format an encrypted balance for display (masked)
 * 
 * @param isDecrypted - Whether the value has been decrypted
 * @param decryptedValue - The decrypted value (if available)
 * @param decimals - Token decimals
 * @returns Formatted string for display
 */
export function formatEncryptedBalance(
  isDecrypted: boolean,
  decryptedValue: bigint | null,
  decimals: number = 6
): string {
  if (!isDecrypted || decryptedValue === null) {
    return "●●●●●●";
  }
  return formatDecryptedValue(decryptedValue, decimals);
}

/**
 * Check if encryption is available (SDK imported successfully)
 */
export function isEncryptionAvailable(): boolean {
  return typeof incoEncrypt === "function" && typeof incoDecrypt === "function";
}
