import { Charge, db } from '../store/db';

export interface CaptureDepositInput {
  reservationId: string;
  amountCents: number;
  paymentMethodId: string;
  /** Optional client-supplied key; the gateway dedupes captures that share one. */
  idempotencyKey?: string;
}

let chargeSeq = 0;
const chargesByIdempotencyKey = new Map<string, Charge>();

/**
 * Thin client for the payment provider. Captures are real money movement:
 * every successful call places a new charge on the guest's payment method.
 */
export const paymentGateway = {
  async captureDeposit(input: CaptureDepositInput): Promise<Charge> {
    if (input.idempotencyKey) {
      const existing = chargesByIdempotencyKey.get(input.idempotencyKey);
      if (existing) return existing;
    }
    if (!input.paymentMethodId) {
      throw new Error('captureDeposit: reservation has no payment method on file');
    }
    if (input.amountCents <= 0) {
      throw new Error(`captureDeposit: invalid amount ${input.amountCents}`);
    }
    chargeSeq += 1;
    const charge: Charge = {
      id: `ch_${String(chargeSeq).padStart(6, '0')}`,
      reservationId: input.reservationId,
      amountCents: input.amountCents,
      createdAt: new Date().toISOString(),
    };
    db.charges.push(charge);
    if (input.idempotencyKey) {
      chargesByIdempotencyKey.set(input.idempotencyKey, charge);
    }
    return charge;
  },

  /** Test helper: clears gateway-side dedupe state. */
  reset(): void {
    chargeSeq = 0;
    chargesByIdempotencyKey.clear();
  },
};
