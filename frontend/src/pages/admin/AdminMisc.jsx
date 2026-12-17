import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Info, Plus, Trash2 } from 'lucide-react';
import { api, displayPhone, fmtDateTime, mediaUrl, rupiah } from '../../api/client';
import { useApp } from '../../context/AppContext';
import { Button, Empty, ErrorState, Field, Notice, PageLoader, Stars } from '../../components/ui';
import ImageEditor from '../../components/ImageEditor';
import { AdminPageHeader } from './AdminLayout';
import SocialIcon from '../../components/SocialIcon';
import { SOCIAL_PLATFORMS } from '../../lib/socials';
import { hoursText } from '../../lib/hours';

const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const cardCls = 'rounded-2xl border border-cocoa/10 bg-white shadow-[0_1px_2px_rgba(102,79,73,0.06)]';

function GalleryCard({ title, desc, images, max, thumbCls, gridCls, onUpload, onDelete, className = '' }) {
  return (
    <div className={`${cardCls} flex flex-col gap-3 p-5 md:p-6 ${className}`}>
      <div>
        <strong className="text-[15px] font-bold">{title}</strong>
        <p className="text-xs text-muted">{images.length}/{max} foto terunggah · {desc}</p>
      </div>
      {images.length > 0 && (
        <div className={`grid gap-2 ${gridCls}`}>
          {images.map((photo, index) => (
            <div key={`${photo.url}-${index}`} className="flex flex-col gap-2">
              <img src={mediaUrl(photo.url)} alt={`${title} ${index + 1}`} className={`w-full rounded-xl border border-cocoa/10 bg-cocoa-50 object-cover ${thumbCls}`} />
              <button type="button" className="btn-ghost btn-sm text-danger" onClick={() => onDelete(index)}>
                <Trash2 className="size-4" /> Hapus
              </button>
            </div>
          ))}
        </div>
      )}
      {images.length < max && (
        <button type="button" className="btn-outline btn-sm self-start" onClick={onUpload}>
          <Camera className="size-4" /> Unggah foto ({images.length}/{max})
        </button>
      )}
    </div>
  );
}

