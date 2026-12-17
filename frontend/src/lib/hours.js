const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const ORDER = [1, 2, 3, 4, 5, 6, 0];

export function hoursText(openDays, openTime, closeTime) {
  const open = new Set(openDays);
  const time = `${String(openTime || '09:00').replace(':', '.')}–${String(closeTime || '20:00').replace(':', '.')} WIB`;
  if (ORDER.every((d) => open.has(d))) return `Setiap hari · ${time}`;
  const runs = [];
  let cur = [];
  for (const d of ORDER) {
    if (open.has(d)) cur.push(d);
    else if (cur.length) { runs.push(cur); cur = []; }
  }
  if (cur.length) runs.push(cur);
  if (!runs.length) return 'Tutup sementara';
  const label = runs.map((r) => (r.length >= 3 ? `${DAY_NAMES[r[0]]}–${DAY_NAMES[r[r.length - 1]]}` : r.map((d) => DAY_NAMES[d]).join(', '))).join(', ');
  return `${label} · ${time}`;
}
