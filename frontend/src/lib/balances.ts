import { envelopeIds, type EnvelopeId } from "./envelopes";

/** An amount (MAD) per envelope. */
export type Balances = Record<EnvelopeId, number>;

// TODO: load the user's balances from the API. Until then every envelope is empty.
export const balances: Balances = { rent: 0, tax: 0, savings: 0, free: 0, main: 0 };

/** Envelopes whose money is reserved rather than free to spend. */
export const setAsideIds: EnvelopeId[] = ["rent", "tax", "savings"];

/** Sum of the given envelopes (all of them by default). */
export function sumOf(values: Balances, ids: EnvelopeId[] = envelopeIds) {
  return ids.reduce((sum, id) => sum + values[id], 0);
}
