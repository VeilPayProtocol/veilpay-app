# CVCT Protocol Quick Start - Localhost Testing

## Example: VeilPay Payroll Implementation

---

## 📚 Understanding CVCT

CVCT (Confidential Value Confidential Transfer) is a token protocol that keeps 
balances and transfer amounts encrypted on-chain using Fully Homomorphic 
Encryption (FHE).

### Core Concepts

| Component | Description |
|-----------|-------------|
| **CVCT Mint** | A token mint where total supply is encrypted |
| **CVCT Account** | User account with encrypted balance |
| **CVCT Vault** | Stores backing SPL tokens for 1:1 redemption |
| **FHE Operations** | All arithmetic happens on encrypted values via Inco |

### Why CVCT?

- **Privacy**: Balances are never visible on-chain
- **Verifiable**: Transactions are still verifiable without revealing amounts
- **Composable**: Build privacy-preserving apps on top of CVCT

### Payroll Example

This guide demonstrates CVCT through a **payroll use case**, but the same 
primitives can be used for DeFi, voting, auctions, and more.

---

## 🚀 Quick Setup (5 minutes)

### 1. Start Everything
```bash
# Terminal 1: Solana program (already running via surfpool)
# Terminal 2: Next.js app
npm run dev
```

### 2. Create Test SPL Token
```bash
# Create token
spl-token create-token --url localhost

# Save the address! Example: 7xKpJk8F9dM2pQ5rN7wL3hY6vBz4mNqT

# Create account and mint tokens
spl-token create-account <TOKEN_ADDRESS> --url localhost
spl-token mint <TOKEN_ADDRESS> 1000000 --url localhost
```

### 3. Airdrop SOL
```bash
solana airdrop 2 <YOUR_WALLET> --url localhost
```

---

## 📋 Testing Flow

### CVCT Core Protocol (Steps 1-6)

These steps demonstrate the core CVCT protocol functionality:

1. **Connect Wallet** → http://localhost:3000
2. **Go to Wallet** → `/app/wallet`
3. **Initialize CVCT Mint** → Use your SPL token address (creates encrypted token)
4. **Initialize CVCT Account** → Click button (creates your encrypted balance account)
5. **Deposit Tokens** → Deposit tab, enter amount (mints CVCT with encrypted balance)
6. **Decrypt Balance** → Click "Decrypt Balance" (uses FHE to reveal your balance)

### Payroll Example Application (Steps 7-10)

These steps demonstrate a payroll system built on CVCT:

7. **Create Organization** → `/app/org`, click "Create Organization"
8. **Create Payroll** → `/app/org/payroll`, select interval
9. **Add Member** → `/app/org/members`, enter address + encrypted rate
10. **Run Payroll** → Click "..." menu → "Run Payroll" (confidential transfer)

---

## 🎯 Key URLs

| Page | URL | CVCT Feature |
|------|-----|--------------|
| **App** | http://localhost:3000 | Landing page |
| **Wallet** | http://localhost:3000/app/wallet | CVCT Core: Mint, deposit, transfer |
| **Organization** | http://localhost:3000/app/org | Example: Organization management |
| **Payroll** | http://localhost:3000/app/org/payroll | Example: Payment schedules |
| **Members** | http://localhost:3000/app/org/members | Example: Encrypted payment rates |

---

## 🔑 Important Addresses

| Component | Address |
|-----------|---------|
| **Program ID** | `Sd92uPUtbHdnoRFmi6xCEsLVh4Yg3KYcNbGXeSJVL5R` |
| **Inco Lightning** | `5sjEbPiqgZrYwR31ahR6Uk9wf5awoX61YGg7jExQSwaj` |
| **RPC** | `http://127.0.0.1:8899` |

---

## ✅ Success Indicators

### CVCT Core Protocol
- ✅ CVCT balance shows ●●●●●● (encrypted on-chain)
- ✅ Decrypt shows actual number (FHE decryption working)
- ✅ Deposit increases encrypted balance
- ✅ Transfer sends encrypted amount

### Payroll Example
- ✅ Member appears in list after adding
- ✅ Stats update (Total: 1, Active: 1)
- ✅ Last Paid updates after running payroll
- ✅ No console errors

---

## 🐛 Quick Fixes

**"Transaction failed"**
→ Airdrop more SOL: `solana airdrop 2 <WALLET> --url localhost`

**"Account not found"**
→ Initialize account first (click "Initialize" button)

**"Member not showing"**
→ Click "Refresh" button in members page

**"Decryption failed"**
→ Make sure you're the account owner, try again

---

## 📊 What You'll See

### Wallet Page (CVCT Core)
- **CVCT Balance**: `●●●●●●` → Click decrypt → `100.00`
- **CVCT Mint**: `Active` with address
- **Actions**: Deposit (mint CVCT), Withdraw (burn CVCT), Transfer (confidential)

### Members Page (Payroll Example)
- **Header Stats**: Total Members: 1, Active: 1
- **Table**: Address, Rate (●●●●●● encrypted), Last Paid, Status, Actions
- **Actions**: Run Payroll (triggers confidential transfer)

### Organization Page (Payroll Example)
- Organization PDA
- Authority (your wallet)
- CVCT Mint address
- Treasury address (holds encrypted CVCT balance)
- Operator (None or set)

---

## 🧪 CVCT Protocol Features Demonstrated

| Feature | Where to Test | What Happens |
|---------|---------------|--------------|
| **Encrypted Balances** | Wallet page | Balance shows as ●●●●●● |
| **FHE Decryption** | "Decrypt Balance" button | Reveals actual number |
| **Confidential Transfer** | Transfer tab or Run Payroll | Amount stays encrypted |
| **Encrypted Rates** | Add Member | Rate stored as encrypted value |
| **Selective Disclosure** | Owner can decrypt | Only owner sees true value |

---

## 🎊 You're Ready!

Open http://localhost:3000 and start testing CVCT!

- **Developers**: The same CVCT primitives can power DeFi, voting, auctions, and more
- **Users**: Experience true on-chain privacy with encrypted balances

See `TESTING.md` for a detailed step-by-step guide.
