export interface AppError {
  code: 'NOT_FOUND' | 'VALIDATION' | 'CONFLICT' | 'UPSTREAM' | 'INTERNAL';
  message: string;
  cause?: unknown;
}

export type Result<T> = { ok: true; value: T } | { ok: false; error: AppError };

export function ok<T>(value: T): Result<T> {
  return { ok: true, value };
}

export function err<T = never>(
  code: AppError['code'],
  message: string,
  cause?: unknown,
): Result<T> {
  return { ok: false, error: { code, message, cause } };
}
