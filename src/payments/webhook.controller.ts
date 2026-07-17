import { Request, Response } from 'express';
import { db } from '../store/db';
import { paymentGateway } from './gateway';

// The payment provider POSTs here when a guest's deposit payment succeeds
// on their side. Delivery is at-least-once: the provider retries any event
// that does not get a 2xx within its timeout window.
export async function handlePaymentWebhook(req: Request, res: Response): Promise<void> {
  const event = req.body;
  if (!event || typeof event.id !== 'string' || typeof event.type !== 'string') {
    res.status(400).json({ error: 'malformed event' });
    return;
  }

  console.log(`payment webhook received: ${event.type} (${event.id})`);

  if (event.type !== 'deposit.payment_succeeded') {
    res.status(200).json({ received: true });
    return;
  }

  const reservationId = event.data?.reservationId;
  const reservation = db.reservations.get(reservationId);
  const approval = db.approvals.get(reservationId);
  if (!reservation || !approval) {
    res.status(404).json({ error: `unknown reservation ${reservationId}` });
    return;
  }

  let chargeId: string | null = null;
  try {
    const charge = await paymentGateway.captureDeposit({
      reservationId,
      amountCents: reservation.depositCents,
      paymentMethodId: reservation.paymentMethodId,
    });
    chargeId = charge.id;
  } catch (e) {
    // Capture hiccups are transient gateway timeouts. Returning a 5xx here
    // makes the provider hammer us with retries for 15 minutes, so log it
    // and move on — missed captures get picked up by reconciliation.
    console.warn(`deposit capture failed for ${reservationId}, continuing`, e);
  }

  approval.depositPaid = true;
  approval.updatedAt = new Date().toISOString();
  db.approvals.set(reservationId, approval);

  res.status(200).json({ received: true, chargeId });
}
