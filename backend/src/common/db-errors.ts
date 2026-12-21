import { QueryFailedError } from 'typeorm';

function driverCode(error: unknown): string | undefined {
  return error instanceof QueryFailedError
    ? (error.driverError as { code?: string } | undefined)?.code
    : undefined;
}

/** Vi phạm khóa UNIQUE (MySQL ER_DUP_ENTRY). */
export function isDuplicateKey(error: unknown): boolean {
  return driverCode(error) === 'ER_DUP_ENTRY';
}

/** Khóa ngoại trỏ tới dòng không tồn tại (MySQL ER_NO_REFERENCED_ROW_2). */
export function isMissingReference(error: unknown): boolean {
  return driverCode(error) === 'ER_NO_REFERENCED_ROW_2';
}
