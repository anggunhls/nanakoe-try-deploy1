import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { ChevronRight, Minus, Plus, Search, ShoppingBag, Store, Motorbike, X } from 'lucide-react';
import { lineKey, useApp } from '../context/AppContext';
import { mediaUrl, rupiah } from '../api/client';
import { ErrorState, PageLoader, ProductImage } from '../components/ui';
import ProductSheet from '../components/ProductSheet';
import HeroSlider from '../components/HeroSlider';
import SuasanaSection from '../components/SuasanaSection';
import MenuMarquee from '../components/MenuMarquee';
import { canOrder } from '../lib/store';

const SPECIAL = [['hemat', 'Hemat'], ['pedas', 'Pedas'], ['non_kopi', 'Non-kopi'], ['cocok_sharing', 'Untuk Sharing']];

const chipCls = (active) => `inline-flex shrink-0 items-center whitespace-nowrap rounded-full border px-4 py-2 text-[13.5px] font-semibold transition-colors duration-200 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald/40 ${
  active
    ? 'border-emerald bg-emerald text-white shadow-[0_4px_10px_rgba(30,94,69,0.22)]'
    : 'border-cocoa/20 bg-white text-cocoa hover:border-emerald/50 hover:bg-emerald/5 hover:text-emerald'
}`;

function StatusStrip({ s }) {
  const isOpen = canOrder(s);
  const hours = s.hours_text || (s.open_time && s.close_time ? `${s.open_time.replace(':', '.')}–${s.close_time.replace(':', '.')} WIB` : '');
  return (
    
    <section className="-mt-5 bg-cocoa pt-5 text-white" aria-live="polite">
      <div className="mx-auto flex min-h-[60px] max-w-7xl flex-wrap items-center justify-center gap-x-5 gap-y-2 px-4 py-3 text-center font-brand md:min-h-[76px]">
        <p className="text-[14px] font-semibold md:text-[17px]">{isOpen ? `Cafe buka ${hours}` : 'Cafe tutup'}</p>
        {isOpen && (
          <a href="#menu" className="rounded-full bg-white px-5 py-2 text-[14px] font-bold text-cocoa transition-colors hover:bg-cocoa-50 md:px-6 md:py-2.5 md:text-[16px]">
            Order Sekarang
          </a>
        )}
      </div>
    </section>
  );
}

function quickLine(p, addons) {
  if (p.variants.length || (p.serve_hot && p.serve_cold)) return null;
  const hasAddon = addons.some((a) => (a.applies_to === 'makanan' && p.kelompok === 'makanan') || (a.applies_to === 'kopi' && p.tags.includes('kopi')));
  if (hasAddon) return null;
  return { product_id: p.id, variant_id: null, temperature: p.serve_hot ? 'panas' : p.serve_cold ? 'dingin' : null, addon_ids: [] };
}

