import { useWallets } from "../hooks/useWallets";
import PageHeader from "../components/PageHeader";
import { envelopeIds, type EnvelopeId } from "../lib/envelopes";
import SplitOrderCard from "../components/envelopes/SplitOrderCard/SplitOrderCard";
import EnvelopeStepCard from "../components/envelopes/EnvelopeStepCard/EnvelopeStepCard";
import { useRules } from "../hooks/useRules";

export default function Envelopes() {
  const { wallets, loading, error } = useWallets();
  const { flatRules, loading: rulesLoading, error: rulesError } = useRules();
  const balances: Record<EnvelopeId, number> = {
    rent: 0,
    tax: 0,
    savings: 0,
    free: 0,
    main: 0,
  };

  for (const wallet of wallets)
    if (wallet.wallet_type in balances)
      balances[wallet.wallet_type as EnvelopeId] = wallet.balance;

  if (loading) return <p className="text-sm text-muted">Loading balances…</p>;
  if (error) return <p className="text-sm text-danger">{error}</p>;
  if (rulesLoading) return <p className="text-sm text-muted">Loading rules…</p>;
  if (rulesError) return <p className="text-sm text-danger">{rulesError}</p>;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Envelopes"
        description="Your money is split across five envelopes, each with one job. Every payment runs through them in this order."
      />

      <SplitOrderCard balances={balances} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {envelopeIds.map((id, index) => (
          <EnvelopeStepCard
            key={id}
            id={id}
            step={index + 1}
            balances={balances}
            rules={flatRules}
          />
        ))}
      </div>
    </div>
  );
}
