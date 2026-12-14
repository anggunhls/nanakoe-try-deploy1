import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams, useSearchParams } from 'react-router-dom';
import { Bag, Check, ChevronLeft, ChevronRight, Clock, MessageCircle, Receipt, Search } from '../../lib/icons';
import { api, displayPhone, fmtDateTime, fmtSchedule, fmtTime, rupiah, statusLabel, waLink } from '../../api/client';
import { useApp } from '../../context/AppContext';
import { Button, ErrorState, Notice, PageLoader } from '../../components/ui';
import { MethodBadge, STATUS_STYLE, StatusBadge } from '../../components/OrderBadges';
import { AdminPageHeader } from './AdminLayout';

const ACT = { pesanan_masuk: ['diproses', 'Proses'], diproses: ['siap', null], siap: ['selesai', 'Selesai'] };
const nextLabel = (o) => (ACT[o.status] ? ACT[o.status][1] || (o.method === 'delivery' ? 'Serahkan ke Kurir' : 'Siap Diambil') : null);
const RefundBadge = () => <span className="inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full bg-[#FBEAE8] px-2.5 py-0.5 text-[12px] font-semibold text-danger"><span className="size-1.5 rounded-full bg-current" />Perlu refund</span>;
const sectionCls = 'rounded-2xl border border-cocoa/10 bg-white p-5 shadow-[0_1px_2px_rgba(102,79,73,0.06)] md:p-6';
const sectionTitle = 'text-[16px] font-bold text-ink';
const COLS = 'lg:grid-cols-[1.1fr_1.1fr_1.6fr_1fr_.85fr_1fr_1.25fr]';

