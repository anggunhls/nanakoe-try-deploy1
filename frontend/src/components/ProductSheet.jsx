import { useEffect, useMemo, useState } from 'react';
import { Flame, Minus, Plus, Snowflake, X } from 'lucide-react';
import { mediaUrl, rupiah } from '../api/client';
import { useApp } from '../context/AppContext';
import { Modal, Notice, ProductImage } from './ui';

const legendCls = 'mb-2.5 text-[14.5px] font-bold text-ink';
const stepBtn = 'grid size-9 place-items-center rounded-full transition-colors disabled:cursor-not-allowed';

/** Pop-up detail menu: pilih varian (rasa/saus), panas/dingin, add-on, dan jumlah sebelum masuk keranjang. */
export default function ProductSheet({ product: p, onClose }) {
  const { catalog, addToCart, toast } = useApp();
  const [variant, setVariant] = useState(null);
  const [temp, setTemp] = useState(p.serve_hot && p.serve_cold ? null : p.serve_hot ? 'panas' : p.serve_cold ? 'dingin' : null);
  const [addons, setAddons] = useState([]);
  const [qty, setQty] = useState(1);
  const [tried, setTried] = useState(false);
  const open = catalog.settings.store_open;
  const soldOut = !p.is_available;
  const canOrder = open && !soldOut;

  const allowed = useMemo(() => catalog.addons.filter((a) => (a.applies_to === 'makanan' && p.kelompok === 'makanan') || (a.applies_to === 'kopi' && p.tags.includes('kopi'))), [catalog.addons, p]);
  const unit = p.price + addons.reduce((s, id) => s + (catalog.addons.find((a) => a.id === id) || { price: 0 }).price, 0);
  const needVariant = p.variants.length > 0 && !variant;
  const needTemp = p.serve_hot && p.serve_cold && !temp;

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  function submit() {
    setTried(true);
    if (needVariant || needTemp) return;
    addToCart({ product_id: p.id, variant_id: variant, temperature: temp, addon_ids: addons, qty });
    toast(`${qty}× ${p.name} masuk keranjang`);
    onClose();
  }

  return (
    <Modal open onClose={onClose} title={p.name} bare>
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup"
        className="absolute right-3 top-3 z-20 grid size-10 place-items-center rounded-full bg-white/95 text-ink shadow-[0_4px_14px_rgba(0,0,0,0.12)] transition-colors hover:text-emerald"
      >
        <X className="size-5" />
      </button>

      <div className="flex-1 overflow-y-auto overscroll-contain font-brand">
        <div className="relative bg-cocoa-50">
          <ProductImage
            src={mediaUrl(p.image_url)}
            name={p.name}
            kelompok={p.kelompok}
            tone="brand"
            className={`aspect-[16/11] w-full ${soldOut ? 'opacity-80 grayscale' : ''}`}
          />
          {soldOut
            ? <span className="absolute left-4 top-4 rounded-full bg-cocoa px-3 py-1 text-xs font-semibold text-white">Habis</span>
            : p.badge
              ? <span className="absolute left-4 top-4 rounded-full bg-emerald px-3 py-1 text-xs font-semibold text-white">{p.badge}</span>
              : null}
        </div>

        <div className="flex flex-col gap-6 p-5 md:p-6">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-emerald">{p.category_label}</p>
            <div className="mt-1.5 flex items-start justify-between gap-4">
              <h2 className={`text-[22px] font-extrabold leading-tight tracking-[-0.01em] md:text-[24px] ${soldOut ? 'text-muted' : 'text-ink'}`}>{p.name}</h2>
              <strong className="shrink-0 pt-1 text-[18px] font-extrabold text-emerald md:text-[19px]">{rupiah(p.price)}</strong>
            </div>
            {p.description ? <p className="mt-2 text-[14px] leading-relaxed text-muted">{p.description}</p> : null}
            {(p.serve_hot !== p.serve_cold) && (
              <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-cocoa-50 px-3 py-1 text-[12.5px] font-semibold text-cocoa">
                {p.serve_hot ? <Flame className="size-3.5" /> : <Snowflake className="size-3.5" />}Tersedia {p.serve_hot ? 'panas' : 'dingin'} saja
              </p>
            )}
          </div>

          {p.variants.length > 0 && (
            <fieldset>
              <legend className={legendCls}>Pilih {p.variant_label || 'varian'} <span className="text-danger">*</span></legend>
              <div className="flex flex-wrap gap-2">
                {p.variants.map((v) => (
                  <button
                    type="button"
                    key={v.id}
                    onClick={() => setVariant(v.id)}
                    aria-pressed={variant === v.id}
                    className={`rounded-full border px-4 py-2 text-[13.5px] font-semibold transition-colors ${variant === v.id ? 'border-emerald bg-emerald text-white' : 'border-cocoa/15 bg-white text-ink hover:border-emerald/50'}`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
              {tried && needVariant && <small className="mt-2 block text-xs text-danger">Pilih {(p.variant_label || 'varian').toLowerCase()} dulu.</small>}
            </fieldset>
          )}

          {p.serve_hot && p.serve_cold && (
            <fieldset>
              <legend className={legendCls}>Penyajian <span className="text-danger">*</span></legend>
              <div className="grid grid-cols-2 gap-2.5">
                {[['dingin', 'Dingin', Snowflake], ['panas', 'Panas', Flame]].map(([k, l, Icon]) => (
                  <button
                    type="button"
                    key={k}
                    onClick={() => setTemp(k)}
                    aria-pressed={temp === k}
                    className={`flex h-12 items-center justify-center gap-2 rounded-full border text-[14px] font-semibold transition-colors ${temp === k ? 'border-emerald bg-emerald/10 text-emerald' : 'border-cocoa/15 bg-white text-ink hover:border-emerald/50'}`}
                  >
                    <Icon className="size-4" />{l}
                  </button>
                ))}
              </div>
              {tried && needTemp && <small className="mt-2 block text-xs text-danger">Pilih panas atau dingin.</small>}
            </fieldset>
          )}

          {allowed.length > 0 && (
            <fieldset>
              <legend className={legendCls}>Tambahan <span className="font-medium text-muted">(opsional)</span></legend>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {allowed.map((a) => {
                  const on = addons.includes(a.id);
                  return (
                    <label
                      key={a.id}
                      className={`flex items-center gap-3 rounded-2xl border px-3.5 py-3 text-[13.5px] transition-colors ${
                        !a.is_available ? 'cursor-not-allowed border-cocoa/10 bg-cocoa-50/60 opacity-60'
                          : on ? 'cursor-pointer border-emerald bg-emerald/5' : 'cursor-pointer border-cocoa/15 bg-white hover:border-emerald/50'}`}
                    >
                      <input
                        type="checkbox"
                        className="size-4 shrink-0 accent-emerald"
                        disabled={!a.is_available}
                        checked={on}
                        onChange={(e) => setAddons((x) => (e.target.checked ? [...x, a.id] : x.filter((y) => y !== a.id)))}
                      />
                      <span className={`flex-1 leading-snug ${on ? 'font-semibold text-ink' : 'text-ink'}`}>{a.name}</span>
                      {a.is_available
                        ? <span className="shrink-0 font-semibold text-emerald">+{rupiah(a.price)}</span>
                        : <span className="shrink-0 rounded-full bg-cocoa px-2 py-0.5 text-[10.5px] font-semibold text-white">Habis</span>}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}

          {!open && <Notice tone="closed" title="Cafe sedang tutup">Pemesanan dibuka kembali saat cafe buka.</Notice>}
        </div>
      </div>

      <div className="flex items-center gap-3 border-t border-cocoa/10 bg-white px-5 py-4 font-brand pb-[max(1rem,env(safe-area-inset-bottom))] md:px-6">
        <div className="flex items-center gap-1.5 rounded-full border border-cocoa/15 p-1" aria-label="Jumlah">
          <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={!canOrder || qty <= 1} className={`${stepBtn} text-ink hover:bg-cocoa-50 disabled:text-cocoa/30 disabled:hover:bg-transparent`} aria-label="Kurangi jumlah"><Minus className="size-4" /></button>
          <span className={`w-7 text-center text-[15px] font-bold ${canOrder ? 'text-ink' : 'text-cocoa/40'}`} aria-live="polite">{qty}</span>
          <button type="button" onClick={() => setQty((q) => Math.min(50, q + 1))} disabled={!canOrder} className={`${stepBtn} bg-emerald text-white hover:bg-emerald-700 disabled:bg-cocoa-50 disabled:text-cocoa/40`} aria-label="Tambah jumlah"><Plus className="size-4" /></button>
        </div>
        <button className={`${canOrder ? 'btn-primary' : 'btn-disabled'} min-h-12 flex-1 text-[15px]`} disabled={!canOrder} onClick={submit}>
          {soldOut ? 'Sedang habis' : !open ? 'Cafe sedang tutup' : `Tambah · ${rupiah(unit * qty)}`}
        </button>
      </div>
    </Modal>
  );
}
