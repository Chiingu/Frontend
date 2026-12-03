import Input from "../../../Input";
import PresetChips from "./PresetChips";

type PaymentFormProps = {
  amount: string;
  onAmountChange: (value: string) => void;
  accountLast4: string;
}

export default function PaymentForm({
  amount,
  onAmountChange,
  accountLast4,
}: PaymentFormProps) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-ink">
          Try a payment
        </h2>
        <p className="mt-1 text-sm text-muted">
          {accountLast4
            ? `When a client pays into •••• ${accountLast4}, your rules split it like this.`
            : "See how your rules would split a client payment."}
        </p>
      </div>

      <Input
        id="previewAmount"
        label="Payment amount (MAD)"
        type="number"
        inputMode="decimal"
        min={0}
        step="0.01"
        value={amount}
        onChange={(event) => onAmountChange(event.target.value)}
      />

      <PresetChips
        selectedValue={Number(amount) || 0}
        onSelect={onAmountChange}
      />

      <p className="mt-auto text-xs leading-relaxed text-muted">
        An estimate based on your current rules and balances. The real split
        happens when a payment arrives.
      </p>
    </div>
  );
}
