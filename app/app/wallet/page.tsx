"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { WalletConnectPrompt } from "@/components/wallet/WalletConnectPrompt";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Wallet,
  ArrowDownToLine,
  ArrowUpFromLine,
  Send,
  Shield,
  Plus,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Loader2,
  Eye,
  EyeOff,
  Coins,
  Info,
  Sparkles,
} from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { PublicKey } from "@solana/web3.js";
import {
  useCvctMint,
  useCvctAccount,
  useCvctOperations,
  useBalanceDecryption,
  useSolBalance,
  useTestFaucet,
} from "@/lib/solana/hooks";
import { encryptAmount } from "@/lib/solana/encryption";

export default function WalletPage() {
  const { connected, publicKey } = useWallet();
  const [depositAmount, setDepositAmount] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [transferAmount, setTransferAmount] = useState("");
  const [recipientAddress, setRecipientAddress] = useState("");
  const [backingMintAddress, setBackingMintAddress] = useState("");
  const [customCvctMint, setCustomCvctMint] = useState("");
  const [useCustomMint, setUseCustomMint] = useState(false);

  // Get user's test faucet state
  const { mintAddress: testMintAddress, mintExists: testMintExists } = useTestFaucet();

  // Use the CVCT hooks
  const {
    cvctMint,
    cvctMintAddress,
    exists: cvctMintExists,
    loading: cvctMintLoading,
    refetch: refetchCvctMint,
    initialize: initializeCvctMint,
    initializing: initializingMint,
  } = useCvctMint();

  // Determine which mint to use for the account (Memoized to prevent infinite loops)
  const effectiveCvctMint = useMemo(() => {
    if (useCustomMint && customCvctMint) {
      try {
        return new PublicKey(customCvctMint);
      } catch {
        return null;
      }
    }
    return cvctMintAddress;
  }, [useCustomMint, customCvctMint, cvctMintAddress]);

  const {
    cvctAccount,
    cvctAccountAddress,
    exists: cvctAccountExists,
    loading: cvctAccountLoading,
    initialize: initializeCvctAccount,
    initializing: initializingAccount,
    refetch: refetchCvctAccount,
  } = useCvctAccount(effectiveCvctMint);

  const {
    deposit,
    withdraw,
    transfer,
    depositing,
    withdrawing,
    transferring,
  } = useCvctOperations();

  // Balance decryption hook
  const {
    formattedBalance,
    isDecrypted,
    decrypting,
    decrypt: decryptBalance,
    clear: clearDecryption,
    error: decryptError,
  } = useBalanceDecryption(cvctAccount, cvctMint?.decimals || 6);

  // SOL balance hook
  const {
    formattedBalance: solBalance,
    loading: solLoading,
    refetch: refetchSol,
  } = useSolBalance();

  // Prefill backing mint address when user's test mint exists
  useEffect(() => {
    if (testMintExists && testMintAddress) {
      // Always prefill with the test mint address when it exists
      setBackingMintAddress((current) => {
        // Only update if empty or if it's a different address
        if (!current || current !== testMintAddress) {
          return testMintAddress;
        }
        return current;
      });
    }
  }, [testMintExists, testMintAddress]);

  const handleInitializeMint = async () => {
    if (!backingMintAddress) return;
    try {
      const backingMint = new PublicKey(backingMintAddress);
      await initializeCvctMint(backingMint);
      setBackingMintAddress("");
    } catch {
      // Invalid address
    }
  };

  const handleInitializeAccount = async () => {
    if (!effectiveCvctMint) return;
    await initializeCvctAccount(effectiveCvctMint);
  };

  const handleDeposit = async () => {
    if (!effectiveCvctMint || !depositAmount) return;
    const amount = parseFloat(depositAmount);
    if (isNaN(amount) || amount <= 0) return;

    // Convert to smallest unit
    const amountInSmallestUnit = Math.floor(amount * Math.pow(10, cvctMint?.decimals || 6));
    await deposit(amountInSmallestUnit, effectiveCvctMint!, cvctMint?.backingMint || effectiveCvctMint!); 
    setDepositAmount("");
    // Refresh account to show updated balance
    refetchCvctAccount();
    clearDecryption();
  };

  const handleWithdraw = async () => {
    if (!effectiveCvctMint || !withdrawAmount) return;
    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount <= 0) return;

    const amountInSmallestUnit = Math.floor(amount * Math.pow(10, cvctMint?.decimals || 6));
    await withdraw(amountInSmallestUnit, effectiveCvctMint!, cvctMint?.backingMint || effectiveCvctMint!); 
    setWithdrawAmount("");
    // Refresh account to show updated balance
    refetchCvctAccount();
    clearDecryption();
  };

  const handleTransfer = async () => {
    if (!effectiveCvctMint || !recipientAddress || !transferAmount) return;
    
    const amount = parseFloat(transferAmount);
    if (isNaN(amount) || amount <= 0) return;

    try {
      const recipient = new PublicKey(recipientAddress);
      
      // Encrypt the amount using Inco SDK
      const { ciphertextBytes } = await encryptAmount(
        amount,
        cvctMint?.decimals || 6
      );
      
      const plaintextAmount = Math.floor(amount * Math.pow(10, cvctMint?.decimals || 6));
      await transfer(plaintextAmount, recipient, effectiveCvctMint!, ciphertextBytes);
      setTransferAmount("");
      setRecipientAddress("");
      // Refresh account to show updated balance
      refetchCvctAccount();
      clearDecryption();
    } catch {
      // Invalid address or encryption failed
    }
  };

  const handleRefresh = () => {
    refetchCvctMint();
    refetchCvctAccount();
    refetchSol();
    clearDecryption();
  };

  const handleDecryptBalance = () => {
    if (isDecrypted) {
      clearDecryption();
    } else {
      decryptBalance();
    }
  };

  if (!connected) {
    return (
      <WalletConnectPrompt
        description="Connect your Solana wallet to manage your CVCT tokens."
        icon={Wallet}
      />
    );
  }

  const isLoading = cvctMintLoading || cvctAccountLoading;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">CVCT Wallet</h1>
          <p className="text-muted-foreground mt-1">
            Manage your confidential value tokens
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isLoading}>
          <RefreshCw className={`size-4 ${isLoading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* SOL Balance Card */}
        <Card>
          <CardContent>
            <div className="flex items-center justify-between mb-4">
              <span className="text-muted-foreground text-sm font-medium">
                SOL Balance
              </span>
              <Coins className="size-5 text-muted-foreground" />
            </div>
            <div className="text-4xl font-bold mb-2">
              {solLoading ? (
                <Loader2 className="size-8 animate-spin" />
              ) : (
                <span>{solBalance} <span className="text-lg text-muted-foreground font-normal">SOL</span></span>
              )}
            </div>
            <p className="text-muted-foreground text-sm">
              Native Solana balance
            </p>
          </CardContent>
        </Card>
        <Card className="bg-primary text-primary-foreground border-0">
          <CardContent>
            <div className="flex items-center justify-between mb-4">
              <span className="text-primary-foreground/70 text-sm font-medium">
                CVCT Balance
              </span>
              <Shield className="size-5 text-primary-foreground/50" />
            </div>
            <div className="text-4xl font-bold mb-2">
              {cvctAccountExists ? (
                isDecrypted ? (
                  <span>{formattedBalance}</span>
                ) : (
                  <span className="opacity-50">●●●●●●</span>
                )
              ) : (
                <span className="text-2xl opacity-50">No Account</span>
              )}
            </div>
            <p className="text-primary-foreground/60 text-sm">
              {cvctAccountExists 
                ? isDecrypted 
                  ? "Decrypted balance shown"
                  : "Encrypted balance • Decryption required"
                : "Initialize account to view balance"
              }
            </p>
            {cvctAccountExists && (
              <Button
                variant="secondary"
                size="sm"
                className="mt-4"
                onClick={handleDecryptBalance}
                disabled={decrypting}
              >
                {decrypting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : isDecrypted ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
                {isDecrypted ? "Hide Balance" : "Decrypt Balance"}
              </Button>
            )}
            {decryptError && (
              <p className="text-destructive-foreground text-xs mt-2">
                {decryptError}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <div className="flex items-center justify-between mb-4">
              <span className="text-muted-foreground text-sm font-medium">
                CVCT Mint
              </span>
              <Badge variant={cvctMintExists ? "default" : "outline"}>
                {cvctMintExists ? "Active" : "Not Found"}
              </Badge>
            </div>
            {cvctMintExists && cvctMint ? (
              <>
                <div className="text-sm font-mono text-muted-foreground mb-2 truncate">
                  {cvctMintAddress?.toBase58().slice(0, 20)}...
                </div>
                <p className="text-muted-foreground text-sm">
                  Decimals: {cvctMint.decimals}
                </p>
              </>
            ) : (
              <p className="text-muted-foreground text-sm">
                No CVCT mint found for your wallet
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Gentle Reminder - Show when mint or account is missing */}
      {(!cvctMintExists || !cvctAccountExists) && (
        <Card className="border-blue-500/30 bg-blue-500/5">
          <CardContent>
            <div className="flex items-start gap-4">
              <div className="size-10 rounded-full bg-blue-500/20 flex items-center justify-center shrink-0">
                <Info className="size-5 text-blue-600" />
              </div>
              <div className="space-y-2">
                <p className="font-medium text-blue-900 dark:text-blue-100">
                  Setup Reminder
                </p>
                <p className="text-sm text-blue-700 dark:text-blue-200">
                  {!cvctMintExists && !cvctAccountExists 
                    ? "To start using CVCT tokens, you need to first create a CVCT Mint, then initialize your CVCT Account. Complete both steps below to enable deposits, withdrawals, and confidential transfers."
                    : !cvctMintExists
                    ? "You need to create a CVCT Mint before you can initialize your CVCT Account. Use the form below to get started."
                    : "Your CVCT Mint is ready! Now initialize your CVCT Account below to start using confidential tokens."
                  }
                </p>
                <div className="flex items-center gap-4 mt-3 text-xs">
                  <div className="flex items-center gap-1.5">
                    {cvctMintExists ? (
                      <CheckCircle className="size-3.5 text-green-600" />
                    ) : (
                      <div className="size-3.5 rounded-full border-2 border-blue-400" />
                    )}
                    <span className={cvctMintExists ? "text-green-700 dark:text-green-300" : "text-blue-700 dark:text-blue-300"}>
                      CVCT Mint
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {cvctAccountExists ? (
                      <CheckCircle className="size-3.5 text-green-600" />
                    ) : (
                      <div className="size-3.5 rounded-full border-2 border-blue-400" />
                    )}
                    <span className={cvctAccountExists ? "text-green-700 dark:text-green-300" : "text-blue-700 dark:text-blue-300"}>
                      CVCT Account
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* CVCT Mint Creation */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="size-5" />
                CVCT Mint
              </CardTitle>
              <CardDescription>Create or view your confidential value token mint</CardDescription>
            </div>
            {cvctMintExists && (
              <Badge variant="default" className="bg-green-600">
                <CheckCircle className="size-3 mr-1" />
                Active
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {cvctMintExists && cvctMint ? (
            <div className="flex items-center gap-4 p-4 rounded-lg bg-green-500/10 border border-green-500/20">
              <div className="size-10 rounded-full bg-green-500/20 flex items-center justify-center">
                <CheckCircle className="size-5 text-green-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-green-900 dark:text-green-100">
                  CVCT Mint Active
                </p>
                <p className="text-sm text-green-700 dark:text-green-200 font-mono truncate">
                  {cvctMintAddress?.toBase58()}
                </p>
                <div className="flex items-center gap-4 mt-1 text-xs text-green-600 dark:text-green-300">
                  <span>Decimals: {cvctMint.decimals}</span>
                  <span>Backing: {cvctMint.backingMint.toBase58().slice(0, 8)}...</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
                <div className="size-10 rounded-full bg-amber-500/20 flex items-center justify-center">
                  <AlertCircle className="size-5 text-amber-600" />
                </div>
                <div>
                  <p className="font-medium text-amber-900 dark:text-amber-100">
                    No CVCT Mint Found
                  </p>
                  <p className="text-sm text-amber-700 dark:text-amber-200">
                    Create a CVCT Mint to enable confidential token operations
                  </p>
                </div>
              </div>
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="backing-mint">Backing SPL Token Mint Address</Label>
                  <Input
                    id="backing-mint"
                    type="text"
                    placeholder="Enter SPL token mint address (e.g., USDC, BONK)..."
                    className="font-mono text-sm"
                    value={backingMintAddress}
                    onChange={(e) => setBackingMintAddress(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    {testMintExists 
                      ? "Prefilled with your VPT test token mint. You can change this to any SPL token mint address."
                      : "Create your test mint in the sidebar faucet first, and it will auto-fill here."}
                  </p>
                </div>
                <Button 
                  className="w-full" 
                  onClick={handleInitializeMint}
                  disabled={initializingMint || !backingMintAddress}
                >
                  {initializingMint ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Plus className="size-4" />
                  )}
                  Create CVCT Mint
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* CVCT Account Status */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Wallet className="size-5" />
                CVCT Account
              </CardTitle>
              <CardDescription>Your confidential token account for holding encrypted balances</CardDescription>
            </div>
            {!cvctAccountExists && cvctMintExists && (
              <Button 
                size="sm" 
                onClick={handleInitializeAccount}
                disabled={initializingAccount}
              >
                {initializingAccount ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Plus className="size-4" />
                )}
                Initialize Account
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {cvctAccountExists ? (
            <div className="flex items-center gap-4 p-4 rounded-lg bg-green-500/10 border border-green-500/20">
              <div className="size-10 rounded-full bg-green-500/20 flex items-center justify-center">
                <CheckCircle className="size-5 text-green-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-green-900 dark:text-green-100">
                  CVCT Account Active
                </p>
                <p className="text-sm text-green-700 dark:text-green-200 font-mono truncate">
                  {cvctAccountAddress?.toBase58()}
                </p>
                <p className="text-[10px] text-green-600/70 mt-1 font-mono">
                  Mint: {effectiveCvctMint?.toBase58()}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
                <div className="size-10 rounded-full bg-amber-500/20 flex items-center justify-center">
                  <AlertCircle className="size-5 text-amber-600" />
                </div>
                <div className="flex-1 text-sm">
                  <p className="font-medium text-amber-900 dark:text-amber-100">
                    No CVCT Account Found
                  </p>
                  <p className="text-amber-700 dark:text-amber-200">
                    {effectiveCvctMint 
                      ? `Ready to initialize account for ${useCustomMint ? "external" : "your"} mint.`
                      : "Provide a CVCT Mint address below or create your own above."
                    }
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="custom-mint">
                    {useCustomMint ? "External CVCT Mint" : "CVCT Mint Selection"}
                  </Label>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-7 text-[10px] uppercase tracking-wider font-bold"
                    onClick={() => {
                      const next = !useCustomMint;
                      setUseCustomMint(next);
                      if (!next) setCustomCvctMint("");
                    }}
                  >
                    {useCustomMint ? (cvctMintExists ? "Use My Mint" : "Cancel") : "Join External Mint"}
                  </Button>
                </div>
                
                {useCustomMint ? (
                  <div className="space-y-2 animate-in fade-in slide-in-from-top-1">
                    <Input
                      id="custom-mint"
                      placeholder="Enter CVCT Mint Address..."
                      className="font-mono text-sm"
                      value={customCvctMint}
                      onChange={(e) => setCustomCvctMint(e.target.value)}
                    />
                    <p className="text-[10px] text-muted-foreground italic">
                      Ask your administrator for the CVCT Mint address if you are joining an existing organization.
                    </p>
                  </div>
                ) : cvctMintExists ? (
                  <div className="p-3 rounded-md bg-muted/50 border border-border text-xs font-mono truncate">
                    {cvctMintAddress?.toBase58()}
                  </div>
                ) : null}

                <Button 
                  className="w-full" 
                  onClick={handleInitializeAccount}
                  disabled={initializingAccount || !effectiveCvctMint}
                >
                  {initializingAccount ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Plus className="size-4" />
                  )}
                  {useCustomMint ? "Initialize External Account" : "Initialize My CVCT Account"}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Actions Tabs */}
      <Card>
        <CardHeader>
          <CardTitle>Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="deposit" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-6">
              <TabsTrigger value="deposit" className="gap-2">
                <ArrowDownToLine className="size-4" />
                Deposit
              </TabsTrigger>
              <TabsTrigger value="withdraw" className="gap-2">
                <ArrowUpFromLine className="size-4" />
                Withdraw
              </TabsTrigger>
              <TabsTrigger value="transfer" className="gap-2">
                <Send className="size-4" />
                Transfer
              </TabsTrigger>
            </TabsList>

            <TabsContent value="deposit" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="deposit-amount">Amount (SPL Tokens)</Label>
                <Input
                  id="deposit-amount"
                  type="number"
                  placeholder="0.00"
                  className="text-lg h-12"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                />
              </div>
              <p className="text-sm text-muted-foreground">
                Mint CVCT by depositing SPL tokens. Balance is fully encrypted.
              </p>
              <Button 
                className="w-full" 
                size="lg" 
                disabled={!cvctAccountExists || depositing || !depositAmount}
                onClick={handleDeposit}
              >
                {depositing ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <ArrowDownToLine className="size-4" />
                )}
                Deposit & Mint CVCT
              </Button>
            </TabsContent>

            <TabsContent value="withdraw" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="withdraw-amount">Amount (CVCT)</Label>
                <Input
                  id="withdraw-amount"
                  type="number"
                  placeholder="0.00"
                  className="text-lg h-12"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                />
              </div>
              <p className="text-sm text-muted-foreground">
                Burn CVCT and withdraw SPL tokens. Privacy preserved throughout.
              </p>
              <Button 
                className="w-full" 
                size="lg" 
                disabled={!cvctAccountExists || withdrawing || !withdrawAmount}
                onClick={handleWithdraw}
              >
                {withdrawing ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <ArrowUpFromLine className="size-4" />
                )}
                Burn & Withdraw
              </Button>
            </TabsContent>

            <TabsContent value="transfer" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="recipient">Recipient Address</Label>
                <Input
                  id="recipient"
                  type="text"
                  placeholder="Enter Solana address..."
                  className="font-mono text-sm"
                  value={recipientAddress}
                  onChange={(e) => setRecipientAddress(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="transfer-amount">Amount (CVCT)</Label>
                <Input
                  id="transfer-amount"
                  type="number"
                  placeholder="0.00"
                  className="text-lg h-12"
                  value={transferAmount}
                  onChange={(e) => setTransferAmount(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2 p-3 rounded-lg bg-muted">
                <Shield className="size-4 text-primary" />
                <p className="text-sm text-muted-foreground">
                  Send confidential transfers with encrypted amounts using FHE.
                </p>
              </div>
              <Button 
                className="w-full" 
                size="lg" 
                disabled={!cvctAccountExists || transferring || !transferAmount || !recipientAddress}
                onClick={handleTransfer}
              >
                {transferring ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Send className="size-4" />
                )}
                Send Confidential Transfer
              </Button>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
