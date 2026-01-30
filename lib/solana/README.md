# VeilPay Solana Integration API

This document provides an overview of the API layer for interacting with the CVCT Payroll Solana program.

## Architecture Overview

```
lib/solana/
├── index.ts          # Main barrel export
├── types.ts          # TypeScript type definitions
├── pda.ts            # PDA derivation utilities
├── program.ts        # Core program client utilities
├── accounts.ts       # Account fetching and deserialization
├── encryption.ts     # Inco Lightning encryption utilities
├── instructions/
│   ├── index.ts      # Instructions barrel export
│   ├── cvct.ts       # CVCT token instructions
│   └── payroll.ts    # Payroll instructions
└── hooks/
    ├── index.ts      # Hooks barrel export
    ├── useCvct.ts    # CVCT token React hooks
    └── usePayroll.ts # Payroll React hooks
```

## Quick Start

```typescript
import {
  // Hooks
  useCvctMint,
  useCvctAccount,
  useCvctOperations,
  useOrganization,
  usePayroll,
  usePayrollMembers,
  
  // PDA utilities
  deriveCvctMintPda,
  deriveCvctAccountPda,
  deriveOrgPda,
  
  // Account fetchers
  fetchCvctMint,
  fetchOrganization,
  
  // Encryption
  encryptRate,
  encryptAmount,
} from '@/lib/solana';
```

## CVCT Token Operations

### Initialize CVCT Mint

```typescript
const { initialize, initializing } = useCvctMint();

// Initialize a new CVCT mint with a backing SPL token
await initialize(backingMintPubkey);
```

### Initialize CVCT Account

```typescript
const { initialize, initializing } = useCvctAccount(cvctMintAddress);

// Initialize a CVCT account for the connected wallet
await initialize(cvctMintAddress);
```

### Deposit & Mint

```typescript
const { deposit, depositing } = useCvctOperations();

// Deposit SPL tokens and mint equivalent CVCT
await deposit(amount, cvctMintAddress, backingMintAddress);
```

### Burn & Withdraw

```typescript
const { withdraw, withdrawing } = useCvctOperations();

// Burn CVCT and withdraw backing tokens
await withdraw(amount, cvctMintAddress, backingMintAddress);
```

### Transfer CVCT

```typescript
const { transfer, transferring } = useCvctOperations();

// Transfer CVCT with encrypted amount
const ciphertext = await encryptAmount(amount, decimals, recipientPubkey);
await transfer(amount, recipientPubkey, cvctMintAddress, ciphertext);
```

## Organization Operations

### Create Organization

```typescript
const { initialize, initializing, organization } = useOrganization();

// Create a new organization
const treasuryPda = deriveCvctAccountPda(cvctMintAddress, walletPubkey);
await initialize(cvctMintAddress, treasuryPda.address);
```

### Set Operator

```typescript
const { setOperator, settingOperator } = useOrganization();

// Set a payroll operator
await setOperator(operatorPubkey);

// Remove operator
await setOperator(null);
```

## Payroll Operations

### Create Payroll

```typescript
const { create, creating, payroll } = usePayroll(orgAddress);

// Create a monthly payroll (30 days = 2592000 seconds)
await create(2592000);
```

### Pause/Resume Payroll

```typescript
const { pause, resume, pausing, resuming } = usePayroll(orgAddress);

await pause();
await resume();
```

### Close Payroll

```typescript
const { close, closing } = usePayroll(orgAddress);

// Must pause first
await pause();
await close();
```

## Member Operations

### Add Payroll Member

```typescript
const { addMember, adding } = usePayrollMembers(orgAddress, payrollAddress, treasuryAddress);

// Encrypt the rate
const rateCiphertext = await encryptRate(1000, 6, adminPubkey);

// Add member with encrypted rate
await addMember(recipientPubkey, rateCiphertext);
```

### Update Member

```typescript
const { updateMember, updating } = usePayrollMembers(orgAddress, payrollAddress, treasuryAddress);

const newRateCiphertext = await encryptRate(1500, 6, adminPubkey);
await updateMember(memberAddress, newRateCiphertext, true);
```

### Run Payroll for Member

