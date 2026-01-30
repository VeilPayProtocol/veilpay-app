import { PublicKey } from "@solana/web3.js";

// Program IDs from environment or fallback to defaults
export const PROGRAM_ID = new PublicKey(
  process.env.NEXT_PUBLIC_PROGRAM_ID || "Sd92uPUtbHdnoRFmi6xCEsLVh4Yg3KYcNbGXeSJVL5R"
);

export const INCO_LIGHTNING_ID = new PublicKey(
  process.env.NEXT_PUBLIC_INCO_LIGHTNING_ID || "5sjEbPiqgZrYwR31ahR6Uk9wf5awoX61YGg7jExQSwaj"
);

// Network configuration
export const NETWORK = (process.env.NEXT_PUBLIC_SOLANA_NETWORK || "devnet") as "devnet" | "mainnet-beta" | "testnet" | "localhost";
export const RPC_ENDPOINT = process.env.NEXT_PUBLIC_RPC_ENDPOINT || "https://api.devnet.solana.com";

// PDA Seeds
export const SEEDS = {
  CVCT_MINT: "cvct_mint",
  VAULT: "vault",
  CVCT_ACCOUNT: "cvct_account",
  ORG: "org",
  PAYROLL: "payroll",
  PAYROLL_MEMBER: "payroll_member",
} as const;

// Transaction confirmation settings
export const TX_COMMITMENT = "confirmed" as const;
export const TX_TIMEOUT_MS = 60000;

// UI Constants
export const MAX_DECIMALS_DISPLAY = 2;
export const DEFAULT_TOKEN_DECIMALS = 6;
