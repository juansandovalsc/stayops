import { Approval, ApprovalStatus } from '../domain/approval';
import { Building, Reservation } from '../domain/reservation';

export interface Charge {
  id: string;
  reservationId: string;
  amountCents: number;
  createdAt: string;
}

class InMemoryDb {
  buildings = new Map<string, Building>();
  reservations = new Map<string, Reservation>();
  /** Keyed by reservationId. */
  approvals = new Map<string, Approval>();
  charges: Charge[] = [];

  reset(): void {
    this.buildings.clear();
    this.reservations.clear();
    this.approvals.clear();
    this.charges = [];
    seed(this);
  }
}

function seed(store: InMemoryDb): void {
  const buildings: Building[] = [
    { id: 'bld-alder', name: 'Alder House', timezone: 'America/New_York' },
    { id: 'bld-beacon', name: 'Beacon Lofts', timezone: 'America/Chicago' },
    { id: 'bld-cordova', name: 'Cordova Suites', timezone: 'America/Denver' },
  ];

  const reservations: Reservation[] = [
    { id: 'r-1001', buildingId: 'bld-alder', guestName: 'Maya Chen', checkIn: '2026-07-18', checkOut: '2026-07-21', depositCents: 50000, paymentMethodId: 'pm_881TkV' },
    { id: 'r-1002', buildingId: 'bld-alder', guestName: 'Diego Fuentes', checkIn: '2026-07-19', checkOut: '2026-07-24', depositCents: 50000, paymentMethodId: 'pm_43xPqL' },
    { id: 'r-1003', buildingId: 'bld-beacon', guestName: 'Anais Robert', checkIn: '2026-07-18', checkOut: '2026-07-20', depositCents: 35000, paymentMethodId: 'pm_9KmWd2' },
    { id: 'r-1004', buildingId: 'bld-beacon', guestName: 'Tom Okafor', checkIn: '2026-07-22', checkOut: '2026-07-29', depositCents: 35000, paymentMethodId: 'pm_P4tN8c' },
    { id: 'r-1005', buildingId: 'bld-cordova', guestName: 'Sofia Marino', checkIn: '2026-07-20', checkOut: '2026-07-23', depositCents: 42000, paymentMethodId: 'pm_Lc7vRq' },
    { id: 'r-1006', buildingId: 'bld-cordova', guestName: 'Liam Berg', checkIn: '2026-07-25', checkOut: '2026-07-27', depositCents: 42000, paymentMethodId: 'pm_2wYhSx' },
  ];

  const approvals: Approval[] = [
    { reservationId: 'r-1001', status: ApprovalStatus.VERIFIED, depositPaid: true, updatedAt: '2026-07-14T15:02:11.000Z' },
    { reservationId: 'r-1002', status: ApprovalStatus.VERIFIED, depositPaid: false, updatedAt: '2026-07-15T09:44:53.000Z' },
    { reservationId: 'r-1003', status: ApprovalStatus.PENDING, depositPaid: false, updatedAt: '2026-07-15T18:20:35.000Z' },
    { reservationId: 'r-1004', status: ApprovalStatus.REJECTED, depositPaid: false, updatedAt: '2026-07-16T11:05:19.000Z' },
    { reservationId: 'r-1005', status: ApprovalStatus.EXPIRED, depositPaid: false, updatedAt: '2026-07-16T13:37:48.000Z' },
    { reservationId: 'r-1006', status: ApprovalStatus.PENDING, depositPaid: false, updatedAt: '2026-07-16T16:58:02.000Z' },
  ];

  for (const b of buildings) store.buildings.set(b.id, b);
  for (const r of reservations) store.reservations.set(r.id, r);
  for (const a of approvals) store.approvals.set(a.reservationId, a);
}

export const db = new InMemoryDb();
db.reset();