```typescript
const { runPayrollForMember, running } = usePayrollMembers(orgAddress, payrollAddress, treasuryAddress);

await runPayrollForMember(memberAddress, memberCvctAccountAddress);
```

## PDA Derivation

```typescript
import {
  deriveCvctMintPda,
  deriveVaultPda,
  deriveCvctAccountPda,
  deriveOrgPda,
  derivePayrollPda,
  derivePayrollMemberPda,
} from '@/lib/solana';

// Derive CVCT Mint PDA
const { address, bump } = deriveCvctMintPda(authorityPubkey);

// Derive Organization PDA
const orgPda = deriveOrgPda(authorityPubkey);

// Derive Payroll PDA
const payrollPda = derivePayrollPda(orgPda.address, adminPubkey);

// Derive Payroll Member PDA
const memberPda = derivePayrollMemberPda(payrollPda.address, recipientPubkey);
```

## Account Fetching

```typescript
import {
  fetchCvctMint,
  fetchCvctAccount,
  fetchOrganization,
  fetchPayroll,
  fetchPayrollMember,
} from '@/lib/solana';

// Fetch CVCT Mint data
const result = await fetchCvctMint(connection, cvctMintAddress);
if (result.exists) {
  console.log('Authority:', result.data.authority.toBase58());
  console.log('Decimals:', result.data.decimals);
}

// Fetch Organization data
const org = await fetchOrganizationByAuthority(connection, authorityPubkey);
if (org.exists) {
  console.log('Treasury:', org.data.treasury.toBase58());
  console.log('Operator:', org.data.operator?.toBase58() || 'None');
}
```

## Types

### Account Types

```typescript
interface CvctMint {
  authority: PublicKey;
  backingMint: PublicKey;
  totalSupply: Euint128;
  decimals: number;
}

interface CvctAccount {
  owner: PublicKey;
  cvctMint: PublicKey;
  balance: Euint128;
}

interface Organization {
  authority: PublicKey;
  cvctMint: PublicKey;
  treasury: PublicKey;
  operator: PublicKey | null;
}

interface Payroll {
  org: PublicKey;
  interval: BN;
  active: boolean;
}

interface PayrollMember {
  payroll: PublicKey;
  cvctWallet: PublicKey;
  rate: Euint128;
  lastPaid: BN;
  active: boolean;
}
```

### Payroll Intervals

```typescript
import { PAYROLL_INTERVALS, getIntervalLabel } from '@/lib/solana';

PAYROLL_INTERVALS.DAILY     // 86400 seconds
PAYROLL_INTERVALS.WEEKLY    // 604800 seconds
PAYROLL_INTERVALS.BIWEEKLY  // 1209600 seconds
PAYROLL_INTERVALS.MONTHLY   // 2592000 seconds

getIntervalLabel(2592000); // "Monthly (30 days)"
```

## Demo Flow

1. **Connect Wallet** - User connects their Solana wallet

2. **Initialize CVCT Mint** (if admin)
   - Create a new CVCT mint backed by an SPL token

3. **Initialize CVCT Account**
   - Each user creates their own CVCT account

4. **Create Organization** (if admin)
   - Set up an organization with the CVCT mint

5. **Create Payroll**
   - Configure payment interval

6. **Add Members**
   - Add team members with encrypted rates

7. **Fund Treasury**
   - Deposit CVCT to the organization treasury

8. **Run Payroll**
   - Execute payments to members

## Production Notes

### Encryption

Replace the demo encryption with the actual Inco SDK:

```typescript
import { IncoSdk } from '@inco/solana-sdk';

const sdk = new IncoSdk({
  connection,
  wallet,
  programId: INCO_LIGHTNING_ID,
});

// Encrypt
const ciphertext = await sdk.encrypt(value);

// Decrypt (if allowed)
const plaintext = await sdk.decrypt(handle);

// Grant decryption allowance
await sdk.allow(handle, allowedPubkey);
```

### Error Handling

All hook functions return a `TransactionResult`:

```typescript
interface TransactionResult {
  success: boolean;
  signature: string | null;
  error: string | null;
}

const result = await deposit(1000, cvctMint, backingMint);
if (result.success) {
  console.log('Transaction:', result.signature);
} else {
  console.error('Error:', result.error);
}
```
