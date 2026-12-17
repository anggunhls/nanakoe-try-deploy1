import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BarChart3, Bell, BookOpen, ExternalLink, Lock, LogOut, Package, Receipt, Settings, Star } from 'lucide-react';
import { api, rupiah } from '../../api/client';
import { useApp } from '../../context/AppContext';
import { PageLoader } from '../../components/ui';
import { BrandLogo } from '../../components/Layout';

const MENU = [
  ['/pengelola', 'Pesanan', Receipt, true],
  ['/pengelola/katalog', 'Katalog Produk', Package],
  ['/pengelola/insight', 'Insight Bisnis', BarChart3],
  ['/pengelola/feedback', 'Feedback', Star],
  ['/pengelola/pengaturan', 'Pengaturan', Settings],
  ['/pengelola/panduan', 'Panduan', BookOpen],
];

export function useAdminTheme() {
  useLayoutEffect(() => {
    document.body.classList.add('admin-ui');
    return () => document.body.classList.remove('admin-ui');
  }, []);
}

export function AdminPageHeader({ title, description, actions, back }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex min-w-0 items-center gap-3">
        {back}
        <div className="min-w-0">
          <h1 className="text-[26px] font-extrabold leading-tight tracking-[-0.02em] text-ink md:text-[32px]">{title}</h1>
          {description && <p className="mt-1 text-[14px] text-muted">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.25].forEach((t) => { const o = ctx.createOscillator(); const g = ctx.createGain(); o.frequency.value = 880; o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(0.15, ctx.currentTime + t); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.2); o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.22); });
  } catch { return; }
}

export function StoreToggle({ open, onChange }) {
  const [busy, setBusy] = useState(false);
  const { toast } = useApp();
  async function toggle() {
    const msg = open ? 'Tutup toko sekarang?\n\n• Pelanggan tetap bisa melihat menu, tapi tombol pesan jadi abu-abu.\n• Pesanan yang sudah masuk tetap bisa diproses.' : 'Buka toko? Pelanggan bisa memesan kembali.';
    if (!window.confirm(msg)) return;
    setBusy(true);
    try { await api.put('/admin/store', { open: !open }); onChange(!open); toast(open ? 'Toko ditutup. Pelanggan tidak bisa memesan.' : 'Toko dibuka. Pelanggan bisa memesan kembali.'); }
    catch (e) { toast(e.message, 'error'); } finally { setBusy(false); }
  }
  return (
    <button onClick={toggle} disabled={busy} aria-label={open ? 'Tutup toko' : 'Buka toko'} className="flex items-center gap-2.5 rounded-full border border-cocoa/15 bg-white py-1.5 pl-3.5 pr-1.5 text-left shadow-[0_1px_2px_rgba(102,79,73,0.06)] transition-colors hover:border-emerald/40 disabled:opacity-70">
      <span className={`size-2 shrink-0 rounded-full ${open ? 'bg-[#2E9E6A]' : 'bg-danger'}`} />
      <span className="flex flex-col leading-tight">
        <small className="hidden text-[10.5px] font-medium text-muted sm:block">Status toko</small>
        <strong className={`whitespace-nowrap text-[12.5px] font-bold ${open ? 'text-emerald' : 'text-danger'}`}>
          {open ? 'Buka' : 'Tutup'}<span className="hidden sm:inline">{open ? ' · menerima pesanan' : ' · pesanan nonaktif'}</span>
        </strong>
      </span>
      <span className={`relative h-6 w-10 shrink-0 rounded-full transition-colors ${open ? 'bg-emerald' : 'bg-[#D8CFCA]'}`}><span className={`absolute top-[3px] size-[18px] rounded-full bg-white shadow-sm transition-all ${open ? 'left-[19px]' : 'left-[3px]'}`} /></span>
    </button>
  );
}

