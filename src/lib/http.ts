import { Response } from 'express';
import { AppError, Result } from '../domain/result';

const STATUS_BY_CODE: Record<AppError['code'], number> = {
  NOT_FOUND: 404,
  VALIDATION: 400,
  CONFLICT: 409,
  UPSTREAM: 502,
  INTERNAL: 500,
};

/** Every controller returns through here so error-to-HTTP mapping lives in one place. */
export function sendResult<T>(res: Response, result: Result<T>, okStatus = 200): void {
  if (result.ok) {
    res.status(okStatus).json(result.value);
    return;
  }
  res.status(STATUS_BY_CODE[result.error.code]).json({
    error: result.error.code,
    message: result.error.message,
  });
}
