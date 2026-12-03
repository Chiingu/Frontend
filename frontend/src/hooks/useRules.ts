import { useEffect, useState } from "react";
import { fetchRules, mapRulesToFlat } from "../services/walletService";
import type { RuleOut } from "../services/types";
import type { Rules } from "../lib/profile";

export function useRules() {
  const [rules, setRules] = useState<RuleOut[]>([]);
  const [flatRules, setFlatRules] = useState<Rules>({
    rentAmount: 0,
    taxPercentage: 0,
    savingsPercentage: 0,
    savingsLimit: 0,
    spendPercentage: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await fetchRules();
        setRules(data);
        setFlatRules(mapRulesToFlat(data));
      } catch (error) {
        setError(error instanceof Error ? error.message : "Failed to load");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);
  return { rules, flatRules, loading, error };
}
