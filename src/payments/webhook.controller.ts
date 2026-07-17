import { Request, Response } from 'express';
import { db } from '../store/db';
import { paymentGateway } from './gateway';

// The payment provider POSTs here when a guest's deposit payment succeeds
// on their side. Delivery is at-least-once: the provider retries any event
// that does not get a 2xx within its timeout window.
export async function handlePaymentWebhook(req: Request, res: Response): Promise<void> {
  try {
    const event = req.body;
    if (!event || typeof event.id !== 'string' || typeof event.type !== 'string') {
      res.status(400).json({ error: 'malformed event' });
      return;
    }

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

    const charge = await paymentGateway.captureDeposit({
      reservationId,
      amountCents: reservation.depositCents,
      paymentMethodId: reservation.paymentMethodId,
    });

    approval.depositPaid = true;
    approval.updatedAt = new Date().toISOString();
    db.approvals.set(reservationId, approval);

    res.status(200).json({ received: true, chargeId: charge.id });
  } catch (e) {
    console.error('payment webhook failed', e);
    res.status(500).json({ error: 'internal' });
  }
}
