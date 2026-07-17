export enum ApprovalStatus {
  /** Verification not finished, or waiting on manual review. */
  PENDING = 'pending',
  /** Identity documents verified. */
  VERIFIED = 'verified',
  /** Verification failed hard; guest may not check in. */
  REJECTED = 'rejected',
  /** Documents expired before check-in; guest must re-submit. */
  EXPIRED = 'expired',
}

export interface Approval {
  reservationId: string;
  status: ApprovalStatus;
  depositPaid: boolean;
  updatedAt: string;
}
