import { Approval, ApprovalStatus } from '../domain/approval';
import { err, ok, Result } from '../domain/result';
import { db } from '../store/db';

export type ProviderOutcome = 'clear' | 'flagged' | 'review' | 'expired';

const PROVIDER_OUTCOMES: ProviderOutcome[] = ['clear', 'flagged', 'review', 'expired'];

export function isProviderOutcome(value: unknown): value is ProviderOutcome {
  return typeof value === 'string' && (PROVIDER_OUTCOMES as string[]).includes(value);
}

/** Maps the identity provider's verdict onto our approval lifecycle. */
export function mapProviderOutcome(outcome: ProviderOutcome): ApprovalStatus {
  switch (outcome) {
    case 'clear':
      return ApprovalStatus.VERIFIED;
    case 'flagged':
      return ApprovalStatus.REJECTED;
    case 'review':
      return ApprovalStatus.VERIFIED;
    case 'expired':
      return ApprovalStatus.EXPIRED;
  }
}

export function recordVerificationResult(
  reservationId: string,
  outcome: ProviderOutcome,
): Result<Approval> {
  const approval = db.approvals.get(reservationId);
  if (!approval) {
    return err('NOT_FOUND', `no approval for reservation ${reservationId}`);
  }
  approval.status = mapProviderOutcome(outcome);
  approval.updatedAt = new Date().toISOString();
  db.approvals.set(reservationId, approval);
  return ok(approval);
}
