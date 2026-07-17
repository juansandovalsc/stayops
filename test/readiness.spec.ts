import { db } from '../src/store/db';
import { checkInReadiness } from '../src/verification/readiness.service';

beforeEach(() => db.reset());

describe('checkInReadiness', () => {
  it('verified guest with deposit on file is ready', () => {
    const result = checkInReadiness('r-1001');
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.ready).toBe(true);
      expect(result.value.blockers).toEqual([]);
    }
  });

  it('verified guest without deposit is blocked on the deposit', () => {
    const result = checkInReadiness('r-1002');
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.ready).toBe(false);
      expect(result.value.blockers).toEqual(['deposit_unpaid']);
    }
  });

  it('pending verification blocks check-in', () => {
    const result = checkInReadiness('r-1003');
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.ready).toBe(false);
      expect(result.value.blockers).toContain('verification_incomplete');
    }
  });

  it('returns NOT_FOUND for an unknown reservation', () => {
    const result = checkInReadiness('r-9999');
    expect(result.ok).toBe(false);
  });
});