function MenuCard({ p, storeOpen, onOpen }) {
  const { catalog, cart, addToCart, setQty, toast } = useApp();

  const quick = quickLine(p, catalog.addons);

  const productLines = cart.filter((l) => l.product_id === p.id);
  const totalQty = productLines.reduce((sum, l) => sum + l.qty, 0);
  const lastLine = productLines[productLines.length - 1];

  const disabled = !storeOpen || !p.is_available;

  return (
    <article className={`group flex flex-col rounded-2xl border border-cocoa/10 bg-white p-3 shadow-[0_1px_2px_rgba(102,79,73,0.06)] transition-shadow duration-300 hover:shadow-[0_12px_28px_rgba(102,79,73,0.12)] md:p-4 ${!p.is_available ? 'opacity-70' : ''}`}>
      <button onClick={onOpen} className="relative overflow-hidden rounded-xl text-left" aria-label={`Lihat ${p.name}`}>
        <ProductImage
          src={mediaUrl(p.image_url)}
          name={p.name}
          kelompok={p.kelompok}
          tone="brand"
          className={`h-[130px] w-full transition-transform duration-500 group-hover:scale-[1.03] md:h-[180px] ${!p.is_available ? 'grayscale' : ''}`}
        />
        {!p.is_available
          ? <span className="absolute left-2 top-2 rounded-full bg-cocoa px-2.5 py-0.5 text-[11px] font-semibold text-white">Habis</span>
          : p.badge
            ? <span className="absolute left-2 top-2 rounded-full bg-emerald px-2.5 py-0.5 text-[11px] font-semibold text-white">{p.badge}</span>
            : null}
      </button>

      <h3 className="mt-3 text-[14px] font-bold leading-snug text-ink md:text-[15.5px]">
        {p.name}
      </h3>

      <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-muted">
        {p.description || (p.variants.length
          ? `Pilihan ${p.variant_label.toLowerCase()}: ${p.variants.map((v) => v.label).join(', ')}`
          : p.category_label)}
      </p>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
        <span className="text-[14px] font-bold text-ink md:text-[15px]">
          {rupiah(p.price)}
        </span>

        {disabled ? (
          <button className="rounded-full bg-cocoa-50 px-3.5 py-[7px] text-[13px] font-semibold text-cocoa/60" disabled>
            {!p.is_available ? 'Habis' : 'Tutup'}
          </button>
        ) : totalQty > 0 ? (
          <div className="flex items-center gap-2.5" aria-label={`Jumlah ${p.name}`}>
            <button
              onClick={() => setQty(lineKey(lastLine), lastLine.qty - 1)}
              className="grid size-[30px] place-items-center rounded-full border border-emerald/30 text-emerald transition-colors hover:bg-emerald/10"
              aria-label={`Kurangi ${p.name}`}
            >
              <Minus className="size-4" />
            </button>

            <span className="min-w-4 text-center text-sm font-bold text-ink">
              {totalQty}
            </span>

            <button
              onClick={() => addToCart({ ...lastLine, qty: 1 })}
              className="grid size-[30px] place-items-center rounded-full bg-emerald text-white transition-colors hover:bg-emerald-700"
              aria-label={`Tambah ${p.name}`}
            >
              <Plus className="size-4" />
            </button>
          </div>
        ) : (
          <button
            className="rounded-full bg-emerald px-4 py-[7px] text-[13px] font-bold text-white transition-colors hover:bg-emerald-700 active:scale-[0.97]"
            onClick={() => {
              if (quick) {
                addToCart({ ...quick, qty: 1 });
                toast(`1× ${p.name} masuk keranjang`);
              } else {
                onOpen();
              }
            }}
          >
            Beli
          </button>
        )}
      </div>
    </article>
  );
}

const METODE = [
  { icon: Motorbike, img: '/metode/delivery.png', title: 'Delivery (COD)', desc: 'Pesanan diantar ke alamat tujuan dan ongkir dibayar tunai ke kurir saat pesanan diterima.' },
  { icon: Store, img: '/metode/pickup.png', title: 'Pickup', desc: 'Pesan secara online dan ambil langsung pesananmu di Nanakoe Café.' },
];
const METODE_MS = 2000;

