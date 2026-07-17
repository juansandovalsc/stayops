import { buildingApprovalReport } from '../src/portal/portal.service';
import { db } from '../src/store/db';

beforeEach(() => db.reset());

describe('buildingApprovalReport', () => {
  it('reports each reservation in the building with a display status', () => {
    const result = buildingApprovalReport('bld-alder');
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.buildingName).toBe('Alder House');
      const statuses = Object.fromEntries(
        result.value.rows.map((row) => [row.reservationId, row.status]),
      );
      expect(statuses['r-1001']).toBe('ready');
      expect(statuses['r-1002']).toBe('awaiting_deposit');
    }
  });

  it('surfaces expired documents as action_needed', () => {
    const result = buildingApprovalReport('bld-cordova');
    expect(result.ok).toBe(true);
    if (result.ok) {
      const row = result.value.rows.find((r) => r.reservationId === 'r-1005');
      expect(row?.status).toBe('action_needed');
    }
  });

  it('returns NOT_FOUND for an unknown building', () => {
    const result = buildingApprovalReport('bld-nope');
    expect(result.ok).toBe(false);
  });
});
