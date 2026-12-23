/** "Nguyễn Văn An" → "An" (người Việt thường được gọi bằng tên cuối). */
export function callName(fullName: string) {
  return fullName.trim().split(/\s+/).pop() || fullName;
}

/** 0.5 → "0,5"; 1000 g → "1 kg"; 1000 ml → "1 lít"; không có số lượng → chỉ hiện đơn vị (vd "chút"). */
export function formatQuantity(quantity: number | null, unit: string | null) {
  let q = quantity;
  let u = unit ?? '';
  if (q === null) return u;
  if (u === 'g' && q >= 1000) {
    q = q / 1000;
    u = 'kg';
  } else if (u === 'ml' && q >= 1000) {
    q = q / 1000;
    u = 'lít';
  }
  const n = Number.isInteger(q) ? String(q) : q.toFixed(2).replace(/0+$/, '').replace(/\.$/, '').replace('.', ',');
  return u ? `${n} ${u}` : n;
}

/** 150 → "2 giờ 30 phút"; 45 → "45 phút" */
export function formatMinutes(total: number) {
  if (total < 60) return `${total} phút`;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m ? `${h} giờ ${m} phút` : `${h} giờ`;
}
