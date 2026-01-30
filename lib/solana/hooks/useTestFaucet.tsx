"use client";

import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { toast } from "sonner";

import {
  getUserMintAddress,
  getUserMintKeypair,
  checkUserMintExists,
  buildCreateUserMintTx,
  buildMintTokensTx,
  getUserTokenBalance,
  TEST_TOKEN_CONFIG,
} from "../testFaucet";

export interface TestFaucetContextValue {
  /** User's test mint address (unique per wallet) */
  mintAddress: string | null;
  /** Whether the user's test mint exists on chain */
  mintExists: boolean;
  /** User's test token balance (formatted) */
  balance: string;
  /** Whether operations are loading */
  loading: boolean;
  /** Whether minting is in progress */
  minting: boolean;
  /** Whether creating mint is in progress */
  creatingMint: boolean;
  /** Create the user's test mint (user signs, becomes mint authority) */
  createMint: () => Promise<void>;
  /** Mint test tokens to the connected wallet (user signs as authority) */
  mintTokens: (amount?: number) => Promise<void>;
  /** Refresh balance and mint status */
  refresh: () => Promise<void>;
}

const defaultValue: TestFaucetContextValue = {
  mintAddress: null,
  mintExists: false,
  balance: "0",
  loading: false,
  minting: false,
  creatingMint: false,
  createMint: async () => {},
  mintTokens: async () => {},
  refresh: async () => {},
};

const TestFaucetContext = createContext<TestFaucetContextValue>(defaultValue);

interface TestFaucetProviderProps {
  children: ReactNode;
}

export function TestFaucetProvider({ children }: TestFaucetProviderProps): ReactNode {
  const { connection } = useConnection();
  const { publicKey, signTransaction } = useWallet();

  const [mintExists, setMintExists] = useState(false);
  const [balance, setBalance] = useState("0");
  const [loading, setLoading] = useState(false);
  const [minting, setMinting] = useState(false);
  const [creatingMint, setCreatingMint] = useState(false);

  // Get user-specific mint address
  const mintAddress = publicKey ? getUserMintAddress(publicKey).toBase58() : null;

  const refresh = useCallback(async () => {
    if (!publicKey) {
      setMintExists(false);
      setBalance("0");
      return;
    }

    setLoading(true);
    try {
      // Check if user's mint exists
      const exists = await checkUserMintExists(connection, publicKey);
      setMintExists(exists);

      // Get balance if mint exists
      if (exists) {
        const bal = await getUserTokenBalance(connection, publicKey);
        setBalance(bal.formatted);
      } else {
        setBalance("0");
      }
    } catch (err) {
      console.error("Error refreshing faucet state:", err);
    } finally {
      setLoading(false);
    }
  }, [connection, publicKey]);

  // Refresh on mount and when wallet changes
  useEffect(() => {
    refresh();
  }, [refresh]);

  const createMint = useCallback(async () => {
    if (!publicKey || !signTransaction) {
      toast.error("Please connect your wallet");
      return;
    }

    setCreatingMint(true);
    try {
      const result = await buildCreateUserMintTx(publicKey, connection);
      
      if (!result) {
        toast.info("Your test mint already exists!");
        await refresh();
        return;
      }

      const { tx, mintKeypair } = result;

      const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash("confirmed");
      tx.recentBlockhash = blockhash;
      tx.feePayer = publicKey;

      // Sign with the mint keypair first (required for account creation)
      tx.partialSign(mintKeypair);

      // Then get user signature (they're the payer AND become the mint authority)
      const signed = await signTransaction(tx);
      const signature = await connection.sendRawTransaction(signed.serialize());

      await connection.confirmTransaction(
        { signature, blockhash, lastValidBlockHeight },
        "confirmed"
      );

      toast.success("Test mint created! You are now the mint authority.");
      await refresh();
    } catch (err) {
      console.error("Error creating test mint:", err);
      toast.error(err instanceof Error ? err.message : "Failed to create test mint");
    } finally {
      setCreatingMint(false);
    }
  }, [connection, publicKey, signTransaction, refresh]);

  const mintTokens = useCallback(async (amount?: number) => {
    if (!publicKey || !signTransaction) {
      toast.error("Please connect your wallet");
      return;
    }

    if (!mintExists) {
      toast.error("Create your test mint first!");
      return;
    }

    setMinting(true);
    try {
      const mintAmount = amount || TEST_TOKEN_CONFIG.defaultMintAmount;
      const tx = await buildMintTokensTx(publicKey, connection, mintAmount);

      const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash("confirmed");
      tx.recentBlockhash = blockhash;
      tx.feePayer = publicKey;

      // User signs (they are the mint authority)
      const signed = await signTransaction(tx);
      const signature = await connection.sendRawTransaction(signed.serialize());

      await connection.confirmTransaction(
        { signature, blockhash, lastValidBlockHeight },
        "confirmed"
      );

      const tokenAmount = mintAmount / Math.pow(10, TEST_TOKEN_CONFIG.decimals);
      toast.success(`Minted ${tokenAmount} ${TEST_TOKEN_CONFIG.symbol} tokens!`);
      await refresh();
    } catch (err) {
      console.error("Error minting tokens:", err);
      toast.error(err instanceof Error ? err.message : "Failed to mint tokens");
    } finally {
      setMinting(false);
    }
  }, [connection, publicKey, signTransaction, mintExists, refresh]);

  const value: TestFaucetContextValue = {
    mintAddress,
    mintExists,
    balance,
    loading,
    minting,
    creatingMint,
    createMint,
    mintTokens,
    refresh,
  };

  return (
    <TestFaucetContext.Provider value={value}>
      {children}
    </TestFaucetContext.Provider>
  );
}

export function useTestFaucet(): TestFaucetContextValue {
  const context = useContext(TestFaucetContext);
  return context;
}

// Re-export the type for convenience  
export type { TestFaucetContextValue as UseTestFaucetResult };
