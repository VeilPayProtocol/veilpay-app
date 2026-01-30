# CVCT Protocol Testing Guide - Payroll Example

**Status**: ✅ Ready to test with local Solana validator

> **About this guide**: This guide demonstrates CVCT's capabilities through a payroll use case.
> The same CVCT primitives (encrypted balances, confidential transfers, FHE operations) can be used
> for any privacy-preserving application including DeFi, voting, auctions, and more.

## 🎯 Prerequisites Checklist

- [x] Solana program running on localhost (surfpool)
- [x] Next.js dev server running at http://localhost:3000
- [x] RPC endpoint configured to http://127.0.0.1:8899
- [ ] Wallet with SOL on localhost (you'll need to airdrop)
- [ ] SPL token mint created on localhost (for backing CVCT)

---

## 🚀 Complete User Flow Test

### **Phase 1: Wallet Setup**

1. **Open the app**: http://localhost:3000
2. **Connect Wallet**: Click "Connect Wallet" (use Phantom/Solflare)
3. **Switch to Localhost**: In your wallet, switch network to "Localhost"
4. **Airdrop SOL** (if needed):
   ```bash
   solana airdrop 2 <YOUR_WALLET_ADDRESS> --url localhost
   ```

---

### **Phase 2: CVCT Mint Initialization** *(Core Protocol)*

**Goal**: Create a new CVCT mint backed by an SPL token (CVCT Core Feature)

#### **Option A: Create a test SPL token first**
```bash
# Create a new SPL token mint
spl-token create-token --url localhost

# Note the token address, you'll use this as backing mint
# Example: 7xKpJk8F9dM2pQ5rN7wL3hY6vBz4mNqT

# Create a token account for yourself
spl-token create-account <TOKEN_ADDRESS> --url localhost

# Mint some tokens to yourself
spl-token mint <TOKEN_ADDRESS> 1000000 --url localhost
```

#### **Option B: Use existing SPL token**
If you already have an SPL token on localhost, use that address.

#### **Initialize CVCT Mint in UI**
1. Navigate to `/app/wallet`
2. Look for "Initialize CVCT Mint" section (if it exists)
3. Enter the backing SPL token address
4. Click "Initialize"
5. Approve the transaction in your wallet

**Expected Result**: 
- ✅ CVCT Mint created
- ✅ Vault created for backing tokens
- ✅ You see your CVCT mint address

---

### **Phase 3: CVCT Account Creation** *(Core Protocol)*

**Goal**: Create your personal CVCT account (CVCT Core Feature)

1. Stay on `/app/wallet`
2. Find "Initialize CVCT Account" button
3. Click "Initialize Account"
4. Approve transaction

**Expected Result**:
- ✅ CVCT Account created
- ✅ Balance shows as encrypted (●●●●●●)
- ✅ Account status shows "Active"

---

### **Phase 4: Deposit & Mint CVCT** *(Core Protocol)*

**Goal**: Deposit SPL tokens and mint encrypted CVCT (CVCT Core Feature)

1. In the "Actions" tabs, select "Deposit"
2. Enter amount (e.g., 100)
3. Click "Deposit & Mint CVCT"
4. Approve transaction

**What happens**:
- Your SPL tokens are transferred to the vault
- Equivalent CVCT is minted to your account (encrypted)
- Balance remains encrypted

**Expected Result**:
- ✅ Transaction succeeds
- ✅ SPL token balance decreases
- ✅ CVCT balance increases (but still shows ●●●●●●)

---

### **Phase 5: Decrypt Balance** *(Core Protocol)*

**Goal**: View your encrypted CVCT balance (CVCT Core Feature)

1. Click "Decrypt Balance" button
2. Sign the decryption request in your wallet
3. Wait for Inco covalidator response

**Expected Result**:
- ✅ Balance decrypts and shows actual amount
- ✅ Formatted with decimals (e.g., "100.00")

**Troubleshooting**:
- If decryption fails, check Inco Lightning program is accessible
- Verify you're the account owner

---

### **Phase 6: Organization Setup** *(Payroll Example)*

**Goal**: Create an organization for payroll management (Example Application)

1. Navigate to `/app/org`
2. Click "Create Organization"
3. Your CVCT mint should auto-fill
4. Treasury will be auto-derived from your CVCT account
5. Click "Initialize Organization"
6. Approve transaction

**Expected Result**:
- ✅ Organization created
- ✅ You are the authority
- ✅ Your CVCT account is the treasury
- ✅ Organization PDA displayed

---

### **Phase 7: Create Payroll** *(Payroll Example)*

**Goal**: Set up a payroll schedule (Example Application)

1. Navigate to `/app/org/payroll`
2. Click "Create Payroll"
3. Select payment interval (e.g., "Weekly (7 days)")
4. Click "Create Payroll"
5. Approve transaction

**Expected Result**:
- ✅ Payroll created
- ✅ Status shows "Active"
- ✅ Interval displayed correctly
- ✅ Payroll PDA shown

---

### **Phase 8: Add Payroll Members** *(Payroll Example)*

**Goal**: Add team members with encrypted rates (Uses CVCT encrypted values)

#### **Prepare Member Wallets**
You'll need at least one other wallet address. Options:
- Create a new Phantom wallet
- Use a friend's address
- Generate a keypair: `solana-keygen new --outfile member1.json`

#### **Add Member in UI**
1. Navigate to `/app/org/members`
2. Click "Add Member"
3. Enter recipient wallet address
4. Enter payment rate (e.g., 1000)
5. Click "Add Member"
6. Approve transaction

**What happens**:
- Rate is encrypted client-side using Inco SDK
- Member account created on-chain
- Rate stored as encrypted Euint128

**Expected Result**:
- ✅ Member appears in the table
- ✅ Shows member address (shortened)
- ✅ Rate shows as encrypted (●●●●●●)
- ✅ Status shows "Active"
- ✅ Last Paid shows "Never"
- ✅ Total Members count increases

---

### **Phase 9: Fund Treasury** *(Payroll Example)*

**Goal**: Add CVCT to organization treasury for payroll (Uses CVCT transfers)

1. Go back to `/app/wallet`
2. Use "Transfer" tab
3. Enter your organization's treasury address
4. Enter amount to transfer
5. Click "Send Confidential Transfer"
6. Approve transaction

**Expected Result**:
- ✅ CVCT transferred to treasury
- ✅ Your balance decreases
- ✅ Treasury balance increases (encrypted)

---

### **Phase 10: Run Payroll** *(Payroll Example)*

**Goal**: Execute payment to a member (Uses CVCT confidential transfers)

1. Navigate to `/app/org/members`
2. Find a member in the table
3. Click the "..." menu (MoreHorizontal icon)
4. Click "Run Payroll"
5. Approve transaction

**What happens**:
- Program calculates payment using encrypted rate
- CVCT transferred from treasury to member (encrypted)
- Member's `lastPaid` timestamp updated
- All operations happen on encrypted values (FHE)

**Expected Result**:
- ✅ Transaction succeeds
- ✅ Member's "Last Paid" updates to current date
- ✅ Treasury balance decreases (encrypted)
- ✅ Member balance increases (encrypted)

---

### **Phase 11: Verify Member Payment** *(Payroll Example)*

**Goal**: Member checks their payment (Uses CVCT balance decryption)

1. **Switch to member wallet** (if testing with multiple wallets)
2. Navigate to `/app/wallet`
3. Initialize CVCT account (if not done)
4. View encrypted balance
5. Click "Decrypt Balance"
6. Verify payment received

**Expected Result**:
- ✅ Member sees their CVCT balance
- ✅ Can decrypt and view amount
- ✅ Amount matches the encrypted rate

---

## 🔍 Testing Checklist

### **Basic Flow**
- [ ] Connect wallet to localhost
- [ ] Initialize CVCT mint
- [ ] Initialize CVCT account
- [ ] Deposit SPL tokens
- [ ] Decrypt balance
- [ ] Create organization
- [ ] Create payroll
- [ ] Add member
- [ ] Fund treasury
- [ ] Run payroll for member

### **Edge Cases**
- [ ] Try to initialize CVCT mint twice (should fail)
- [ ] Try to add member without payroll (should show error)
- [ ] Try to run payroll with insufficient treasury funds
- [ ] Try to decrypt balance from wrong wallet (should fail)
- [ ] Pause and resume payroll
- [ ] Set and remove operator

### **UI/UX**
- [ ] Loading states show correctly
- [ ] Error messages are clear
- [ ] Success toasts appear
- [ ] Member list refreshes after adding
- [ ] Stats update correctly (total/active members)
- [ ] Encrypted values show as ●●●●●●
- [ ] Decrypted values format correctly

---

## 🐛 Common Issues & Solutions

### **Issue: "Transaction failed"**
**Solutions**:
- Check you have enough SOL for transaction fees
- Verify program is running on localhost
- Check RPC endpoint is http://127.0.0.1:8899
- Look at browser console for detailed error

### **Issue: "Account not found"**
**Solutions**:
- Make sure you initialized the account first
- Verify you're on the correct network (localhost)
- Check the PDA derivation is correct

### **Issue: "Decryption failed"**
**Solutions**:
- Verify Inco Lightning program is accessible
- Check you're the account owner
- Try refreshing and decrypting again
- Check browser console for Inco SDK errors

### **Issue: "Member not showing in list"**
**Solutions**:
- Click the "Refresh" button
- Check browser console for discovery errors
- Verify the member was actually added (check transaction)
- Make sure payroll exists

### **Issue: "Cannot run payroll"**
**Solutions**:
- Verify payroll is active (not paused)
- Check treasury has sufficient balance
- Verify member is active
- Check enough time has passed since last payment

---

## 📊 What to Monitor

### **Browser Console**
Watch for:
- Transaction signatures
- Account addresses
- Error messages
- Discovery results

### **Terminal (Solana Logs)**
If running validator with logs:
```bash
solana logs --url localhost
```

Watch for:
- Program invocations
- Instruction logs
- Error codes
- Account changes

### **Network Tab**
Monitor:
- RPC calls to localhost:8899
- Inco SDK requests
- Response times

---

## 🎉 Success Criteria

You've successfully tested VeilPay when:

1. ✅ All accounts initialize correctly
2. ✅ CVCT minting and burning works
3. ✅ Encryption/decryption functions properly
4. ✅ Organization and payroll creation succeeds
5. ✅ Members can be added with encrypted rates
6. ✅ Payroll execution transfers encrypted amounts
7. ✅ Member discovery shows all added members
8. ✅ UI updates reflect on-chain state
9. ✅ No console errors during normal flow
10. ✅ All encrypted values remain confidential

---

## 🚀 Next Steps After Testing

Once basic flow works:
1. Test with multiple members
2. Test different payment intervals
3. Test operator functionality
4. Test pause/resume payroll
5. Test member update/deactivation
6. Implement transaction history display
7. Add more detailed error handling
8. Optimize member discovery performance

---

## 📝 Notes

- **Localhost Testing**: Data is ephemeral, resets when validator restarts
- **Encryption**: Uses Inco Lightning for FHE operations
- **Discovery**: Uses `getProgramAccounts` to find members
- **PDAs**: All accounts use deterministic derivation
- **Transactions**: Require SOL for fees on localhost

**Happy Testing! 🎊**
