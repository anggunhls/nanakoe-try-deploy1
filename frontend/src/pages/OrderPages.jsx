import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CalendarClock, Check, ChefHat, ClipboardCheck, Copy, Info, MessageCircle, PackageCheck, Printer, Receipt, RefreshCw, Store, Motorbike,
} from 'lucide-react';
import { api, fmtDateTime, fmtSchedule, fmtTime, mediaUrl, rupiah, statusLabel, waLink } from '../api/client';
import { useApp } from '../context/AppContext';
import { MethodBadge, StatusBadge } from '../components/OrderBadges';
import { Button, ErrorState, FullPageMessage, Notice, PageHeader, PageLoader, ProductImage, Stars } from '../components/ui';

const FINAL = ['selesai', 'dibatalkan'];
const ONGOING = ['menunggu_pembayaran', 'pesanan_masuk', 'diproses', 'siap'];

function useOrder(code, poll) {
  const [o, setO] = useState(null);
  const [err, setErr] = useState('');
  const load = useCallback(() => api.get(`/orders/${code}`).then(setO).catch((e) => setErr(e.message)), [code]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (!poll || !o || FINAL.includes(o.status)) return undefined;
    const iv = setInterval(load, 8000); 
    return () => clearInterval(iv);
  }, [poll, o, load]);
  return { o, setO, err, load };
}

const itemMeta = (i) => [i.variant, i.temperature, ...(i.addons || []).map((a) => `+${a.name}`)].filter(Boolean).join(' · ');
const findProduct = (catalog, name) => (catalog && name ? catalog.products.find((p) => p.name.toLowerCase() === name.toLowerCase()) : null);
function Thumb({ catalog, name, className = 'size-14' }) {
  const p = findProduct(catalog, name);
  return (
    <ProductImage
      src={p && mediaUrl(p.image_url)}
      name={name}
      kelompok={p ? p.kelompok : 'makanan'}
      tone="brand"
      className={`shrink-0 rounded-xl bg-cocoa-50 [&_span]:text-base ${className}`}
    />
  );
}

const TABS = [['semua', 'Semua'], ['berjalan', 'Berjalan'], ['selesai', 'Selesai']];
const cancelNote = (o) => (o.refund_status === 'perlu_refund' ? 'Dibatalkan oleh cafe · menunggu refund'
  : o.refund_status === 'sudah_refund' ? 'Dibatalkan oleh cafe · refund sudah dikirim'
    : 'Pembayaran tidak diselesaikan');

function orderAction(o) {
  const detail = `/pesanan/${o.code}`;
  if (o.status === 'menunggu_pembayaran') return { to: `/pesanan/${o.code}/bayar`, label: 'Bayar sekarang', cls: 'bg-emerald text-white hover:bg-emerald-700 shadow-[0_6px_14px_rgba(30,94,69,0.22)]' };
  if (ONGOING.includes(o.status)) return { to: detail, label: 'Lihat status', cls: 'bg-emerald text-white hover:bg-emerald-700 shadow-[0_6px_14px_rgba(30,94,69,0.22)]' };
  if (o.status === 'selesai') return { to: '/#menu', label: 'Pesan lagi', cls: 'bg-emerald/10 text-emerald hover:bg-emerald/15' };
  return { to: detail, label: 'Lihat detail', cls: 'border border-cocoa/25 bg-white text-ink hover:border-emerald hover:text-emerald' };
}

function OrderThumbs({ o, catalog, size = 'size-14' }) {
  const more = o.items.length - 2;
  return (
    <div className="flex items-center gap-2">
      {o.items.slice(0, 2).map((i, k) => (
        <div key={k} className="relative">
          <Thumb catalog={catalog} name={i.name} className={size} />
          {k === 1 && more > 0 && <span className="absolute -bottom-1.5 -right-1.5 rounded-full bg-emerald px-1.5 py-0.5 text-[10px] font-bold text-white ring-2 ring-white">+{more}</span>}
        </div>
      ))}
    </div>
  );
}

function OrderNames({ o }) {
  const more = o.items.length - 2;
  return (
    <p className="text-[13.5px] text-muted">
      {o.items.slice(0, 2).map((i) => `${i.name} ×${i.qty}`).join(', ')}
      {more > 0 && <span className="font-semibold text-emerald"> +{more} menu lainnya</span>}
    </p>
  );
}

