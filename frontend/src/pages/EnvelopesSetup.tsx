import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Home, Landmark, PiggyBank, ShoppingBag, Wallet } from "lucide-react";
import Button from "../components/Button";
import Highlights from "../components/Highlights";
import Input from "../components/Input";
import TextLink from "../components/TextLink";
import { formatAmount } from "../lib/format";
import { useProfile } from "../lib/profile";
import { splitPayment } from "../lib/split";
import { apiFetch } from "../services/api";

const highlights = [
  {
    Icon: Home,
    title: "Rent",
    text: "Set aside first until your monthly target is covered.",
  },
  {
    Icon: Landmark,
    title: "Tax",
    text: "Held automatically after rent on every incoming payment.",
  },
  {
    Icon: PiggyBank,
    title: "Savings",
    text: "Builds your reserve up to your monthly cap.",
  },
  {
    Icon: ShoppingBag,
    title: "Free to spend",
    text: "Available for everyday spending after Rent, Tax, and Savings.",
  },
  {
    Icon: Wallet,
    title: "Main",
    text: "Catches anything your rules do not allocate.",
  },
];

const EMPTY_BALANCES = { rent: 0, tax: 0, savings: 0, free: 0, main: 0 };

export default function EnvelopesSetup() {
  const navigate = useNavigate();
  const { updateProfile } = useProfile();

  const [rentAmount, setRentAmount] = useState("3500");
  const [taxPercentage, setTaxPercentage] = useState("15");
  const [savingsPercentage, setSavingsPercentage] = useState("15");
  const [savingsLimit, setSavingsLimit] = useState("10000");
  const [freePercentage, setFreePercentage] = useState("100");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const rules = {
    rentAmount: Number(rentAmount) || 0,
    taxPercentage: Number(taxPercentage) || 0,
    savingsPercentage: Number(savingsPercentage) || 0,
    savingsLimit: Number(savingsLimit) || 0,
    spendPercentage: Number(freePercentage) || 0,
  };

  const preview = splitPayment(10000, rules, EMPTY_BALANCES);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await apiFetch("/api/rules/onboarding", {
        method: "PATCH",
        body: JSON.stringify({
          rent_amount: rules.rentAmount,
          tax_percent: rules.taxPercentage,
          savings_percent: rules.savingsPercentage,
          savings_cap: rules.savingsLimit,
          free_percent: rules.spendPercentage,
        }),
      });

      updateProfile({ rules });
      navigate("/home", { replace: true });
    } catch (err) {
      setError(err?.message || "Failed to save rules");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex flex-col items-center justify-center gap-8 px-4 py-8 md:flex-row md:gap-20">
      <div className="max-w-md text-center md:text-left">
        <h1 className="text-3xl font-bold md:text-4xl">Five envelopes, your rules</h1>
        <p className="mt-2 text-muted">
          Rules run from top to bottom on every payment. Adjust the starter
          numbers now or change them any time later.
        </p>
        <Highlights items={highlights} />
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex w-full max-w-md flex-col gap-5 rounded-2xl border border-white bg-white/70 p-6 shadow-lg"
      >
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Home className="size-6 rounded-lg bg-blue-100 p-1 text-blue-600" aria-hidden />
              <h2 className="text-sm font-semibold">Rent</h2>
            </div>
            <span className="text-xs text-muted">Fixed amount first</span>
          </div>
          <Input
            id="rentAmount"
            name="rentAmount"
            label="Monthly amount (MAD)"
            type="number"
            required
            min={0}
            value={rentAmount}
            onChange={(e) => setRentAmount(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-2 border-t border-line pt-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Landmark className="size-6 rounded-lg bg-orange-100 p-1 text-orange-600" aria-hidden />
              <h2 className="text-sm font-semibold">Tax</h2>
            </div>
            <span className="text-xs text-muted">After rent</span>
          </div>
          <Input
            id="taxPercentage"
            name="taxPercentage"
            label="Percentage (%)"
            type="number"
            required
            min={0}
            max={100}
            value={taxPercentage}
            onChange={(e) => setTaxPercentage(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-2 border-t border-line pt-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <PiggyBank className="size-6 rounded-lg bg-green-100 p-1 text-green-600" aria-hidden />
              <h2 className="text-sm font-semibold">Savings</h2>
            </div>
            <span className="text-xs text-muted">Build your reserve</span>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <Input
              id="savingsPercentage"
              name="savingsPercentage"
              label="Percentage (%)"
              type="number"
              required
              min={0}
              max={100}
              value={savingsPercentage}
              onChange={(e) => setSavingsPercentage(e.target.value)}
            />
            <Input
              id="savingsLimit"
              name="savingsLimit"
              label="Monthly limit (MAD)"
              type="number"
              required
              min={0}
              value={savingsLimit}
              onChange={(e) => setSavingsLimit(e.target.value)}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-line pt-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShoppingBag className="size-6 rounded-lg bg-purple-100 p-1 text-purple-600" aria-hidden />
              <h2 className="text-sm font-semibold">Free to spend</h2>
            </div>
            <span className="text-xs text-muted">After savings</span>
          </div>
          <Input
            id="freePercentage"
            name="freePercentage"
            label="Percentage (%)"
            type="number"
            required
            min={0}
            max={100}
            value={freePercentage}
            onChange={(e) => setFreePercentage(e.target.value)}
          />
        </div>

        <div className="flex gap-2 rounded-xl bg-sand-light p-4 text-xs text-muted">
          <Wallet className="mt-0.5 size-4 shrink-0 text-gray-600" aria-hidden />
          <p>
            <strong className="font-semibold">Main:</strong> Everything left
            after Rent, Tax, and Savings goes to Free ({formatAmount(preview.free)} MAD
            on a 10,000 MAD payment). Anything unallocated stays in Main (
            {formatAmount(preview.main)} MAD).
          </p>
        </div>

        {error && <p className="text-xs text-red-500">{error}</p>}

        <div className="flex items-center justify-between">
          <TextLink to="/onboarding" className="text-sm">
            ← Back
          </TextLink>
          <Button type="submit" disabled={loading}>
            {loading ? "Saving…" : "Go to Home"}
          </Button>
        </div>
      </form>
    </main>
  );
}