export function AdminSettings() {
  const { toast, loadCatalog } = useApp();
  const [s, setS] = useState(null);
  const [f, setF] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [slot, setSlot] = useState(null);
  const load = useCallback(() => api.get('/admin/settings').then((d) => {
    setS(d);
    setF({ cafe_name: d.cafe_name, tagline: d.tagline, address: d.address, open_days: d.open_days.split(',').map(Number), open_time: d.open_time, close_time: d.close_time, whatsapp: displayPhone(d.whatsapp), instagram: d.instagram, halal: d.halal, socials: (d.socials || []).map((x) => ({ platform: x.platform, value: x.value })) });
  }).catch((e) => toast(e.message, 'error')), [toast]);
  useEffect(() => { load(); }, [load]);
  if (!s || !f) return <PageLoader />;
  const set = (k) => (e) => { const v = e.target.value; setF((x) => ({ ...x, [k]: v })); setErrors((x) => (x[k] ? { ...x, [k]: undefined } : x)); };

  const setSocial = (i, k, v) => {
    setF((x) => ({ ...x, socials: x.socials.map((row, j) => (j === i ? { ...row, [k]: v } : row)) }));
    setErrors((x) => (x[`socials.${i}.value`] ? { ...x, [`socials.${i}.value`]: undefined } : x));
  };
  const addSocial = () => setF((x) => ({ ...x, socials: [...x.socials, { platform: 'tiktok', value: '' }] }));
  const removeSocial = (i) => { setF((x) => ({ ...x, socials: x.socials.filter((_, j) => j !== i) })); setErrors({}); };

  async function removeImage(slotName, index, label) {
    if (!window.confirm(`Hapus ${label} ${index + 1}?`)) return;
    try { await api.delete(`/admin/settings/image/${slotName}`, { params: { index } }); load(); loadCatalog(); }
    catch (ex) { toast(ex.message, 'error'); }
  }

  async function save(e) {
    e.preventDefault();
    const local = {};
    f.socials.forEach((row, i) => {
      const v = row.value.trim();
      if (!v) local[`socials.${i}.value`] = 'Isi username atau link-nya, atau hapus baris ini.';
      else if (row.platform === 'lainnya' && !/^https?:\/\//i.test(v)) local[`socials.${i}.value`] = 'Untuk "Lainnya", isi link lengkap yang diawali https://';
    });
    if (Object.keys(local).length) { setErrors({ ...local, _: 'Periksa lagi bagian Media sosial lainnya.' }); return; }
    setBusy(true); setErrors({});
    try { await api.put('/admin/settings', { ...f, socials: f.socials.map((x) => ({ platform: x.platform, value: x.value.trim() })) }); toast('Pengaturan tersimpan.'); load(); loadCatalog(); }
    catch (ex) { setErrors({ ...ex.details, _: ex.message }); } finally { setBusy(false); }
  }

  const IMG = {
    logo: { title: 'Logo cafe', aspect: 1, output: [400, 400], round: true, shrink: true },
    hero: { title: 'Foto utama beranda', aspect: 16 / 9, output: [1600, 900], round: false, shrink: true },
    footer: { title: 'Foto Instagram di footer', aspect: 1, output: [600, 600], round: false, shrink: true }
  };

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader title="Pengaturan Cafe" description="Informasi cafe yang tampil di website pelanggan." />

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-cocoa/10 bg-white shadow-[0_1px_2px_rgba(102,79,73,0.06)] flex items-center gap-4 p-5 md:p-6">
          <div className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-emerald/40 bg-cocoa-50">
            {s.logo
              ? <img src={mediaUrl(s.logo.url)} alt="Logo cafe" className="size-full object-contain" />
              : <span className="text-3xl font-extrabold text-cocoa/40">N</span>}
          </div>
          <div className="flex flex-col gap-2">
            <strong className="text-[15px] font-bold">Logo cafe</strong>
            <span className="text-xs text-muted">{s.logo ? 'Logo sudah diunggah.' : 'Belum ada logo.'}</span>
            <div className="flex gap-2">
              <button className="btn-outline btn-sm" onClick={() => setSlot('logo')}>
                <Camera className="size-4" />{s.logo ? 'Ubah' : 'Unggah'}
              </button>
              {s.logo && (
                <button className="btn-ghost btn-sm text-danger" onClick={async () => {
                  if (window.confirm('Hapus logo cafe?')) {
                    await api.delete('/admin/settings/image/logo');
                    load();
                    loadCatalog();
                  }
                }}>
                  <Trash2 className="size-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        <GalleryCard
          title="Foto utama beranda"
          desc="tampil bergantian di bagian atas Beranda. Taruh objek utama di tengah foto."
          images={s.hero_images || []}
          max={4}
          gridCls="grid-cols-2 sm:grid-cols-4"
          thumbCls="aspect-video"
          onUpload={() => setSlot('hero')}
          onDelete={(i) => removeImage('hero', i, 'foto utama')}
        />
        <GalleryCard
          className="md:col-span-2"
          title="Foto Instagram di footer"
          desc="tampil di footer dan mengarah ke profil Instagram. Kalau belum diunggah, bagian foto di footer disembunyikan."
          images={s.footer_images || []}
          max={3}
          gridCls="max-w-md grid-cols-3"
          thumbCls="aspect-square"
          onUpload={() => setSlot('footer')}
          onDelete={(i) => removeImage('footer', i, 'foto footer')}
        />
      </section>
      <form onSubmit={save} noValidate className="rounded-2xl border border-cocoa/10 bg-white shadow-[0_1px_2px_rgba(102,79,73,0.06)] flex flex-col gap-4 p-5 md:p-6">
        {errors._ && <Notice tone="error">{errors._}</Notice>}
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Nama cafe" error={errors.cafe_name}><input className="input" value={f.cafe_name} onChange={set('cafe_name')} maxLength={60} /></Field>
          <Field label="Tagline"><input className="input" value={f.tagline} onChange={set('tagline')} maxLength={100} /></Field>
        </div>
        <Field label="Alamat" error={errors.address}><textarea className="input min-h-20" value={f.address} onChange={set('address')} maxLength={200} /></Field>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Nomor WhatsApp admin" error={errors.whatsapp} hint="Dipakai tombol WhatsApp di website (refund, ongkir, pertanyaan)."><input className="input" value={f.whatsapp} onChange={set('whatsapp')} inputMode="tel" maxLength={20} /></Field>
          <Field label="Instagram" hint="Contoh: @nanakoe_surabaya. Dipakai ikon dan foto Instagram di footer."><input className="input" value={f.instagram} onChange={set('instagram')} maxLength={40} /></Field>
        </div>
        <fieldset className="flex flex-col gap-2.5 rounded-2xl border border-cocoa/15 p-4">
          <legend className="label px-1">Media sosial lainnya</legend>
          <p className="-mt-1 text-xs text-muted">Ikon WhatsApp dan Instagram di footer otomatis dari dua kolom di atas. Sosmed lain tambahkan di sini; urutannya sama dengan urutan ikon di footer.</p>
          {f.socials.map((row, i) => {
            const p = SOCIAL_PLATFORMS.find((x) => x.value === row.platform) || SOCIAL_PLATFORMS[0];
            const err = errors[`socials.${i}.value`];
            return (
              <div key={i} className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-emerald/10 text-emerald"><SocialIcon name={row.platform} className="size-[18px]" /></span>
                  <select className="input w-auto shrink-0" value={row.platform} onChange={(e) => setSocial(i, 'platform', e.target.value)} aria-label={`Platform sosmed ${i + 1}`}>
                    {SOCIAL_PLATFORMS.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}
                  </select>
                  <input className="input min-w-0 flex-1" value={row.value} onChange={(e) => setSocial(i, 'value', e.target.value)} placeholder={p.placeholder} maxLength={200} aria-label={`Username atau link ${p.label}`} aria-invalid={!!err} />
                  <button type="button" onClick={() => removeSocial(i)} className="grid size-10 shrink-0 place-items-center rounded-full border border-danger/25 text-danger transition-colors hover:bg-[#FBF1EF]" aria-label={`Hapus ${p.label}`}><Trash2 className="size-4" /></button>
                </div>
                {err && <small className="pl-12 text-xs text-danger">{err}</small>}
              </div>
            );
          })}
          {f.socials.length < 8 && <button type="button" className="btn-outline btn-sm self-start" onClick={addSocial}><Plus className="size-4" />Tambah media sosial</button>}
        </fieldset>
        <Field label="Info halal"><input className="input" value={f.halal} onChange={set('halal')} maxLength={80} /></Field>
        <fieldset className="flex flex-col gap-2"><legend className="label mb-1.5">Hari buka (untuk jadwal pickup/delivery)</legend>
          <div className="flex flex-wrap gap-2">{DAYS.map((d, i) => <button type="button" key={d} onClick={() => setF({ ...f, open_days: f.open_days.includes(i) ? f.open_days.filter((x) => x !== i) : [...f.open_days, i].sort() })} className={`chip ${f.open_days.includes(i) ? 'chip-active' : ''}`} aria-pressed={f.open_days.includes(i)}>{d}</button>)}</div>
          {errors.open_days && <small className="text-xs text-danger">Pilih minimal satu hari.</small>}</fieldset>
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Jam buka"><input type="time" className="input" value={f.open_time} onChange={set('open_time')} /></Field>
          <Field label="Jam tutup" error={errors.close_time}><input type="time" className="input" value={f.close_time} onChange={set('close_time')} /></Field>
          <div className="flex flex-col gap-1.5">
            <span className="label">Tampil di website</span>
            <p className="flex min-h-11 items-center rounded-xl border border-cocoa/10 bg-cocoa-50 px-3.5 text-sm font-semibold text-ink" aria-live="polite">{hoursText(f.open_days, f.open_time, f.close_time)}</p>
            <small className="text-xs text-muted">Otomatis mengikuti hari dan jam buka.</small>
          </div>
        </div>
        <Button className="btn-primary self-start" loading={busy}>Simpan pengaturan</Button>
      </form>
      <ImageEditor open={!!slot} onClose={() => setSlot(null)} title={slot ? IMG[slot].title : ''} aspect={slot ? IMG[slot].aspect : 1} output={slot ? IMG[slot].output : [400, 400]} allowShrink={slot ? IMG[slot].shrink : false} round={slot ? IMG[slot].round : true}
        initial={slot && s[slot] && s[slot].source_url ? { source_url: s[slot].source_url, crop: s[slot].crop } : null}
        onSave={async (fd) => { await api.post(`/admin/settings/image/${slot}`, fd); toast('Foto tersimpan.'); load(); loadCatalog(); }} />
    </div>
  );
}

export function AdminFeedback() {
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  const load = useCallback(() => api.get('/admin/feedback').then(setD).catch((e) => setErr(e.message)), []);
  useEffect(() => { load(); }, [load]);
  if (err) return <ErrorState message={err} onRetry={load} />;
  if (!d) return <PageLoader />;
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader title="Feedback Pelanggan" description={d.stat.n ? `${d.stat.n} ulasan · rata-rata ${Number(d.stat.avg).toFixed(1)} / 5` : 'Belum ada ulasan'} />
      {!d.list.length && <Empty>Ulasan muncul setelah pelanggan menilai pesanan yang selesai.</Empty>}
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {d.list.map((f, i) => (
          <article key={i} className="rounded-2xl border border-cocoa/10 bg-white shadow-[0_1px_2px_rgba(102,79,73,0.06)] flex flex-col gap-2.5 p-5">
            <div className="flex justify-between gap-2"><strong className="text-[14.5px] font-bold">{f.customer_name}</strong><span className="text-xs text-muted">{fmtDateTime(f.created_at)}</span></div>
            <Stars value={f.rating} /><p className="text-[14px] leading-relaxed">{f.comment || <span className="italic text-muted">(tanpa komentar)</span>}</p>
            <Link to={`/pengelola/pesanan/${f.code}`} className="mt-auto w-fit border-t border-cocoa/10 pt-2.5 text-[12.5px] font-semibold text-emerald hover:underline">{f.code} →</Link>
          </article>
        ))}
      </div>
    </div>
  );
}

function Bars({ rows, label, value, fmt = (v) => v }) {
  const max = Math.max(1, ...rows.map(value));
  return (
    <div className="flex flex-col gap-2">
      {rows.map((r, i) => (
        <div key={i} className="grid grid-cols-[minmax(0,140px)_1fr_auto] items-center gap-3 text-[12.5px]">
          <span className="truncate text-muted">{label(r)}</span>
          <span className="h-2.5 overflow-hidden rounded-full bg-cocoa-50"><span className="block h-full rounded-full bg-emerald" style={{ width: `${(value(r) / max) * 100}%` }} /></span>
          <strong className="text-right">{fmt(value(r))}</strong>
        </div>
      ))}
      {!rows.length && <p className="text-sm text-muted">Belum ada data.</p>}
    </div>
  );
}

const INTENT = { tanya_produk: 'Tanya menu/harga', info_cafe: 'Info cafe', pemesanan: 'Cara pesan', keluhan: 'Keluhan', sapaan: 'Sapaan', di_luar_konteks: 'Di luar topik' };

export function AdminInsights() {
  const [days, setDays] = useState(30);
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  const load = useCallback(() => api.get('/admin/insights', { params: { days } }).then(setD).catch((e) => setErr(e.message)), [days]);
  useEffect(() => { setD(null); load(); }, [load]);
  if (err) return <ErrorState message={err} onRetry={load} />;
  if (!d) return <PageLoader />;
  const k = d.kpi;
  const KPI = [['Pendapatan via website', rupiah(k.revenue)], ['Pesanan dibayar', k.orders], ['Rata-rata per pesanan', rupiah(k.aov)], ['Rating', k.rating_avg ? `${k.rating_avg} / 5 (${k.rating_count})` : '-']];
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title="Insight Bisnis"
        description="Hasil analisis tim Data Science dari data pesanan & chatbot."
        actions={<select className="min-h-11 rounded-full border border-cocoa/20 bg-white px-4 text-[14px] font-semibold text-ink outline-none focus:border-emerald focus:ring-4 focus:ring-emerald/15" value={days} onChange={(e) => setDays(Number(e.target.value))} aria-label="Periode"><option value={7}>7 hari</option><option value={30}>30 hari</option><option value={90}>90 hari</option></select>}
      />
      {d.data_label && <Notice tone="info" title="Label data">{d.data_label}</Notice>}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">{KPI.map(([a, b]) => <div key={a} className="rounded-2xl border border-cocoa/10 bg-white shadow-[0_1px_2px_rgba(102,79,73,0.06)] p-4 md:p-5"><span className="text-[13px] font-semibold text-muted">{a}</span><strong className="mt-1.5 block text-[22px] font-extrabold tracking-[-0.01em] text-ink md:text-[26px]">{b}</strong></div>)}</section>
      <section className="flex flex-col gap-2 rounded-2xl bg-emerald p-5 text-white shadow-[0_10px_24px_rgba(30,94,69,0.2)] md:p-6 [&_.text-muted]:text-white/75">
        <h2 className="text-[16px] font-bold">Estimasi komisi yang tidak terpotong</h2>
        <strong className="text-[32px] font-extrabold tracking-[-0.02em]">{rupiah(d.commission.saved_estimate)}</strong>
        <p className="flex items-start gap-1.5 text-xs text-muted"><Info className="mt-0.5 size-3.5 shrink-0" />Jika {k.orders} pesanan ini dijual lewat platform pihak ketiga (komisi {d.commission.assumption_pct}%), dikurangi biaya pembayaran website ±{d.commission.gateway_fee_pct}%. {d.commission.note}</p>
      </section>
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-cocoa/10 bg-white shadow-[0_1px_2px_rgba(102,79,73,0.06)] p-5 md:p-6"><h2 className="mb-4 text-[16px] font-bold text-ink">Menu terlaris</h2><Bars rows={d.top_products} label={(r) => r.name} value={(r) => r.qty} fmt={(v) => `${v} porsi`} /></section>
        <section className="rounded-2xl border border-cocoa/10 bg-white shadow-[0_1px_2px_rgba(102,79,73,0.06)] p-5 md:p-6"><h2 className="mb-4 text-[16px] font-bold text-ink">Pendapatan harian</h2><Bars rows={d.daily.slice(-10)} label={(r) => r.day.slice(5).split('-').reverse().join('/')} value={(r) => r.revenue} fmt={rupiah} /></section>
        <section className="rounded-2xl border border-cocoa/10 bg-white shadow-[0_1px_2px_rgba(102,79,73,0.06)] p-5 md:p-6"><h2 className="mb-4 text-[16px] font-bold text-ink">Pickup vs Delivery</h2><Bars rows={d.by_method} label={(r) => (r.method === 'delivery' ? 'Delivery' : 'Pickup')} value={(r) => r.n} fmt={(v) => `${v} pesanan`} /></section>
        <section className="rounded-2xl border border-cocoa/10 bg-white shadow-[0_1px_2px_rgba(102,79,73,0.06)] p-5 md:p-6"><h2 className="mb-4 text-[16px] font-bold text-ink">Jam ramai pemesanan</h2><Bars rows={d.by_hour} label={(r) => `${String(r.hour).padStart(2, '0')}.00`} value={(r) => r.n} fmt={(v) => `${v}`} /></section>
        <section className="rounded-2xl border border-cocoa/10 bg-white shadow-[0_1px_2px_rgba(102,79,73,0.06)] p-5 md:p-6"><h2 className="mb-4 text-[16px] font-bold text-ink">Yang ditanyakan ke chatbot</h2><Bars rows={d.chat.intents} label={(r) => INTENT[r.intent] || r.intent} value={(r) => r.n} />
          {d.chat.recent_questions.length > 0 && <ul className="mt-4 flex flex-col gap-1.5 border-t border-cocoa/10 pt-3 text-[12.5px]">{d.chat.recent_questions.slice(0, 6).map((q, i) => <li key={i} className="flex justify-between gap-3"><span className="truncate">“{q.content}”</span><span className="shrink-0 text-muted">{INTENT[q.intent] || '-'}</span></li>)}</ul>}</section>
        <section className="rounded-2xl border border-cocoa/10 bg-white shadow-[0_1px_2px_rgba(102,79,73,0.06)] p-5 md:p-6"><h2 className="mb-1 text-[16px] font-bold text-ink">Rekomendasi paket hemat</h2><p className="mb-3 text-xs text-muted">Kombinasi makanan berat + minuman termurah yang tersedia (analisis harga tim Data Science) — bisa dipromosikan untuk pelanggan yang sensitif harga.</p>
          {d.hemat_combos.map((c, i) => <div key={i} className="flex justify-between gap-3 border-t border-cocoa/10 py-2.5 text-[13.5px] first:border-t-0"><span>{c.makanan} + {c.minuman}</span><strong className="font-bold text-emerald">{rupiah(c.total)}</strong></div>)}</section>
      </div>
    </div>
  );
}

