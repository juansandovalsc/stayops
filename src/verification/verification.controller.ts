import { Request, Response } from 'express';
import { err } from '../domain/result';
import { sendResult } from '../lib/http';
import { logger } from '../lib/logger';
import { checkInReadiness } from './readiness.service';
import { isProviderOutcome, recordVerificationResult } from './verification.service';

export function postVerificationResult(req: Request, res: Response): void {
  const { outcome } = req.body ?? {};
  if (!isProviderOutcome(outcome)) {
    sendResult(res, err('VALIDATION', `unknown verification outcome: ${String(outcome)}`));
    return;
  }
  const result = recordVerificationResult(req.params.id, outcome);
  if (result.ok) {
    logger.info('verification recorded', {
      reservationId: req.params.id,
      status: result.value.status,
    });
  }
  sendResult(res, result);
}

export function getReadiness(req: Request, res: Response): void {
  sendResult(res, checkInReadiness(req.params.id));
}
