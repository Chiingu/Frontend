import { useEffect, useState } from "react";
import type { WalletOut } from "../services/types";
import { fetchWallets } from "../services/walletService";

export function useWallets() {
  const [wallets, setWallets] = useState<WalletOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await fetchWallets();
        setWallets(data);
      } catch (error) {
        setError(error instanceof Error ? error.message : "Failed to load");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return { wallets, loading, error };
}