export function AdminGuide() {
  const S = [
    ['Saat ada pesanan baru', ['Muncul notifikasi (bunyi + pop-up) dan angka merah di menu Pesanan. Biarkan halaman Pesanan tetap terbuka saat jam operasional.', 'Buka pesanan → periksa item, catatan, jadwal, dan metode (Pickup/Delivery).', 'Tekan "Mulai Proses Pesanan" saat mulai disiapkan.']],
    ['Pesanan pickup', ['Setelah siap, tekan "Tandai Siap Diambil" — pelanggan melihat statusnya otomatis.', 'Cocokkan ID pesanan (atau struk digital) pelanggan, serahkan, lalu tekan "Tandai Selesai".']],
    ['Pesanan delivery', ['Tekan "Konfirmasi ongkir via WhatsApp" dan sepakati ongkir dengan pelanggan.', 'Pesan kurir, lalu tekan "Serahkan ke Kurir". Ongkir dibayar pelanggan langsung ke kurir (COD).', 'Setelah diterima pelanggan, tekan "Tandai Selesai".']],
    ['Membatalkan pesanan yang sudah dibayar', ['Tekan "Batalkan Pesanan", pilih alasan. Centang "Tandai menu sebagai Habis" jika menu habis.', 'Tekan "Hubungi pelanggan untuk refund", kirim dana secara manual (di luar sistem).', 'Setelah dana terkirim, tekan "Tandai refund sudah dikirim".']],
    ['Buka / tutup toko', ['Gunakan tombol "Status toko" di bagian atas. Saat tutup, pelanggan hanya bisa melihat menu.']],
    ['Mengubah menu & foto', ['Menu Katalog Produk → Ubah untuk nama, harga, deskripsi, varian, panas/dingin.', 'Klik ikon kamera di foto produk → pilih foto → geser & zoom sampai pas → Simpan. Foto bisa diatur ulang kapan saja.', 'Menu habis hari ini? Tekan "Tandai Habis" — jangan dihapus.']],
  ];
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <AdminPageHeader title="Panduan Pengelola" description="Langkah singkat menjalankan website NANAKOE sehari-hari." />
      {S.map(([t, steps], i) => (
        <section key={t} className="rounded-2xl border border-cocoa/10 bg-white shadow-[0_1px_2px_rgba(102,79,73,0.06)] p-5 md:p-6"><h2 className="mb-4 text-[16px] font-bold text-ink"><span className="text-emerald">{i + 1}.</span> {t}</h2>
          <ol className="flex flex-col gap-3 text-[14px] leading-relaxed">{steps.map((s, j) => <li key={j} className="flex gap-3"><span className="grid size-[26px] shrink-0 place-items-center rounded-full bg-emerald text-[12.5px] font-bold text-white">{j + 1}</span><span className="pt-0.5">{s}</span></li>)}</ol>
        </section>
      ))}
      <Notice tone="info" title="Butuh bantuan?">Hubungi tim pengembang (Tim A26-CS223) jika ada kendala teknis.</Notice>
    </div>
  );
}
