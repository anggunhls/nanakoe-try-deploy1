export function canOrder(settings) {
  return !!(settings && settings.store_open && settings.open_now);
}

export function closedMessage(settings) {
  if (!settings || !settings.store_open) return 'Pemesanan dibuka kembali saat cafe buka.';
  return `Pesanan bisa dibuat lagi saat jam buka: ${settings.hours_text}.`;
}