export default function AdminOrders() {
  const [params, setParams] = useSearchParams();
  const { toast } = useApp();
  const { refreshSummary } = useOutletContext();
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState('');
  const [q, setQ] = useState(params.get('q') || '');
  const status = params.get('status') || '';
  const period = params.get('period') || 'today';

  const load = useCallback(() => api.get('/admin/orders', { params: { status, q: params.get('q') || '', period } }).then(setData).catch((e) => setErr(e.message)), [status, period, params]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { const h = () => load(); window.addEventListener('nanakoe:new-order', h); return () => window.removeEventListener('nanakoe:new-order', h); }, [load]);
  const setP = (k, v) => { const n = new URLSearchParams(params); if (v) n.set(k, v); else n.delete(k); setParams(n); };

  async function advance(o) {
    setBusy(o.code);
    try { await api.post(`/admin/orders/${o.code}/status`, { next: ACT[o.status][0] }); toast(`${o.code} → ${statusLabel(ACT[o.status][0], o.method)}`); await load(); refreshSummary(); }
    catch (e) { toast(e.message, 'error'); } finally { setBusy(''); }
  }

  if (err) return <ErrorState message={err} onRetry={() => { setErr(''); load(); }} />;
  if (!data) return <PageLoader />;
  const c = data.counts;
  const total = Object.values(c).reduce((a, b) => a + b, 0);
  const stats = [['pesanan_masuk', 'Pesanan Masuk', 'menunggu diproses', Receipt], ['diproses', 'Diproses', 'sedang disiapkan', Clock],
    ['siap', 'Siap Diambil / Diantar', 'menunggu diambil / diantar', Bag], ['selesai', 'Selesai', period === 'all' ? 'semua waktu' : 'hari ini', Check]];

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader title="Pesanan Masuk" description={`${new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'full' }).format(new Date())} · daftar diperbarui otomatis`} />

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {stats.map(([k, l, sub, Icon]) => (
          <button key={k} onClick={() => setP('status', k)} aria-pressed={status === k}
            className={`flex flex-col items-start gap-2 rounded-2xl border bg-white p-4 text-left shadow-[0_1px_2px_rgba(102,79,73,0.06)] transition-colors md:p-5 ${status === k ? 'border-emerald ring-2 ring-emerald/15' : 'border-cocoa/10 hover:border-emerald/40'}`}>
            <span className="flex items-center gap-2.5 text-[13px] font-semibold text-muted"><span className={`grid size-9 shrink-0 place-items-center rounded-full ${STATUS_STYLE[k]}`}><Icon className="size-4" /></span><span className="leading-tight">{l}</span></span>
            <strong className="text-[32px] font-extrabold leading-none tracking-[-0.02em] text-ink">{c[k]}</strong>
            <small className="text-[12px] text-muted">{sub}</small>
          </button>
        ))}
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <nav className="scrollbar-none -mx-4 flex w-[calc(100%+2rem)] min-w-0 gap-2 overflow-x-auto px-4 pb-1 pt-0.5 lg:mx-0 lg:w-auto lg:flex-1 lg:px-0" aria-label="Filter status">
          <button className={`chip ${!status ? 'chip-active' : ''}`} onClick={() => setP('status', '')}>Semua <small className="opacity-70">{total}</small></button>
          {[['pesanan_masuk', 'Pesanan Masuk'], ['diproses', 'Diproses'], ['siap', 'Siap'], ['selesai', 'Selesai'], ['dibatalkan', 'Dibatalkan']].map(([k, l]) => (
            <button key={k} className={`chip ${status === k ? 'chip-active' : ''}`} onClick={() => setP('status', k)}>{l} <small className="opacity-70">{c[k]}</small></button>
          ))}
        </nav>
        <form className="flex w-full gap-2 lg:w-auto lg:flex-none" onSubmit={(e) => { e.preventDefault(); setP('q', q.trim()); }}>
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-cocoa/20 bg-white px-4 transition focus-within:border-emerald focus-within:ring-4 focus-within:ring-emerald/15 lg:w-64">
            <Search className="size-4 shrink-0 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari ID atau nama" maxLength={40} className="w-full bg-transparent py-2.5 text-[14px] outline-none placeholder:text-muted/60" aria-label="Cari pesanan" />
          </label>
          <select value={period} onChange={(e) => setP('period', e.target.value === 'today' ? '' : e.target.value)} className="min-h-11 rounded-full border border-cocoa/20 bg-white px-4 text-[14px] font-semibold text-ink outline-none focus:border-emerald focus:ring-4 focus:ring-emerald/15" aria-label="Periode"><option value="today">Hari ini</option><option value="all">Semua</option></select>
        </form>
      </div>

      <div className="overflow-hidden rounded-2xl border border-cocoa/10 bg-white shadow-[0_1px_2px_rgba(102,79,73,0.06)]">
        <div className={`hidden gap-3 border-b border-cocoa/10 bg-cocoa-50/60 px-5 py-3 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-cocoa/70 lg:grid ${COLS}`}>
          <span>ID Pesanan</span><span>Pelanggan</span><span>Item</span><span>Waktu · Metode</span><span>Total</span><span>Status</span><span className="text-right">Aksi</span>
        </div>
        {!data.list.length && <p className="p-10 text-center text-[14px] text-muted">Belum ada pesanan{status ? ' dengan status ini' : ''}.</p>}
        {data.list.map((o) => (
          <div key={o.code} className={`grid grid-cols-[1fr_auto] gap-x-3 gap-y-2.5 border-t border-cocoa/10 px-4 py-4 text-[13.5px] first:border-t-0 lg:items-center lg:px-5 ${COLS} ${o.status === 'pesanan_masuk' ? 'bg-emerald/[0.03] shadow-[inset_4px_0_0_var(--color-emerald)]' : ''}`}>
            <Link to={`/pengelola/pesanan/${o.code}`} className="flex flex-col hover:text-emerald"><strong className="font-bold">{o.code}</strong><small className="text-[12px] text-muted">Dipesan {fmtTime(o.created_at)}</small></Link>
            <div className="col-start-2 row-start-1 flex flex-col items-end gap-1 lg:hidden"><StatusBadge status={o.status} method={o.method} small />{o.refund_status === 'perlu_refund' && <RefundBadge />}</div>
            <div className="flex flex-col"><span className="font-semibold">{o.customer_name}</span><small className="text-[12px] text-muted">{displayPhone(o.customer_phone)}</small></div>
            <div className="col-span-2 text-[13px] leading-relaxed text-ink/85 lg:col-span-1">{o.items.map((i, k) => <div key={k}>{i.name}{i.variant ? ` (${i.variant})` : ''} <span className="text-muted">×{i.qty}</span></div>)}</div>
            <div className="flex flex-col gap-1.5"><span className="font-semibold">{o.scheduled_at.split(' ')[1].replace(':', '.')} <small className="font-normal text-muted">· {o.scheduled_at.slice(5, 10).split('-').reverse().join('/')}</small></span><MethodBadge method={o.method} /></div>
            <strong className="self-center font-bold">{rupiah(o.total)}</strong>
            <div className="hidden flex-col gap-1 lg:flex"><StatusBadge status={o.status} method={o.method} small />{o.refund_status === 'perlu_refund' && <RefundBadge />}</div>
            <div className="col-span-2 flex items-center justify-end gap-2 lg:col-span-1">
              {nextLabel(o) && <Button className="btn-primary btn-sm" loading={busy === o.code} onClick={() => advance(o)}>{nextLabel(o)}</Button>}
              <Link to={`/pengelola/pesanan/${o.code}`} className="grid size-9 place-items-center rounded-full border border-cocoa/20 text-ink transition-colors hover:border-emerald hover:text-emerald" aria-label={`Detail ${o.code}`}><ChevronRight className="size-4" /></Link>
            </div>
          </div>
        ))}
        <div className="border-t border-cocoa/10 bg-cocoa-50/40 px-5 py-3 text-[12px] text-muted">Menampilkan {data.list.length} pesanan · notifikasi muncul otomatis saat ada pesanan baru</div>
      </div>
    </div>
  );
}

