import type { Balances } from "./balances";
import type { Rules } from "./profile";

const cents = (value: number) => Math.round(value * 100) / 100;

/**
 * Estimates how one incoming payment is split, running the rules top to bottom:
 * 1. Rent     fills up to the rent amount (minus what it already holds)
 * 2. Tax      takes its percentage of what's left
 * 3. Savings  takes its percentage of what's left, without going over the limit
 * 4. Free to spend takes its percentage of what's left
 * 5. Main     catches everything the rules above don't take
 *
 * A preview only: the real split will happen on the backend when a payment arrives.
 */
export function splitPayment(amount: number, rules: Rules, current: Balances): Balances {
  let left = cents(Math.max(0, amount));

  const take = (wanted: number) => {
    const taken = cents(Math.min(left, Math.max(0, wanted)));
    left = cents(left - taken);
    return taken;
  };

  const rent = take(rules.rentAmount - current.rent);
  const tax = take((left * rules.taxPercentage) / 100);
  const savings = take(
    Math.min((left * rules.savingsPercentage) / 100, rules.savingsLimit - current.savings),
  );
  const free = take((left * rules.spendPercentage) / 100);

  return { rent, tax, savings, free, main: left };
}