function OrderRow({ o, catalog }) {
  const detail = o.status === 'menunggu_pembayaran' ? `/pesanan/${o.code}/bayar` : `/pesanan/${o.code}`;
  const act = orderAction(o);
  const btn = `relative z-10 inline-flex h-11 items-center justify-center rounded-full px-5 text-[14px] font-bold transition-colors ${act.cls}`;
  const stretched = 'after:absolute after:inset-0 after:rounded-2xl after:content-[""]';
  return (
    <li className="relative rounded-2xl border border-cocoa/10 bg-white shadow-[0_1px_2px_rgba(102,79,73,0.06)] transition hover:border-emerald/30 hover:shadow-[0_12px_28px_rgba(102,79,73,0.10)]">
      <div className="hidden grid-cols-[132px_minmax(0,1.5fr)_minmax(0,1.1fr)_120px_160px_150px] items-center gap-5 p-5 lg:grid">
        <OrderThumbs o={o} catalog={catalog} />
        <div className="min-w-0">
          <Link to={detail} className={`text-[16px] font-bold text-ink ${stretched}`}>{o.code}</Link>
          <OrderNames o={o} />
          {o.status === 'dibatalkan' && <p className="mt-0.5 text-[13px] font-medium text-danger">{cancelNote(o)}</p>}
        </div>
        <div className="flex flex-col items-start gap-1.5">
          <MethodBadge method={o.method} />
          <span className="text-[13px] text-muted">Dipesan {fmtDateTime(o.created_at)}</span>
        </div>
        <div><span className="text-[12.5px] text-muted">Total</span><strong className="block text-[16px] text-ink">{rupiah(o.total)}</strong></div>
        <div><StatusBadge status={o.status} method={o.method} /></div>
        <Link to={act.to} className={btn}>{act.label}</Link>
      </div>

      <div className="flex flex-col gap-3.5 p-4 sm:p-5 lg:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link to={detail} className={`whitespace-nowrap text-[16px] font-bold text-ink ${stretched}`}>{o.code}</Link>
          <StatusBadge status={o.status} method={o.method} />
        </div>
        <div className="grid grid-cols-2 gap-3 text-[13px]">
          <div><span className="text-muted">Total</span><strong className="block text-[15px] text-ink">{rupiah(o.total)}</strong></div>
          <div className="text-right"><span className="text-muted">Dipesan</span><span className="block text-ink">{fmtDateTime(o.created_at)}</span></div>
        </div>
        <MethodBadge method={o.method} />
        <div>
          <p className="mb-2 text-[12.5px] font-semibold text-ink">Menu</p>
          <div className="flex items-center gap-3">
            <OrderThumbs o={o} catalog={catalog} size="size-16" />
            <div className="min-w-0"><OrderNames o={o} /></div>
          </div>
          {o.status === 'dibatalkan' && <p className="mt-2 text-[13px] font-medium text-danger">{cancelNote(o)}</p>}
        </div>
        <Link to={act.to} className={`${btn} w-full`}>{act.label}</Link>
      </div>
    </li>
  );
}

