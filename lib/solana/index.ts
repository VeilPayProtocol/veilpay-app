/**
 * VeilPay Solana Integration
 * 
 * This module provides all utilities for interacting with the CVCT Payroll program:
 * - PDA derivation utilities
 * - Account fetching and deserialization
 * - Transaction instruction builders
 * - React hooks for UI integration
 */

// Types
export type {
  Euint128,
  CvctMint,
  CvctAccount,
  Vault,
  Organization,
  Payroll,
  PayrollMember,
  PdaInfo,
  AccountInfo,
  TransactionResult,
  CreatePayrollInput,
  AddPayrollMemberInput,
  UpdatePayrollMemberInput,
  DepositInput,
  WithdrawInput,
  TransferInput,
  PayrollIntervalKey,
} from "./types";

export { PAYROLL_INTERVALS, getIntervalLabel } from "./types";

// PDA Utilities
export {
  deriveCvctMintPda,
  deriveVaultPda,
  deriveCvctAccountPda,
  deriveOrgPda,
  derivePayrollPda,
  derivePayrollMemberPda,
  deriveAta,
  deriveUserCvctPdas,
  deriveOrgPdas,
  derivePayrollMemberPdas,
  TOKEN_PROGRAM_ID,
  ASSOCIATED_TOKEN_PROGRAM_ID,
} from "./pda";

// Program Utilities
export {
  getConnection,
  createProvider,
  getProgramIds,
  sendAndConfirmTransaction,
  SYSTEM_PROGRAM_ID,
} from "./program";

// Account Fetchers
export {
  fetchCvctMint,
  fetchCvctMintByAuthority,
  fetchCvctAccount,
  fetchCvctAccountByOwner,
  fetchVault,
  fetchVaultByCvctMint,
  fetchOrganization,
  fetchOrganizationByAuthority,
  fetchPayroll,
  fetchPayrollByOrgAndAdmin,
  fetchPayrollMember,
  fetchPayrollMemberByPayrollAndRecipient,
  fetchUserAccounts,
  fetchOrgAccounts,
  checkAccountsExist,
} from "./accounts";

// Instructions
export * from "./instructions";

// React Hooks
export * from "./hooks";

// Encryption Utilities
export {
  encryptBigint,
  encryptRate,
  encryptAmount,
  encryptBool,
  requestDecryption,
  decryptBalance,
  decryptBalances,
  euint128ToHandle,
  hexToBytes,
  bytesToHex,
  formatDecryptedValue,
  formatEncryptedBalance,
  isEncryptionAvailable,
  type EncryptionResult,
  type DecryptedBalance,
  type SignMessageFn,
  type AttestedDecryptResult,
  type DecryptOptions,
} from "./encryption";

// Discovery Utilities
export {
  discoverPayrollMembers,
  discoverOrgPayrollsWithMembers,
  discoverUserCvctAccounts,
  discoverUserOrganizations,
  calculatePayrollStats,
  formatLastPaid,
  isMemberPaymentEligible,
  getTimeUntilNextPayment,
  formatTimeUntilPayment,
  type PayrollMemberInfo,
  type PayrollWithMembers,
  type DiscoveryResult,
} from "./discovery";

