import { useEffect, useState } from "react";
import { fetchTransactions } from "../services/walletService";
import type { TransactionOut } from "../services/types";

export function useTransactions() {
  const [transactions, setTransactions] = useState<TransactionOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await fetchTransactions();
        setTransactions(data);
      } catch (error) {
        setError(error instanceof Error ? error.message : "Failed to load");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return { transactions, loading, error };
}