export function OrdersList() {
  const { catalog } = useApp();
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');
  const [tab, setTab] = useState('semua');
  const load = useCallback(() => api.get('/orders').then(setList).catch((e) => setErr(e.message)), []);
  useEffect(() => { load(); }, [load]);
  if (err) return <ErrorState message={err} onRetry={load} />;
  if (!list) return <PageLoader />;

  if (!list.length) {
    return (
      <FullPageMessage
        visual={<span className="grid size-24 place-items-center rounded-full bg-emerald/10 text-emerald"><Receipt className="size-10" /></span>}
        title="Belum ada pesanan"
        actions={<Link to="/#menu" className="btn-primary px-7">Mulai pesan</Link>}
      >
        Yuk, pilih menu favoritmu dan buat pesanan pertamamu di NanaKoe.
      </FullPageMessage>
    );
  }

  const shown = list.filter((o) => tab === 'semua' || (tab === 'berjalan' ? ONGOING.includes(o.status) : !ONGOING.includes(o.status)));

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 font-brand">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-[30px] font-extrabold tracking-[-0.02em] text-ink md:text-[40px]">Pesanan Saya</h1>
          <p className="mt-1 text-[15px] text-muted">Pantau pesanan yang sedang berjalan dan lihat pesanan sebelumnya.</p>
        </div>
        <div role="tablist" aria-label="Saring pesanan" className="flex self-stretch rounded-full bg-emerald/10 p-1 md:self-auto">
          {TABS.map(([k, l]) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={tab === k}
              onClick={() => setTab(k)}
              className={`flex-1 whitespace-nowrap rounded-full px-5 py-2 text-[14px] font-semibold transition md:flex-none md:px-6 ${tab === k ? 'bg-white text-ink shadow-[0_2px_8px_rgba(30,94,69,0.15)]' : 'text-muted hover:text-emerald'}`}
            >
              {l}
            </button>
          ))}
        </div>
      </header>

      {!shown.length && (
        <p className="rounded-2xl border border-cocoa/10 bg-white p-10 text-center text-muted">
          {tab === 'berjalan' ? 'Tidak ada pesanan yang sedang berjalan.' : 'Belum ada pesanan yang selesai.'}
        </p>
      )}
      <ul className="flex flex-col gap-3">
        {shown.map((o) => <OrderRow key={o.code} o={o} catalog={catalog} />)}
      </ul>
    </div>
  );
}

