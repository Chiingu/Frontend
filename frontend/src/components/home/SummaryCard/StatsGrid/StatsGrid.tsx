import StatBox from "./StatBox";
import { setAsideIds, sumOf } from "../../../../lib/balances";
import { useWallets } from "../../../../hooks/useWallets";
import type { EnvelopeId } from "../../../../lib/envelopes";

export default function StatsGrid() {
  const { wallets, loading, error } = useWallets();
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

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      <div className="col-span-2 rounded-2xl bg-accent/10 p-4 sm:col-span-1">
        <StatBox
          label="Free to spend"
          value={balances.free}
          hint="Yours to use right now"
        />
      </div>

      <div className="rounded-2xl bg-sand-light p-4 ring-1 ring-line/60">
        <StatBox
          label="Set aside"
          value={sumOf(balances, setAsideIds)}
          hint="Reserved in Rent, Tax and Savings"
        />
      </div>

      <div className="rounded-2xl bg-sand-light p-4 ring-1 ring-line/60">
        <StatBox
          label="Total"
          value={sumOf(balances)}
          hint="Everything in your 5 envelopes"
        />
      </div>
    </div>
  );
}