export default function AdminLayout() {
  const { user, logout, toast } = useApp();
  const nav = useNavigate();
  const { pathname } = useLocation();
  const [summary, setSummary] = useState(null);
  const [ring, setRing] = useState(false);
  const seen = useRef(null);
  useAdminTheme();

  const poll = useCallback(async () => {
    try {
      const s = await api.get('/admin/orders/summary');
      setSummary(s);
      const codes = new Set(s.latest.map((o) => o.code));
      if (seen.current) {
        const fresh = s.latest.filter((o) => !seen.current.has(o.code));
        if (fresh.length) {
          beep(); setRing(true); setTimeout(() => setRing(false), 2000);
          for (const o of fresh) {
            toast(`${o.code} · ${o.customer_name} · ${rupiah(o.total)} · ${o.method === 'delivery' ? 'Delivery' : 'Pickup'}`, 'success', {
              title: 'Pesanan baru masuk!', duration: 15000,
              action: <Link to={`/pengelola/pesanan/${o.code}`} className="btn-primary btn-sm mt-2">Lihat pesanan</Link>,
            });
          }
          window.dispatchEvent(new CustomEvent('nanakoe:new-order'));
        }
      }
      seen.current = codes;
    } catch { return; }
  }, [toast]);
  useEffect(() => { if (user && user.role === 'admin') { poll(); const iv = setInterval(poll, 10000); return () => clearInterval(iv); } return undefined; }, [user, poll]);
  useEffect(() => { document.title = summary && summary.new_count ? `(${summary.new_count}) Pesanan baru · NANAKOE` : 'Dashboard · NANAKOE'; }, [summary]);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  if (user === undefined) return <PageLoader />;
  if (!user || user.role !== 'admin') return <Navigate to="/pengelola/masuk" replace />;
  const count = summary ? summary.new_count : 0;
  const active = (to, end) => (end ? pathname === to || pathname.startsWith('/pengelola/pesanan') : pathname.startsWith(to));
  const initials = user.name.split(' ').map((w) => w[0]).slice(0, 2).join('');
  const doLogout = async () => { await logout(); nav('/pengelola/masuk'); };
  const iconBtn = 'relative grid size-11 shrink-0 place-items-center rounded-full transition-colors';

  return (
    <div className="min-h-screen bg-[#FBF8F3] pb-16 font-brand lg:grid lg:grid-cols-[256px_minmax(0,1fr)] lg:pb-0">
      
      <aside className="sticky top-0 hidden h-screen flex-col bg-emerald px-4 py-6 text-white lg:flex">
        <Link to="/pengelola" className="mb-8 flex items-center gap-3 px-2">
          <BrandLogo className="size-11" />
          <span className="min-w-0">
            <span className="block text-[24px] font-extrabold leading-none tracking-[-0.02em]">NanaKoe</span>
            <span className="mt-1.5 block text-[12px] font-medium text-white/60">Dashboard Pengelola</span>
          </span>
        </Link>
        <span className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/45">Menu</span>
        <nav className="flex flex-col gap-1" aria-label="Menu pengelola">
          {MENU.map(([to, label, Icon, end]) => {
            const on = active(to, end);
            return (
              <NavLink key={to} to={to} end={end} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-semibold transition-colors ${on ? 'bg-white text-emerald shadow-[0_4px_12px_rgba(0,0,0,0.12)]' : 'text-white/80 hover:bg-white/10 hover:text-white'}`}>
                <Icon className="size-[18px]" />{label}
                {to === '/pengelola' && count > 0 && <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-rose px-1.5 text-[11px] font-bold text-white">{count}</span>}
              </NavLink>
            );
          })}
          <a href="/" target="_blank" rel="noopener noreferrer" className="mt-2 flex items-center gap-3 rounded-xl border border-white/15 px-3 py-2.5 text-[14px] font-semibold text-white/80 transition-colors hover:bg-white/10 hover:text-white">
            <ExternalLink className="size-[18px]" />Lihat website
          </a>
        </nav>
        <div className="mt-auto flex items-center gap-2.5 rounded-2xl bg-white/10 p-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-[14px] font-bold text-emerald">{initials}</span>
          <div className="min-w-0 flex-1"><strong className="block truncate text-[14px]">{user.name}</strong><span className="text-[12px] text-white/60">Pengelola</span></div>
          <button onClick={doLogout} className="grid size-9 shrink-0 place-items-center rounded-full border border-white/25 transition-colors hover:bg-white/10" aria-label="Keluar"><LogOut className="size-4" /></button>
        </div>
      </aside>

      <div className="min-w-0">
        
        <header className="sticky top-0 z-20 flex items-center gap-2 rounded-b-[20px] bg-emerald px-4 py-3 text-white shadow-[0_6px_18px_rgba(30,94,69,0.18)] lg:rounded-none lg:border-b lg:border-cocoa/10 lg:bg-[#FBF8F3]/95 lg:px-10 lg:py-4 lg:text-ink lg:shadow-none lg:backdrop-blur">
          <Link to="/pengelola" className="mr-auto flex items-center gap-2 text-[20px] font-extrabold tracking-[-0.02em] lg:hidden"><BrandLogo className="size-8" />NanaKoe</Link>
          <div className="flex items-center gap-2 lg:ml-auto">
            {summary && <StoreToggle open={summary.store_open} onChange={(v) => setSummary((s) => ({ ...s, store_open: v }))} />}
            <Link to="/pengelola?status=pesanan_masuk" className={`${iconBtn} border border-white/25 hover:bg-white/10 lg:border-cocoa/15 lg:bg-white lg:hover:border-emerald/40 lg:hover:bg-white ${ring ? 'ring-bell' : ''}`} aria-label={`${count} pesanan baru`}>
              <Bell className="size-5" />{count > 0 && <span className="absolute right-2 top-2 size-2.5 rounded-full border-2 border-white bg-rose" />}
            </Link>
            <button onClick={doLogout} className={`${iconBtn} border border-white/25 hover:bg-white/10 lg:hidden`} aria-label="Keluar"><LogOut className="size-[18px]" /></button>
          </div>
        </header>
        {summary && !summary.store_open && (
          <div className="mx-4 mt-5 flex items-start gap-3 rounded-2xl border border-cocoa/15 bg-cocoa-50 p-4 text-[13.5px] text-cocoa lg:mx-10">
            <Lock className="mt-0.5 size-4 shrink-0" />
            <p><strong className="font-bold">Toko sedang tutup.</strong> <span className="text-cocoa/80">Pelanggan tidak bisa memesan. Pesanan yang sudah masuk tetap bisa diproses.</span></p>
          </div>
        )}
        <main className="px-4 py-6 lg:px-10 lg:py-8"><Outlet context={{ refreshSummary: poll }} /></main>
      </div>

      <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 grid h-16 grid-cols-5 border-t border-cocoa/10 bg-white lg:hidden" aria-label="Menu pengelola">
        {MENU.slice(0, 5).map(([to, label, Icon, end]) => (
          <NavLink key={to} to={to} end={end} className={`relative flex flex-col items-center justify-center gap-0.5 text-[10.5px] ${active(to, end) ? 'font-bold text-emerald' : 'font-medium text-muted'}`}>
            <Icon className="size-5" />{label.split(' ')[0]}
            {to === '/pengelola' && count > 0 && <span className="absolute right-[calc(50%-22px)] top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-rose px-1 text-[10px] font-bold text-white">{count}</span>}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
