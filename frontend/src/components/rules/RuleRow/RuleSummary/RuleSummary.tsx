import { describeRule, type RuleView } from "../../../../lib/rules";

type RuleSummaryProps = {
  rule: RuleView;
};

export default function RuleSummary({ rule }: RuleSummaryProps) {
  return (
    <div className="min-w-0">
      <p className="text-sm font-semibold text-ink">
        <span className="text-muted">#{rule.index}</span> {rule.name}
      </p>
      <p className="mt-1 text-sm leading-relaxed text-muted">
        {describeRule(rule)}
      </p>
    </div>
  );
}
