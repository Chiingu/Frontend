import { apiFetch } from "./api";
import type { WalletOut, RuleOut, TransactionOut } from "./types";

export const fetchWallets = () => apiFetch<WalletOut[]>("/api/wallets/");
export const fetchRules = () => apiFetch<RuleOut[]>("/api/rules/");
export const fetchTransactions = () =>
  apiFetch<TransactionOut[]>("/api/transactions/");

import type { Rules } from "../lib/profile";

export function mapRulesToFlat(rules: RuleOut[]): Rules {
  const flat: Rules = {
    rentAmount: 0,
    taxPercentage: 0,
    savingsPercentage: 0,
    savingsLimit: 0,
    spendPercentage: 0,
  };

  for (const rule of rules) {
    if (rule.target_wallet === "rent") flat.rentAmount = rule.fixed_amount;
    else if (rule.target_wallet === "tax")
      flat.taxPercentage = rule.percentage;
    else if (rule.target_wallet === "savings") {
      flat.savingsPercentage = rule.percentage;
      flat.savingsLimit = rule.condition_value;
    } else if (rule.target_wallet === "free")
      flat.spendPercentage = rule.percentage;
  }

  return flat;
}
