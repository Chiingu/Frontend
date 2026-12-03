import Card from "../../Card";
import { useState } from "react";
import SplitPreview from "../../SplitPreview";
import { useProfile } from "../../../lib/profile";
import { useRules } from "../../../hooks/useRules";
import PaymentForm from "./PaymentForm/PaymentForm";

export default function TryAPaymentCard({ className }: { className?: string }) {
  const { profile } = useProfile();
  const { accountLast4 } = profile;
  const { flatRules } = useRules();
  const [amount, setAmount] = useState("10000");
  const MAX_PAYMENT = 10_000_000;
  const value = Math.min(Math.max(0, Number(amount) || 0), MAX_PAYMENT);

  return (
    <Card
      className={`grid gap-6 p-6 sm:grid-cols-2 sm:gap-8 sm:p-8 ${className}`}
    >
      <PaymentForm
        amount={amount}
        onAmountChange={setAmount}
        accountLast4={accountLast4}
      />
      <div className="rounded-2xl bg-sand-light p-4 ring-1 ring-line/60 sm:p-5">
        <SplitPreview amount={value} rules={flatRules} />
      </div>
    </Card>
  );
}
