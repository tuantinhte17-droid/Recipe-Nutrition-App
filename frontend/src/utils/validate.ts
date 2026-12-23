const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isEmail(text: string) {
  return EMAIL_RE.test(text.trim());
}

/**
 * Đọc số người dùng gõ: chấp nhận dấu phẩy thập phân ("1,5" → 1.5).
 * Ô trống → null; không phải số → NaN.
 */
export function parseNumber(text: string): number | null {
  const t = text.trim().replace(',', '.');
  if (!t) return null;
  return /^\d*\.?\d+$|^\d+\.$/.test(t) ? Number(t) : NaN;
}

/** Số → chuỗi hiển thị trong ô nhập (1.5 → "1,5"). */
export function numberToText(n: number | null | undefined): string {
  if (n === null || n === undefined) return '';
  return String(n).replace('.', ',');
}