export function AdminOrderDetail() {
  const { code } = useParams();
  const nav = useNavigate();
  const { toast } = useApp();
  const { refreshSummary } = useOutletContext();
  const [o, setO] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState('');
  const [cancel, setCancel] = useState(false);
  const [reason, setReason] = useState('Menu habis');
  const [reasonText, setReasonText] = useState('');
  const [soldOut, setSoldOut] = useState(false);
  const load = useCallback(() => api.get(`/admin/orders/${code}`).then(setO).catch((e) => setErr(e.message)), [code]);
  useEffect(() => { load(); }, [load]);
  if (err) return <ErrorState message={err} onRetry={load} />;
  if (!o) return <PageLoader />;
  const del = o.method === 'delivery';
  const NEXT = { pesanan_masuk: ['diproses', 'Mulai Proses Pesanan', 'Pesanan sudah dibayar. Ubah status saat pesanan mulai disiapkan.'],
    diproses: ['siap', del ? 'Serahkan ke Kurir' : 'Tandai Siap Diambil', del ? 'Pastikan ongkir sudah disepakati via WhatsApp sebelum kurir dipesan.' : 'Tandai saat pesanan sudah siap di kasir.'],
    siap: ['selesai', 'Tandai Selesai', del ? 'Tandai selesai setelah pesanan diterima pelanggan.' : 'Cocokkan ID pesanan sebelum menyerahkan ke pelanggan.'] }[o.status];
  const wa = (t) => waLink(o.customer_phone, t);
  const flow = [['lunas', `Pembayaran ${o.payment_method === 'va' ? 'Virtual Account' : 'QRIS'} berhasil`], ['pesanan_masuk', 'Pesanan Masuk'], ['diproses', 'Diproses'], ['siap', del ? 'Diserahkan ke Kurir' : 'Siap Diambil'], ['selesai', 'Selesai']];
  const cancels = o.events.filter((e) => ['dibatalkan', 'perlu_refund', 'sudah_refund'].includes(e.status));

  async function act(body, msg) {
    setBusy(body.next || 'refund');
    try {
      setO(body.next ? await api.post(`/admin/orders/${code}/status`, body) : await api.post(`/admin/orders/${code}/refund`));
      toast(msg); setCancel(false); refreshSummary();
    } catch (e) { toast(e.message, 'error'); } finally { setBusy(''); }
  }

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Detail Pesanan"
        description={<><Link to="/pengelola" className="hover:text-emerald">Pesanan</Link> / <span className="font-semibold text-ink">{o.code}</span></>}
        back={<button onClick={() => nav(-1)} className="grid size-11 shrink-0 place-items-center rounded-full border border-cocoa/20 bg-white text-ink transition-colors hover:border-emerald hover:text-emerald" aria-label="Kembali"><ChevronLeft className="size-5" /></button>}
      />
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_392px]">
        <div className="order-2 flex flex-col gap-5 lg:order-1">
          <section className={sectionCls}>
            <div className="mb-3 flex items-center justify-between"><h2 className={sectionTitle}>Item Pesanan</h2><span className="rounded-full bg-cocoa-50 px-2.5 py-0.5 text-[12px] font-semibold text-cocoa">{o.items.length} item</span></div>
            {o.items.map((i, k) => (
              <div key={k} className="grid grid-cols-[1fr_auto_auto] gap-3 border-t border-cocoa/10 py-3 text-[14px] first:border-t-0">
                <span className="font-semibold">{i.name}<small className="block text-[12.5px] font-normal text-muted">{[i.variant, i.temperature, ...i.addons.map((a) => `+${a.name}`)].filter(Boolean).join(' · ') || rupiah(i.unit_price)}</small></span>
                <span className="text-muted">× {i.qty}</span><span className="w-24 text-right font-semibold">{rupiah(i.unit_price * i.qty)}</span>
              </div>
            ))}
            <div className="mt-1 flex items-center justify-between border-t border-cocoa/10 pt-4"><span className="text-muted">Total</span><strong className="text-[20px] font-extrabold text-emerald">{rupiah(o.total)}</strong></div>
          </section>
          {o.note && <section className={sectionCls}><h2 className={`${sectionTitle} mb-3`}>Catatan Pelanggan</h2><div className="rounded-xl border border-cocoa/15 bg-cocoa-50 p-3.5 text-[14px] text-cocoa">{o.note}</div></section>}
          <section className={sectionCls}>
            <h2 className={`${sectionTitle} mb-4`}>Riwayat Status</h2>
            <ol className="flex flex-col">
              {flow.map(([k, label], idx) => {
                const e = o.events.find((x) => x.status === k);
                const last = idx === flow.length - 1 && !cancels.length;
                return (
                  <li key={k} className="relative flex gap-3.5 pb-5 last:pb-0">
                    {!last && <span aria-hidden="true" className={`absolute left-[11px] top-6 h-[calc(100%-20px)] w-px ${e ? 'bg-emerald/40' : 'bg-cocoa/15'}`} />}
                    <span className={`relative grid size-[23px] shrink-0 place-items-center rounded-full ${e ? 'bg-emerald text-white' : 'border-2 border-cocoa/20 bg-white'}`}>{e && <Check className="size-3.5" />}</span>
                    <div className="flex flex-1 flex-wrap items-baseline justify-between gap-x-3 text-[14px]"><span className={e ? 'font-semibold text-ink' : 'text-muted'}>{label}</span><small className="text-[12px] text-muted">{e ? fmtDateTime(e.created_at) : 'Menunggu'}</small></div>
                  </li>
                );
              })}
              {cancels.map((e, i) => (
                <li key={`c${i}`} className="relative flex gap-3.5 pb-5 last:pb-0">
                  <span className="relative grid size-[23px] shrink-0 place-items-center rounded-full bg-danger text-[13px] font-bold text-white">!</span>
                  <div className="flex flex-1 flex-wrap items-baseline justify-between gap-x-3 text-[14px]"><span className="font-semibold text-danger">{e.note}</span><small className="text-[12px] text-muted">{fmtDateTime(e.created_at)}</small></div>
                </li>
              ))}
            </ol>
          </section>
          {del && (
            <section className={`${sectionCls} flex flex-col gap-3`}>
              <div className="flex items-center justify-between"><h2 className={sectionTitle}>Pengiriman</h2><MethodBadge method="delivery" /></div>
              {[['Alamat antar', o.address], ['Kurir', 'Dipesankan oleh cafe'], ['Ongkir', 'Ditanggung pelanggan · COD ke kurir']].map(([a, b]) => <div key={a} className="flex justify-between gap-4 text-[14px]"><span className="text-muted">{a}</span><strong className="text-right font-semibold">{b}</strong></div>)}
              <Notice tone="info" title="Ongkir belum termasuk total pembayaran">Pesan kurir setelah ongkir disepakati dengan pelanggan lewat WhatsApp.</Notice>
              <a className="btn-outline self-start" target="_blank" rel="noopener noreferrer" href={wa(`Halo ${o.customer_name}, ini NANAKOE Cafe. Untuk pesanan ${o.code}, ongkir ke alamat kamu sebesar Rp ... (dibayar COD ke kurir). Apakah setuju?`)}><MessageCircle className="size-4" />Konfirmasi ongkir via WhatsApp</a>
            </section>
          )}
        </div>

        <div className="order-1 flex flex-col gap-5 lg:order-2">
          <section className={`${sectionCls} flex flex-col gap-3.5`}>
            <h2 className={sectionTitle}>Status Pesanan</h2>
            <div className="flex flex-wrap gap-2"><StatusBadge status={o.status} method={o.method} /><MethodBadge method={o.method} /></div>
            {NEXT && <><p className="text-[13.5px] leading-relaxed text-muted">{NEXT[2]}</p>
              <Button className="btn-primary min-h-12" loading={busy === NEXT[0]} onClick={() => act({ next: NEXT[0] }, `Status diubah: ${statusLabel(NEXT[0], o.method)}`)}><Check className="size-4" />{NEXT[1]}</Button></>}
            {NEXT && !cancel && <button className="btn-danger-outline" onClick={() => setCancel(true)}>Batalkan Pesanan</button>}
            {cancel && (
              <div className="flex flex-col gap-3 rounded-2xl border border-danger/20 bg-[#FBF4F2] p-4">
                <strong className="text-[14px] font-bold">Alasan pembatalan</strong>
                <div className="flex flex-wrap gap-2">{['Menu habis', 'Cafe tutup mendadak', 'Lainnya'].map((r) => <button key={r} type="button" onClick={() => setReason(r)} className={`chip ${reason === r ? 'chip-active' : ''}`}>{r}</button>)}</div>
                {reason === 'Lainnya' && <input className="input" value={reasonText} onChange={(e) => setReasonText(e.target.value)} maxLength={150} placeholder="Tulis alasan" />}
                <label className="flex items-start gap-2 text-[13.5px]"><input type="checkbox" checked={soldOut} onChange={(e) => setSoldOut(e.target.checked)} className="mt-0.5 size-4 accent-emerald" />Tandai menu di pesanan ini sebagai <strong>Habis</strong> di katalog</label>
                {o.payment_status === 'lunas' && <Notice tone="error" title="Refund dilakukan di luar sistem">Sistem hanya mengubah status menjadi Dibatalkan. Hubungi pelanggan via WhatsApp untuk pengembalian dana {rupiah(o.total)}.</Notice>}
                <div className="flex gap-2"><button className="btn-ghost flex-1" onClick={() => setCancel(false)}>Kembali</button>
                  <Button className="btn-danger flex-1" loading={busy === 'dibatalkan'} onClick={() => act({ next: 'dibatalkan', reason, reason_text: reasonText, mark_sold_out: soldOut }, 'Pesanan dibatalkan. Lanjutkan refund via WhatsApp.')}>Ya, batalkan</Button></div>
              </div>
            )}
            {o.refund_status === 'perlu_refund' && <>
              <Notice tone="error" title={`Perlu refund ${rupiah(o.total)}`}>Hubungi pelanggan, kirim dana secara manual, lalu tandai sudah direfund.</Notice>
              <a className="btn-primary" target="_blank" rel="noopener noreferrer" href={wa(`Halo ${o.customer_name}, mohon maaf pesanan ${o.code} di NANAKOE kami batalkan (${o.cancel_reason}). Dana ${rupiah(o.total)} akan kami kembalikan. Mohon kirim nomor rekening/e-wallet untuk refund.`)}><MessageCircle className="size-4" />Hubungi pelanggan untuk refund</a>
              <Button className="btn-outline" loading={busy === 'refund'} onClick={() => window.confirm('Tandai refund sudah dikirim ke pelanggan?') && act({}, 'Refund ditandai sudah dikirim.')}>Tandai refund sudah dikirim</Button>
            </>}
            {o.refund_status === 'sudah_refund' && <Notice tone="success">Refund sudah dikirim.</Notice>}
          </section>
          <section className={`${sectionCls} flex flex-col gap-3.5`}>
            <h2 className={sectionTitle}>Pelanggan</h2>
            <div className="flex items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-emerald/10 text-[14px] font-bold text-emerald">{o.customer_name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()}</span>
              <div><strong className="text-[14.5px] font-bold">{o.customer_name}</strong><div className="text-[13px] text-muted">{displayPhone(o.customer_phone)}</div></div>
            </div>
            <a className="btn-outline" target="_blank" rel="noopener noreferrer" href={wa(`Halo ${o.customer_name}, ini NANAKOE Cafe terkait pesanan ${o.code}.`)}><MessageCircle className="size-4" />Hubungi via WhatsApp</a>
          </section>
          <section className={`${sectionCls} text-[14px]`}>
            <h2 className={`${sectionTitle} mb-2`}>{del ? 'Pengiriman' : 'Pengambilan'} &amp; Pembayaran</h2>
            {[[`Waktu ${del ? 'antar' : 'ambil'}`, fmtSchedule(o.scheduled_at)], ['Jenis pesanan', del ? 'Delivery COD' : 'Pickup'], ['Pembayaran', o.payment_method === 'va' ? 'Virtual Account' : 'QRIS'], ['Total', rupiah(o.total)]].map(([a, b]) => <div key={a} className="flex justify-between gap-3 border-t border-cocoa/10 py-2.5 first-of-type:border-t-0"><span className="text-muted">{a}</span><strong className="text-right font-semibold">{b}</strong></div>)}
            <div className="flex items-center justify-between border-t border-cocoa/10 pt-2.5"><span className="text-muted">Status bayar</span><span className="inline-flex items-center gap-1.5 rounded-full bg-emerald/10 px-2.5 py-0.5 text-[12px] font-semibold text-emerald"><span className="size-1.5 rounded-full bg-current" />Lunas</span></div>
          </section>
        </div>
      </div>
    </div>
  );
}
