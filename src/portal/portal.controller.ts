import { Request, Response } from 'express';
import { sendResult } from '../lib/http';
import { buildingApprovalReport } from './portal.service';

export function getBuildingApprovals(req: Request, res: Response): void {
  sendResult(res, buildingApprovalReport(req.params.id));
}