function ProgressPill({ steps, reached, current, times }) {
  const n = steps.length;
  return (
    <div className="pt-1">
      <div className="relative rounded-full bg-emerald/10 p-1.5">
        <div
          aria-hidden="true"
          className="absolute inset-y-1.5 left-1.5 rounded-full bg-gradient-to-r from-emerald-700 to-emerald transition-[width] duration-700"
          style={{ width: `calc((100% - 12px - 44px) * ${reached / (n - 1)} + 44px)` }}
        />
        <ol className="relative flex justify-between" aria-label="Progres pesanan">
          {steps.map((st, i) => {
            const done = i < reached || (i === reached && current === -1);
            const cur = i === current;
            const Icon = done ? Check : st.icon;
            return (
              <li key={st.label} aria-current={cur ? 'step' : undefined}
                className={`grid size-11 place-items-center rounded-full bg-white transition ${done || cur ? 'text-emerald' : 'text-muted/50'} ${cur ? 'ring-4 ring-white/40' : ''}`}>
                <Icon className="size-5" aria-hidden="true" />
                <span className="sr-only">{st.label}{done ? ' (selesai)' : cur ? ' (sekarang)' : ''}</span>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="relative mt-2 flex h-11 justify-between" aria-hidden="true">
        {steps.map((st, i) => {
          const pos = i === 0 ? 'left-0 text-left' : i === n - 1 ? 'right-0 text-right' : 'left-1/2 -translate-x-1/2 text-center';
          return (
            <div key={st.label} className="relative w-11">
              <div className={`absolute top-0 w-[76px] sm:w-[112px] ${pos}`}>
                <span className={`block text-[12px] font-semibold leading-tight ${i <= reached ? 'text-ink' : 'text-muted'}`}>{st.label}</span>
                {times[i] && <span className="block text-[11px] text-muted">{times[i]}</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PickupCard({ o, s }) {
  const del = o.method === 'delivery';
  return (
    <div className="flex flex-col gap-4 rounded-3xl border border-cocoa/10 bg-white p-5 shadow-[0_1px_2px_rgba(102,79,73,0.06)] md:p-6">
      <div className="flex items-start gap-3">
        <span className={`grid size-12 shrink-0 place-items-center rounded-full ${del ? 'bg-cocoa-50 text-cocoa' : 'bg-emerald/10 text-emerald'}`}>
          {del ? <Motorbike className="size-5" /> : <Store className="size-5" />}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[12.5px] text-muted">{del ? 'Diantar ke alamatmu' : 'Ambil di'}</span>
            <MethodBadge method={o.method} />
          </div>
          <strong className="mt-0.5 block text-[15.5px] text-ink">{del ? 'Delivery COD' : s.cafe_name}</strong>
          <p className="mt-0.5 text-[13px] leading-relaxed text-muted">{del ? o.address : s.address}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 border-t border-cocoa/10 pt-4 text-[14px] font-semibold text-ink">
        <CalendarClock className="size-4 text-emerald" />{fmtSchedule(o.scheduled_at)}
      </div>
      {del ? <>
        <p className="flex items-start gap-2.5 rounded-2xl border border-cocoa/15 bg-[#FBF8F3] p-3.5 text-[13px] leading-relaxed text-ink">
          <Info className="mt-0.5 size-4 shrink-0 text-cocoa" />Ongkir dibayar tunai (COD) ke kurir saat pesanan tiba.
        </p>
        <a target="_blank" rel="noopener noreferrer" href={waLink(s.whatsapp, `Halo NANAKOE, saya ingin bertanya tentang pengantaran pesanan ${o.code}.`)}
          className="flex h-11 items-center justify-center gap-2 rounded-full bg-emerald/10 text-[14px] font-bold text-emerald transition-colors hover:bg-emerald/15">
          <MessageCircle className="size-4" />Chat admin via WhatsApp
        </a>
      </> : (
        <p className="flex items-start gap-2.5 rounded-2xl border border-emerald/20 bg-emerald/5 p-3.5 text-[13px] leading-relaxed text-ink">
          <Receipt className="mt-0.5 size-4 shrink-0 text-emerald" />Tunjukkan ID pesanan atau struk digital saat mengambil pesanan.
        </p>
      )}
    </div>
  );
}

export function OrderStatus() {
  const { code } = useParams();
  const { catalog, toast } = useApp();
  const { o, setO, err, load } = useOrder(code, true);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  if (err) return <ErrorState message={err} onRetry={load} />;
  if (!o || !catalog) return <PageLoader />;
  const s = catalog.settings;
  const del = o.method === 'delivery';
  const keys = ['pesanan_masuk', 'diproses', 'siap', 'selesai'];
  const steps = [
    { label: 'Pesanan Masuk', icon: ClipboardCheck },
    { label: 'Diproses', icon: ChefHat },
    { label: del ? 'Diantar Kurir' : 'Siap Diambil', icon: del ? Motorbike : Store },
    { label: 'Selesai', icon: PackageCheck },
  ];
  const idx = keys.indexOf(o.status);
  const at = (k) => { const e = o.events.find((x) => x.status === k); return e ? fmtTime(e.created_at) : ''; };
  const H = {
    menunggu_pembayaran: ['Menunggu pembayaran', 'Selesaikan pembayaran sebelum batas waktu agar pesanan diproses.'],
    pesanan_masuk: ['Pesananmu sudah diterima', 'Pembayaran berhasil. Cafe akan segera memproses pesananmu.'],
    diproses: ['Pesananmu sedang disiapkan', 'Sedang kami siapkan dengan sepenuh hati.'],
    siap: del ? ['Pesanan sedang diantar kurir', 'Siapkan uang tunai untuk ongkir (COD) saat kurir tiba.'] : ['Pesanan siap diambil!', 'Tunjukkan ID pesanan atau struk digital di kasir.'],
    selesai: ['Pesanan selesai', 'Terima kasih sudah memesan di NANAKOE!'],
    dibatalkan: ['Pesanan dibatalkan', o.cancel_reason || ''],
  }[o.status];

  async function review(e) {
    e.preventDefault();
    if (!rating) { toast('Pilih rating 1–5 dulu.', 'error'); return; }
    setBusy(true);
    try { setO(await api.post(`/orders/${code}/feedback`, { rating, comment })); toast('Terima kasih atas ulasannya!'); } catch (ex) { toast(ex.message, 'error'); } finally { setBusy(false); }
  }

  const showProgress = !['menunggu_pembayaran', 'dibatalkan'].includes(o.status);
  const isDone = o.status === 'selesai';

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5 font-brand">
      <PageHeader
        title="Status Pesanan"
        backTo="/pesanan"
        backLabel="Kembali ke Pesanan Saya"
        breadcrumb={<><Link to="/pesanan" className="hover:text-emerald">Pesanan Saya</Link> / <span className="text-ink">{o.code}</span></>}
        aside={!FINAL.includes(o.status) && <span className="flex items-center gap-1.5 text-[12.5px] text-muted"><RefreshCw className="size-3.5" />Status diperbarui otomatis</span>}
        mobileBelow={!FINAL.includes(o.status) && <span className="flex items-center gap-1.5 text-[12.5px] text-muted"><RefreshCw className="size-3.5" />Status diperbarui otomatis</span>}
      />
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
        <section className="flex flex-col gap-5 rounded-3xl border border-cocoa/10 bg-white p-5 shadow-[0_1px_2px_rgba(102,79,73,0.06)] md:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2"><StatusBadge status={o.status} method={o.method} /><MethodBadge method={o.method} /></div>
            <span className="text-[12.5px] text-muted">Dipesan {fmtDateTime(o.created_at)}</span>
          </div>
          <div>
            <h2 className="text-[24px] font-extrabold tracking-[-0.02em] text-ink md:text-[28px]">{H[0]}</h2>
            {H[1] && <p className="mt-1 text-[15px] text-muted">{H[1]}</p>}
          </div>

          {showProgress && (
            <ProgressPill
              steps={steps}
              reached={isDone ? steps.length - 1 : idx}
              current={isDone ? -1 : idx}
              times={keys.map(at)}
            />
          )}

          <div className="flex items-center justify-between gap-3 rounded-2xl border border-cocoa/10 px-4 py-3">
            <div><span className="text-[12.5px] text-muted">ID Pesanan</span><strong className="block text-[16px] text-ink">{o.code}</strong></div>
            <button className="btn-outline btn-sm" onClick={() => navigator.clipboard.writeText(o.code).then(() => toast('ID pesanan disalin'))}><Copy className="size-4" />Salin</button>
          </div>

          {o.status === 'menunggu_pembayaran' && <Link to={`/pesanan/${o.code}/bayar`} className="btn-primary min-h-12">Lanjutkan pembayaran</Link>}
          {o.status === 'dibatalkan' && o.refund_status === 'perlu_refund' && <>
            <Notice tone="error" title="Refund diproses lewat WhatsApp">Admin NANAKOE akan menghubungimu untuk pengembalian dana {rupiah(o.total)}. Proses refund dilakukan di luar sistem.</Notice>
            <a className="btn-primary self-start" target="_blank" rel="noopener noreferrer" href={waLink(s.whatsapp, `Halo Admin NANAKOE, pesanan saya ${o.code} dibatalkan. Saya ingin menanyakan proses refund.`)}><MessageCircle className="size-4" />Hubungi Admin soal refund</a>
          </>}
          {o.status === 'dibatalkan' && o.refund_status === 'sudah_refund' && <Notice tone="success" title="Refund sudah dikirim">Cafe sudah mengirim pengembalian dana. Hubungi admin jika belum kamu terima.</Notice>}

          {isDone && (
            <div className="rounded-2xl bg-[#FBF8F3] p-4 md:p-5">
              {o.feedback ? <><strong className="text-ink">Ulasanmu</strong><div className="my-1.5"><Stars value={o.feedback.rating} /></div>{o.feedback.comment && <p className="text-sm text-ink">{o.feedback.comment}</p>}</>
                : <form onSubmit={review} className="flex flex-col gap-3">
                  <div><strong className="text-[16px] text-ink">Bagaimana pesananmu?</strong><p className="text-[13px] text-muted">Beri rating dan ceritakan pengalamanmu.</p></div>
                  <div className="flex gap-1" role="radiogroup" aria-label="Rating">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} bintang`} aria-pressed={rating === n} className="transition-transform hover:scale-110">
                        <svg viewBox="0 0 24 24" className={`size-8 ${n <= rating ? 'fill-[#E2A53B] text-[#E2A53B]' : 'fill-none text-[#D9D4CA]'}`} stroke="currentColor" strokeWidth="1.8"><path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4 6.5 20.3l1-6.2L3 9.7l6.2-.9L12 3z" /></svg>
                      </button>
                    ))}
                  </div>
                  <textarea className="input min-h-20" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={300} placeholder="Ceritakan pengalamanmu (opsional)" />
                  <Button className="btn-primary self-start px-6" loading={busy}>Kirim ulasan</Button>
                </form>}
            </div>
          )}
        </section>

        <aside className="flex flex-col gap-4">
          <PickupCard o={o} s={s} />
          <div className="flex flex-col gap-4 rounded-3xl border border-cocoa/10 bg-white p-5 shadow-[0_1px_2px_rgba(102,79,73,0.06)] md:p-6">
            <div className="flex items-center justify-between"><h2 className="text-[17px] font-bold text-ink">Ringkasan Pesanan</h2><span className="text-[12.5px] text-muted">{o.items.reduce((n, i) => n + i.qty, 0)} porsi</span></div>
            <ul className="flex flex-col gap-3.5">
              {o.items.map((i, k) => (
                <li key={k} className="flex items-center gap-3">
                  <Thumb catalog={catalog} name={i.name} className="size-14" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold leading-snug text-ink">{i.name}</p>
                    <p className="text-[12.5px] text-muted">{itemMeta(i)}{itemMeta(i) ? ' · ' : ''}{i.qty} × {rupiah(i.unit_price)}</p>
                  </div>
                  <span className="whitespace-nowrap font-semibold text-ink">{rupiah(i.unit_price * i.qty)}</span>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between border-t border-dashed border-cocoa/20 pt-4"><span className="text-ink">Total</span><strong className="text-[20px] text-emerald">{rupiah(o.total)}</strong></div>
            <div className="flex items-center justify-between gap-2 text-[13px] text-muted">
              <span>{o.payment_method ? `Dibayar via ${o.payment_method === 'va' ? 'Virtual Account' : 'QRIS'}` : 'Belum dibayar'}</span>
              {o.payment_status === 'lunas' && (
                <span className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${o.refund_status === 'perlu_refund' ? 'bg-[#FBEAE8] text-danger' : 'bg-emerald/10 text-emerald'}`}>
                  {o.refund_status === 'perlu_refund' ? 'Menunggu refund' : o.refund_status === 'sudah_refund' ? 'Sudah direfund' : 'Lunas'}
                </span>
              )}
            </div>
          </div>
          {o.payment_status === 'lunas' && <Link to={`/pesanan/${o.code}/struk`} className="btn-primary min-h-12 text-[15px]"><Receipt className="size-4" />Lihat Struk Digital</Link>}
          {!del && <a className="flex items-center justify-center gap-2 py-1 text-sm font-semibold text-emerald hover:underline" target="_blank" rel="noopener noreferrer" href={waLink(s.whatsapp, `Halo NANAKOE, saya ingin bertanya tentang pesanan ${o.code}.`)}><MessageCircle className="size-4" />Hubungi cafe via WhatsApp</a>}
        </aside>
      </div>
    </div>
  );
}

export function ReceiptPage() {
  const { code } = useParams();
  const { catalog } = useApp();
  const { o, err, load } = useOrder(code, false);
  if (err) return <ErrorState message={err} onRetry={load} />;
  if (!o || !catalog) return <PageLoader />;
  if (o.payment_status !== 'lunas') return <ErrorState message="Struk tersedia setelah pembayaran berhasil." />;
  const s = catalog.settings;
  const logo = s.logo_url ? mediaUrl(s.logo_url) : null;
  const Row = ({ a, b }) => <div className="flex justify-between gap-4 py-0.5 text-[13px]"><span className="text-muted">{a}</span><span className="text-right font-medium text-ink">{b}</span></div>;
  const dashed = 'my-4 border-t-2 border-dashed border-cocoa/20';

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-7 font-brand">
      <div className="w-full">
        <PageHeader
          title="Struk Digital"
          backTo={`/pesanan/${o.code}`}
          backLabel="Kembali ke status pesanan"
          centered
          description="Simpan atau tunjukkan struk ini saat mengambil pesanan."
          mobileBelow={<p className="mt-2 text-center text-[14px] text-muted">Simpan atau tunjukkan struk ini saat mengambil pesanan.</p>}
        />
      </div>

      <div className="w-full max-w-[430px]">
        <div className="[filter:drop-shadow(0_16px_26px_rgba(102,79,73,0.14))]">
          <article className="rounded-t-2xl bg-white px-6 pb-5 pt-8 sm:px-7">
            <header className="flex flex-col items-center text-center">
              {logo && <img src={logo} alt={`Logo ${s.cafe_name}`} className="mb-3 size-20 rounded-full object-contain" />}
              <h2 className="text-[18px] font-extrabold uppercase tracking-[0.06em] text-ink">{s.cafe_name}</h2>
              <p className="mt-1 max-w-xs text-[12px] leading-relaxed text-muted">{s.address}</p>
              <p className="mt-1 text-[12px] font-semibold text-ink">{fmtDateTime(o.paid_at)}</p>
            </header>

            <div className={dashed} />
            <h3 className="text-[22px] font-extrabold tracking-[-0.01em] text-ink">STRUK</h3>
            <div className="mt-2">
              <Row a="ID Pesanan" b={<strong className="font-bold">{o.code}</strong>} />
              <Row a="Nama" b={o.customer_name} />
              <Row a="Metode" b={`${o.method === 'delivery' ? 'Delivery' : 'Pickup'} · ${fmtSchedule(o.scheduled_at)}`} />
              <Row a="Pembayaran" b={<>{o.payment_method === 'va' ? 'Virtual Account' : 'QRIS'} · <strong className="text-emerald">LUNAS</strong></>} />
            </div>

            <table className="mt-4 w-full text-[13px]">
              <thead>
                <tr className="text-[11px] font-bold uppercase tracking-[0.05em] text-ink">
                  <th className="pb-2 text-left font-bold">Menu</th>
                  <th className="w-10 pb-2 text-center font-bold">Qty</th>
                  <th className="hidden w-[82px] pb-2 text-right font-bold sm:table-cell">Harga</th>
                  <th className="w-[86px] pb-2 text-right font-bold">Total</th>
                </tr>
              </thead>
              <tbody className="align-top">
                {o.items.map((i, k) => (
                  <tr key={k}>
                    <td className="py-1.5 pr-2 text-ink">
                      {i.name}
                      {itemMeta(i) && <span className="block text-[11.5px] text-muted">{itemMeta(i)}</span>}
                      <span className="block text-[11.5px] text-muted sm:hidden">@ {rupiah(i.unit_price)}</span>
                    </td>
                    <td className="py-1.5 text-center text-ink">{i.qty}</td>
                    <td className="hidden py-1.5 text-right text-ink sm:table-cell">{rupiah(i.unit_price)}</td>
                    <td className="py-1.5 text-right font-semibold text-ink">{rupiah(i.unit_price * i.qty)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className={dashed} />
            <div className="flex items-center justify-between">
              <span className="text-[16px] font-extrabold text-ink">TOTAL</span>
              <strong className="text-[20px] font-extrabold text-emerald">{rupiah(o.total)}</strong>
            </div>
            {o.method === 'delivery' && <p className="mt-1 text-[12px] text-muted">Ongkir tidak termasuk, dibayar COD ke kurir.</p>}
            {o.status === 'dibatalkan' && <p className="mt-1 text-[12px] text-danger">Pesanan dibatalkan · {o.refund_status === 'sudah_refund' ? 'refund sudah dikirim' : 'refund diproses via WhatsApp'}.</p>}

            <div className={dashed} />
            <p className="text-center text-[13px] leading-relaxed text-muted">Tunjukkan struk ini atau ID pesanan saat mengambil pesanan.</p>
            <p className="mt-2 text-center text-[22px] font-extrabold tracking-[-0.01em] text-emerald">Terima Kasih!</p>
          </article>
          <div aria-hidden="true" className="h-3 bg-[radial-gradient(circle_at_8px_12px,transparent_7px,#fff_7.5px)] bg-[length:16px_12px] bg-repeat-x" />
        </div>
      </div>

      <div className="no-print flex flex-col items-center gap-2.5">
        <div className="flex flex-wrap justify-center gap-3">
          <button className="btn-primary px-6" onClick={() => window.print()}><Printer className="size-4" />Simpan PDF / Cetak Struk</button>
          <Link className="btn-outline px-6" to={`/pesanan/${o.code}`}>Kembali ke status</Link>
        </div>
        <p className="max-w-sm text-center text-[12.5px] leading-relaxed text-muted">Untuk menyimpan, pilih <strong className="font-semibold text-ink">Simpan sebagai PDF</strong> (Save as PDF) pada bagian tujuan/printer di jendela yang muncul.</p>
      </div>
    </div>
  );
}
