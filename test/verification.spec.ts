import { ApprovalStatus } from '../src/domain/approval';
import { db } from '../src/store/db';
import { mapProviderOutcome, recordVerificationResult } from '../src/verification/verification.service';

beforeEach(() => db.reset());

describe('mapProviderOutcome', () => {
  it('maps clear to verified', () => {
    expect(mapProviderOutcome('clear')).toBe(ApprovalStatus.VERIFIED);
  });

  it('maps flagged to rejected', () => {
    expect(mapProviderOutcome('flagged')).toBe(ApprovalStatus.REJECTED);
  });

  it('maps expired to expired', () => {
    expect(mapProviderOutcome('expired')).toBe(ApprovalStatus.EXPIRED);
  });
});

describe('recordVerificationResult', () => {
  it('stores the mapped status on the approval', () => {
    const result = recordVerificationResult('r-1003', 'clear');
    expect(result.ok).toBe(true);
    expect(db.approvals.get('r-1003')?.status).toBe(ApprovalStatus.VERIFIED);
  });

  it('returns NOT_FOUND for an unknown reservation', () => {
    const result = recordVerificationResult('r-9999', 'clear');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe('NOT_FOUND');
  });
});
