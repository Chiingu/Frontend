import { Balances, sumOf } from "../../../lib/balances";
import { envelopes, type EnvelopeId } from "../../../lib/envelopes";
import { Rules } from "../../../lib/profile";
import Card from "../../Card";
import StepHeader from "./StepHeader/StepHeader";
import BalanceBox from "./BalanceBox/BalanceBox";
import TargetZone from "./TargetZone/TargetZone";

type EnvelopeStepCardProps = {
  id: EnvelopeId;
  step: number;
  balances: Balances;
  rules: Rules;
};

export default function EnvelopeStepCard({
  id,
  step,
  balances,
  rules,
}: EnvelopeStepCardProps) {
  const envelope = envelopes[id];
  const balance = balances[id];
  const total = sumOf(balances);
  const share = total > 0 ? Math.round((balance / total) * 100) : 0;
  const target = envelope.target?.(rules);

  return (
    <Card className="flex flex-col gap-4 p-5 sm:p-6">
      <StepHeader envelope={envelope} step={step} />

      <p className="text-sm  text-muted">{envelope.purpose}</p>

      <BalanceBox balance={balance} share={share} />

      <div className="flex flex-col gap-1">
        <p className="text-xs font-medium text-muted">How it fills</p>
        <p className="text-sm text-muted">{envelope.describe(rules)}</p>
      </div>

      {target !== undefined && (
        <TargetZone envelope={envelope} balance={balance} target={target} />
      )}
    </Card>
  );
}
