export type WalletOut = {
  id: string;
  wallet_type: string;
  balance: number;
};

export type RuleOut = {
  id: string;
  name: string;
  rule_type: string;
  target_wallet: string;
  priority: number;
  fixed_amount: number;
  percentage: number;
  condition_field: string;
  condition_operator: string;
  condition_value: number;
};

export type TransactionOut = {
  id: string;
  reference: string;
  amount: number;
  status: string;
};

export type UserOut = {
  id: string;
  full_name: string;
  email: string;
  bank_account_id: string;
};
