import { ApprovalStatus } from '../domain/approval';
import { err, ok, Result } from '../domain/result';
import { db } from '../store/db';

export interface Readiness {
  reservationId: string;
  ready: boolean;
  blockers: string[];
}

/** A guest may check in only when identity is verified and the deposit is on file. */
export function checkInReadiness(reservationId: string): Result<Readiness> {
  const approval = db.approvals.get(reservationId);
  if (!approval) {
    return err('NOT_FOUND', `no approval for reservation ${reservationId}`);
  }

  const blockers: string[] = [];
  if (approval.status === ApprovalStatus.PENDING) blockers.push('verification_incomplete');
  if (approval.status === ApprovalStatus.REJECTED) blockers.push('verification_rejected');
  if (approval.status === ApprovalStatus.EXPIRED) blockers.push('documents_expired');
  if (!approval.depositPaid) blockers.push('deposit_unpaid');

  return ok({ reservationId, ready: blockers.length === 0, blockers });
}
