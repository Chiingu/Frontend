import {
  Home,
  Landmark,
  PiggyBank,
  ShoppingBag,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { formatAmount } from "./format";
import type { Rules } from "./profile";

export type EnvelopeId = "rent" | "tax" | "savings" | "free" | "main"; // spend need to be replace with free as the backend

export interface Envelope {
  name: string;
  /** What the envelope is for, in one sentence. */
  purpose: string;
  /** What the envelope receives, based on the user's current rules. */
  describe: (rules: Rules) => string;
  /** Short name of the rule type, shown as a tag. */
  rule: string;
  /** Amount the envelope fills up to, if it has one (shown as a progress bar). */
  target?: (rules: Rules) => number;
  icon: LucideIcon;
  /** Background + foreground classes for the icon badge. */
  tone: string;
  /** Solid colour for this envelope's segment in a SplitBar. */
  bar: string;
}

/** The five default envelopes, in the order the rules run. */
export const envelopes: Record<EnvelopeId, Envelope> = {
  rent: {
    name: "Rent",
    purpose: "Keeps your rent covered before anything else is spent.",
    describe: (rules) =>
      `Covers your ${formatAmount(rules.rentAmount)} rent first`,
    rule: "Fixed amount",
    target: (rules) => rules.rentAmount,
    icon: Home,
    tone: "bg-blue-100 text-blue-600",
    bar: "bg-blue-500",
  },
  tax: {
    name: "Tax",
    purpose:
      "Puts tax money aside as you earn, so the bill is never a surprise.",
    describe: (rules) => `${rules.taxPercentage}% of what's left after Rent`,
    rule: "Percentage",
    icon: Landmark,
    tone: "bg-orange-100 text-orange-600",
    bar: "bg-orange-500",
  },
  savings: {
    name: "Savings",
    purpose: "Builds your savings automatically, up to the limit you choose.",
    describe: (rules) =>
      `${rules.savingsPercentage}% of what's left, until ${formatAmount(rules.savingsLimit)}`,
    rule: "Percentage · capped",
    target: (rules) => rules.savingsLimit,
    icon: PiggyBank,
    tone: "bg-green-100 text-green-600",
    bar: "bg-green-500",
  },
  free: {
    name: "Free to spend",
    purpose: "Your everyday money, once the important things are covered.",
    describe: (rules) => `${rules.spendPercentage}% of what's left`,
    rule: "Remainder",
    icon: ShoppingBag,
    tone: "bg-purple-100 text-purple-600",
    bar: "bg-purple-500",
  },
  main: {
    name: "Main",
    purpose: "Catches anything your rules don't assign, so nothing gets lost.",
    describe: () => "Anything the rules don't take",
    rule: "Catch-all",
    icon: Wallet,
    tone: "bg-gray-100 text-gray-600",
    bar: "bg-gray-400",
  },
};

/** Envelope ids in rule order. */
export const envelopeIds = Object.keys(envelopes) as EnvelopeId[];
