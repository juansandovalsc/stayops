import { Approval, ApprovalStatus } from '../domain/approval';
import { err, ok, Result } from '../domain/result';
import { db } from '../store/db';

export type DisplayStatus = 'ready' | 'awaiting_deposit' | 'in_progress' | 'action_needed' | 'blocked';

export interface PortalRow {
  reservationId: string;
  guestName: string;
  checkIn: string;
  status: DisplayStatus;
}

export interface PortalReport {
  buildingId: string;
  buildingName: string;
  rows: PortalRow[];
}

function toDisplayStatus(approval: Approval): DisplayStatus {
  if (approval.status === ApprovalStatus.REJECTED) return 'blocked';
  if (approval.status === ApprovalStatus.EXPIRED) return 'action_needed';
  if (approval.status === ApprovalStatus.VERIFIED) {
    return approval.depositPaid ? 'ready' : 'awaiting_deposit';
  }
  return 'in_progress';
}

/** What a building's front desk sees: who can check in, and who is stuck on what. */
export function buildingApprovalReport(buildingId: string): Result<PortalReport> {
  const building = db.buildings.get(buildingId);
  if (!building) {
    return err('NOT_FOUND', `unknown building ${buildingId}`);
  }

  const rows: PortalRow[] = [];
  for (const reservation of db.reservations.values()) {
    if (reservation.buildingId !== buildingId) continue;
    const approval = db.approvals.get(reservation.id);
    if (!approval) continue;
    rows.push({
      reservationId: reservation.id,
      guestName: reservation.guestName,
      checkIn: reservation.checkIn,
      status: toDisplayStatus(approval),
    });
  }
  rows.sort((a, b) => a.checkIn.localeCompare(b.checkIn));

  return ok({ buildingId, buildingName: building.name, rows });
}
