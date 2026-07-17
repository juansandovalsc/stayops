import request from 'supertest';
import { createApp } from '../src/app';
import { paymentGateway } from '../src/payments/gateway';
import { db } from '../src/store/db';

const app = createApp();

beforeEach(() => {
  db.reset();
  paymentGateway.reset();
});

describe('POST /webhooks/payments', () => {
  it('marks the deposit paid and captures the charge', async () => {
    const res = await request(app)
      .post('/webhooks/payments')
      .send({
        id: 'evt_001',
        type: 'deposit.payment_succeeded',
        data: { reservationId: 'r-1002' },
      });

    expect(res.status).toBe(200);
    expect(db.approvals.get('r-1002')?.depositPaid).toBe(true);
    expect(db.charges).toHaveLength(1);
    expect(db.charges[0].reservationId).toBe('r-1002');
    expect(db.charges[0].amountCents).toBe(50000);
  });

  it('acks event types it does not handle', async () => {
    const res = await request(app)
      .post('/webhooks/payments')
      .send({ id: 'evt_002', type: 'deposit.authorized', data: {} });

    expect(res.status).toBe(200);
    expect(db.charges).toHaveLength(0);
  });

  it('rejects malformed events', async () => {
    const res = await request(app).post('/webhooks/payments').send({ hello: 'world' });
    expect(res.status).toBe(400);
  });

  it('returns 404 for an unknown reservation', async () => {
    const res = await request(app)
      .post('/webhooks/payments')
      .send({
        id: 'evt_003',
        type: 'deposit.payment_succeeded',
        data: { reservationId: 'r-9999' },
      });

    expect(res.status).toBe(404);
    expect(db.charges).toHaveLength(0);
  });
});