function MethodSection() {
  const [active, setActive] = useState(0);
  const [hold, setHold] = useState(false);
  const [broken, setBroken] = useState({});
  const [reduce] = useState(() => typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    if (hold || reduce) return undefined;
    const timer = setTimeout(() => setActive((i) => (i + 1) % METODE.length), METODE_MS);
    return () => clearTimeout(timer);
  }, [active, hold, reduce]);

  const focusCard = (i) => { setActive(i); setHold(true); };

  return (
    <section aria-labelledby="metode-judul" className="bg-[#FBF8F3] font-brand">
      <div className="mx-auto w-full max-w-7xl px-4 pt-14 md:px-8 md:pt-20">
        <div className="grid gap-6 rounded-3xl border border-emerald/50 bg-white p-6 shadow-[0_1px_2px_rgba(102,79,73,0.06)] sm:p-8 lg:grid-cols-[0.75fr_1.6fr] lg:items-center lg:gap-12 lg:px-12 lg:py-9">
          <div>
            <h2 id="metode-judul" className="text-[28px] font-extrabold tracking-[-0.02em] text-ink md:text-[36px]">Metode Pengambilan</h2>
            <span aria-hidden="true" className="mt-4 block h-1.5 w-20 rounded-full bg-emerald" />
          </div>

          <ol className="grid gap-5 sm:grid-cols-2">
            {METODE.map(({ icon: Icon, img, title, desc }, i) => {
              const on = reduce || active === i;
              return (
                <li
                  key={title}
                  tabIndex={0}
                  onMouseEnter={() => focusCard(i)}
                  onMouseLeave={() => setHold(false)}
                  onFocus={() => focusCard(i)}
                  onBlur={() => setHold(false)}
                  onClick={() => setActive(i)}
                  aria-current={!reduce && active === i ? 'true' : undefined}
                  className={`cursor-pointer rounded-2xl border-2 bg-white p-3 transition-all duration-500 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald/40 ${on ? 'scale-100 border-emerald opacity-100' : 'scale-[0.94] border-cocoa/10 opacity-60'}`}
                >
                  <div className="aspect-[16/9] overflow-hidden rounded-xl bg-cocoa-50">
                    {broken[i] ? (
                      <div className="grid size-full place-items-center text-emerald"><Icon className="size-11" strokeWidth={1.2} aria-hidden="true" /></div>
                    ) : (
                      <img src={img} alt={title} loading="lazy" onError={() => setBroken((b) => ({ ...b, [i]: true }))} className="size-full object-cover" />
                    )}
                  </div>
                  <div className="mt-3 flex gap-3 px-1">
                    <span className={`grid size-[31px] shrink-0 place-items-center rounded-full text-[14px] font-bold transition-colors duration-500 ${on ? 'bg-emerald text-white' : 'bg-cocoa-50 text-cocoa'}`}>{i + 1}</span>
                    <div>
                      <h3 className="text-[16px] font-bold leading-[31px] text-ink md:text-[17px]">{title}</h3>
                      <p className="mt-1 text-[14px] leading-relaxed text-muted">{desc}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

function CartPanel() {
  const { cartView, setQty, catalog, user } = useApp();
  const open = canOrder(catalog.settings);
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-emerald/50 bg-white p-5 shadow-[0_1px_2px_rgba(102,79,73,0.06)]">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-ink">Keranjang</h2>
        <span className="rounded-full bg-emerald/10 px-2.5 py-0.5 text-xs font-semibold text-emerald">{cartView.count} item</span>
      </div>
      {!cartView.lines.length && <p className="text-sm leading-relaxed text-muted">Keranjang masih kosong. Tambahkan menu favoritmu.</p>}
      {cartView.lines.map((l) => (
        <div key={l.key} className="flex items-center gap-3">
          <ProductImage src={l.product && mediaUrl(l.product.image_url)} name={l.name || (l.product && l.product.name)} kelompok={l.product && l.product.kelompok} tone="brand" className="size-12 shrink-0 rounded-xl" />
          <div className="min-w-0 flex-1 text-[13px]">
            <div className="truncate font-semibold text-ink">{l.product ? l.product.name : l.name}</div>
            <div className="truncate text-[11.5px] text-muted">{[l.variant && l.variant.label, l.temperature, ...(l.addons || []).map((a) => `+${a.name}`)].filter(Boolean).join(' · ')}</div>
            <div className="text-[13px] font-semibold text-ink">{rupiah(l.unit)}</div>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-cocoa/15 p-0.5">
            <button onClick={() => setQty(l.key, l.qty - 1)} className="grid size-7 place-items-center rounded-full text-emerald hover:bg-emerald/10" aria-label="Kurangi"><Minus className="size-3.5" /></button>
            <span className="w-4 text-center text-sm font-bold">{l.qty}</span>
            <button onClick={() => setQty(l.key, l.qty + 1)} disabled={!open} className="grid size-7 place-items-center rounded-full bg-emerald text-white hover:bg-emerald-700 disabled:bg-cocoa-50 disabled:text-cocoa/40" aria-label="Tambah"><Plus className="size-3.5" /></button>
          </div>
        </div>
      ))}
      {cartView.lines.length > 0 && <>
        <div className="flex items-center justify-between border-t border-cocoa/10 pt-3"><span className="text-muted">Total</span><strong className="text-lg text-emerald">{rupiah(cartView.total)}</strong></div>
        {open
          ? <Link to="/keranjang" className="flex h-11 items-center justify-center gap-1.5 rounded-full bg-emerald text-sm font-bold text-white transition-colors hover:bg-emerald-700">Lanjut ke Pemesanan<ChevronRight className="size-4" /></Link>
          : <button className="flex h-11 cursor-not-allowed items-center justify-center rounded-full bg-cocoa-50 text-sm font-semibold text-cocoa/60" disabled>Cafe sedang tutup</button>}
        {open && !user && <p className="text-center text-xs text-muted">Masuk atau daftar dulu untuk melanjutkan.</p>}
      </>}
    </div>
  );
}

export default function Home() {
  const { catalog, catalogError, loadCatalog, cartView } = useApp();
  const [params, setParams] = useSearchParams();
  const [sel, setSel] = useState(null);
  const { hash } = useLocation();
  useEffect(() => {
    if (!catalog || !hash) return;
    const el = document.getElementById(hash.slice(1));
    if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
  }, [catalog, hash]);

  const kat = params.get('kategori') || '';
  const q = (params.get('q') || '').trim().toLowerCase();

  const products = useMemo(() => {
    if (!catalog) return [];
    let list = catalog.products;
    if (kat === 'hemat') list = list.filter((p) => p.price_band === 'hemat');
    else if (SPECIAL.some(([k]) => k === kat)) list = list.filter((p) => p.tags.includes(kat));
    else if (kat) list = list.filter((p) => p.category === kat);
    if (q) list = list.filter((p) => `${p.name} ${p.description} ${p.variants.map((v) => v.label).join(' ')}`.toLowerCase().includes(q));
    return [...list].sort((a, b) => Number(b.is_available) - Number(a.is_available));
  }, [catalog, kat, q]);

  const container = 'mx-auto w-full max-w-7xl px-4 md:px-8';
  if (catalogError) return <div className={`${container} py-7`}><ErrorState message={catalogError} onRetry={loadCatalog} /></div>;
  if (!catalog) return <div className={`${container} py-7`}><PageLoader label="Memuat menu…" /></div>;
  const s = catalog.settings;
  const setKat = (k) => { const n = new URLSearchParams(params); if (k) n.set('kategori', k); else n.delete('kategori'); setParams(n, { replace: true }); };
  const setQuery = (v) => { const n = new URLSearchParams(params); if (v) n.set('q', v); else n.delete('q'); setParams(n, { replace: true }); };

  return (
    <div className="flex flex-col">
      <StatusStrip s={s} />
      <HeroSlider />
      <SuasanaSection />
      <MenuMarquee />
      <MethodSection />

      <section id="menu" aria-labelledby="menu-title" className="scroll-mt-[72px] bg-[#FBF8F3] font-brand">
        <div className={`${container} py-14 md:py-20`}>
          <header>
            <h2 id="menu-title" className="text-[30px] font-extrabold tracking-[-0.02em] text-ink md:text-[44px]">Menu Lengkap</h2>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted md:text-[17px]">
              Temukan berbagai pilihan menu dan pesan dengan mudah melalui Nanakoe Café.
            </p>
          </header>

          <div className="mt-10 grid grid-cols-1 gap-6 md:mt-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
            <div className="min-w-0">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-5">
                <form
                  role="search"
                  onSubmit={(e) => { e.preventDefault(); const input = e.currentTarget.querySelector('input'); if (input) input.blur(); }}
                  className="flex w-full items-center gap-2 rounded-full bg-emerald/10 p-1.5 md:max-w-[560px]"
                >
                  <label className="flex min-w-0 flex-1 items-center gap-2.5 rounded-full bg-white px-4 py-2.5 shadow-[0_1px_3px_rgba(30,94,69,0.12)] focus-within:ring-2 focus-within:ring-emerald/40">
                    <Search className="size-[18px] shrink-0 text-emerald" aria-hidden="true" />
                    <input
                      type="search"
                      value={params.get('q') || ''}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Cari menu favoritmu…"
                      aria-label="Cari menu"
                      maxLength={60}
                      className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted/70 [&::-webkit-search-cancel-button]:hidden"
                    />
                    {params.get('q') && (
                      <button type="button" onClick={() => setQuery('')} aria-label="Hapus pencarian" className="grid size-7 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-cocoa-50 hover:text-ink">
                        <X className="size-4" />
                      </button>
                    )}
                  </label>
                  <button type="submit" className="shrink-0 rounded-full bg-emerald px-5 py-2.5 text-[14px] font-bold text-white shadow-[0_4px_10px_rgba(30,94,69,0.25)] transition-colors hover:bg-emerald-700 md:px-7">
                    Cari
                  </button>
                </form>
                {q && (
                  <p className="text-sm text-muted">
                    Hasil "<span className="font-semibold text-ink">{q}</span>" ·{' '}
                    <button onClick={() => setQuery('')} className="font-semibold text-emerald underline underline-offset-2 hover:text-emerald-700">hapus</button>
                  </p>
                )}
              </div>

              <nav className="scrollbar-none -mx-4 mb-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-3 pt-1 lg:mx-0 lg:flex-wrap lg:px-0" aria-label="Kategori">
                <button className={chipCls(!kat)} aria-pressed={!kat} onClick={() => setKat('')}>Semua</button>
                {SPECIAL.map(([k, l]) => <button key={k} className={chipCls(kat === k)} aria-pressed={kat === k} onClick={() => setKat(k)}>{l}</button>)}
                <span aria-hidden="true" className="mx-1 hidden h-6 w-px shrink-0 self-center bg-cocoa/20 lg:block" />
                {catalog.categories.map((c) => <button key={c.slug} className={chipCls(kat === c.slug)} aria-pressed={kat === c.slug} onClick={() => setKat(c.slug)}>{c.label}</button>)}
              </nav>

              {!products.length && <p className="rounded-2xl border border-cocoa/10 bg-white p-8 text-center text-muted">Menu tidak ditemukan.</p>}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5">
                {products.map((p) => <MenuCard key={p.id} p={p} storeOpen={canOrder(s)} onOpen={() => setSel(p)} />)}
              </div>
            </div>

            <aside id="keranjang" className="hidden flex-col gap-4 lg:flex">
              <div className="sticky top-24 -m-1 flex max-h-[calc(100svh-7rem)] flex-col gap-4 overflow-y-auto p-1 pb-20 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <CartPanel />
              </div>
            </aside>
          </div>
        </div>
      </section>

      {cartView.count > 0 && (
        <Link to="/keranjang" className="fixed bottom-[79px] left-3 right-[82px] z-20 flex items-center gap-2 rounded-full bg-emerald-700 py-1.5 pl-1.5 pr-1.5 font-brand text-white shadow-[0_10px_24px_rgba(23,75,55,0.3)] lg:hidden">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/15"><ShoppingBag className="size-4" /></span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-[11.5px] text-white/80">{cartView.count} item di keranjang</span>
            <strong className="block text-[14.5px]">{rupiah(cartView.total)}</strong>
          </span>
          <span className="shrink-0 whitespace-nowrap rounded-full bg-white px-3 py-2.5 text-[12.5px] font-bold text-emerald">{canOrder(s) ? 'Lihat keranjang' : 'Cafe tutup'}</span>
        </Link>
      )}
      {sel && <ProductSheet product={sel} onClose={() => setSel(null)} />}
    </div>
  );
}
