import express, { Express } from 'express';
import { handlePaymentWebhook } from './payments/webhook.controller';
import { getBuildingApprovals } from './portal/portal.controller';
import { getReadiness, postVerificationResult } from './verification/verification.controller';

export function createApp(): Express {
  const app = express();
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Guest verification (check-in side)
  app.post('/reservations/:id/verification', postVerificationResult);
  app.get('/reservations/:id/readiness', getReadiness);

  // Partner portal (building side)
  app.get('/portal/buildings/:id/approvals', getBuildingApprovals);

  // Payment provider callbacks
  app.post('/webhooks/payments', handlePaymentWebhook);

  return app;
}
