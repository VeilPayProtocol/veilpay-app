import { PublicKey } from "@solana/web3.js";

export const PROGRAM_ID = new PublicKey(
  "Sd92uPUtbHdnoRFmi6xCEsLVh4Yg3KYcNbGXeSJVL5R"
);

export const INCO_LIGHTNING_ID = new PublicKey(
  "5sjEbPiqgZrYwR31ahR6Uk9wf5awoX61YGg7jExQSwaj"
);

// Network configuration
export const NETWORK = "devnet" as const;
export const RPC_ENDPOINT = "https://api.devnet.solana.com";

// PDA Seeds
export const SEEDS = {
  CVCT_MINT: "cvct_mint",
  VAULT: "vault",
  CVCT_ACCOUNT: "cvct_account",
  ORG: "org",
  PAYROLL: "payroll",
  PAYROLL_MEMBER: "payroll_member",
} as const;
