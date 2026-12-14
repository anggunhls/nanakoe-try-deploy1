import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BadgeCheck, Clock, Home, LayoutDashboard, LogOut, MapPin, Receipt, ShoppingBag, UserRound } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { mediaUrl } from '../api/client';
import ChatWidget from './ChatWidget';
import SocialIcon from './SocialIcon';
import { instagramUrl, socialLinks } from '../lib/socials';

export function Logo({ light = false, small = false }) {
  const { catalog } = useApp();
  const s = catalog && catalog.settings;
  const logo = s && s.logo_url;
  if (logo) {
    return <img src={mediaUrl(logo)} alt={s.cafe_name || 'NANAKOE'} className={`${small ? 'size-10' : 'size-[45px]'} rounded-full object-contain ${light ? 'bg-white p-0.5' : ''}`} />;
  }
  return (
    <span className="flex flex-col leading-none">
      <strong className={`font-display font-normal ${small ? 'text-[22px]' : 'text-[26px]'} ${light ? 'text-white' : 'text-pink'}`}>NanaKoe</strong>
      <small className={`font-serif text-[13px] ${light ? 'text-[#C9D6CC]' : 'text-pri'}`}>Cafe &amp; Pastry</small>
    </span>
  );
}

function Navbar() {
  const { user, cartView, logout } = useApp();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const link = ({ isActive }) => `relative py-1.5 font-brand text-[15px] font-medium transition-colors after:absolute after:-bottom-0.5 after:left-0 after:h-[2px] after:rounded-full after:bg-white after:transition-all after:duration-300 ${isActive ? 'text-white after:w-full' : 'text-white/80 after:w-0 hover:text-white hover:after:w-full'}`;
  const iconBtn = 'relative grid size-10 place-items-center rounded-full text-white transition-colors hover:bg-white/10';
  const initials = user ? user.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase() : '';

  return (
    <header className="no-print sticky top-0 z-30 rounded-b-[20px] bg-emerald shadow-[0_6px_18px_rgba(0,0,0,0.12)]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 md:h-[72px] md:px-8">
        <Link to="/" aria-label="Beranda NanaKoe" className="font-brand text-[22px] font-bold tracking-[-0.01em] text-white md:text-[24px]">NanaKoe</Link>

        <div className="flex items-center">
          <nav className="hidden items-center gap-8 lg:flex" aria-label="Navigasi utama">
            <NavLink to="/" end className={link}>Beranda</NavLink>
            <NavLink to="/pesanan" className={link}>Pesanan Saya</NavLink>
            <NavLink to="/lokasi" className={link}>Lokasi</NavLink>
          </nav>

          <div className="flex items-center gap-1 lg:ml-12">
            <Link to="/keranjang" className={iconBtn} aria-label={`Keranjang, ${cartView.count} item`}>
              <ShoppingBag className="size-[21px]" />
              {cartView.count > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-white px-1 text-[11px] font-bold text-emerald ring-2 ring-emerald">{cartView.count}</span>}
            </Link>

            <span aria-hidden="true" className="mx-1.5 h-6 w-px bg-white/45" />

            {user && user.role === 'pelanggan' ? (
              <div className="relative" ref={menuRef}>
                <button type="button" onClick={() => setOpen((o) => !o)} className={iconBtn} aria-label={`Akun ${user.name}`} aria-expanded={open} aria-haspopup="menu">
                  <span className="grid size-8 place-items-center rounded-full bg-white font-brand text-[12px] font-bold text-emerald">{initials}</span>
                </button>
                {open && (
                  <div className="absolute right-0 top-12 z-40 w-56 rounded-2xl border border-line bg-white p-1.5 text-ink shadow-[var(--shadow-soft)]" role="menu">
                    <p className="truncate px-3 pb-1.5 pt-2 text-xs text-muted">{user.name}</p>
                    <Link to="/pesanan" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm hover:bg-bg" role="menuitem"><Receipt className="size-4" />Riwayat pesanan</Link>
                    <button type="button" onClick={async () => { setOpen(false); await logout(); nav('/'); }} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm hover:bg-bg" role="menuitem"><LogOut className="size-4" />Keluar</button>
                  </div>
                )}
              </div>
            ) : user && user.role === 'admin' ? (
              <Link to="/pengelola" className={iconBtn} aria-label="Dashboard pengelola" title="Dashboard pengelola"><LayoutDashboard className="size-[21px]" /></Link>
            ) : (
              <Link to="/masuk" className={iconBtn} aria-label="Masuk" title="Masuk"><UserRound className="size-[21px]" /></Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

function BottomNav() {
  const { cartView } = useApp();
  const cls = ({ isActive }) => `relative flex flex-col items-center justify-center gap-0.5 font-brand text-[11px] ${isActive ? 'text-emerald font-bold' : 'text-muted'}`;
  return (
    <nav className="no-print pb-safe fixed inset-x-0 bottom-0 z-30 grid h-16 grid-cols-4 border-t border-line bg-white lg:hidden" aria-label="Navigasi bawah">
      <NavLink to="/" end className={cls}><Home className="size-[22px]" />Beranda</NavLink>
      <NavLink to="/lokasi" className={cls}><MapPin className="size-[22px]" />Lokasi</NavLink>
      <NavLink to="/keranjang" className={cls}><ShoppingBag className="size-[22px]" />Keranjang
        {cartView.count > 0 && <span className="absolute right-[calc(50%-24px)] top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-emerald px-1 text-[10px] font-bold text-white">{cartView.count}</span>}
      </NavLink>
      <NavLink to="/pesanan" className={cls}><Receipt className="size-[22px]" />Pesanan</NavLink>
    </nav>
  );
}

const PHOTO_GRID = { 1: 'mx-auto max-w-[220px] grid-cols-1', 2: 'mx-auto max-w-md grid-cols-2', 3: 'grid-cols-3' };

function Footer({ isHome }) {
  const { catalog } = useApp();
  const s = catalog ? catalog.settings : null;
  const links = socialLinks(s);
  const photos = (s && s.footer_images) || [];
  const igUrl = s ? instagramUrl(s.instagram) : '';

  return (
    <footer className={`no-print ${isHome ? '' : 'mt-10'} font-brand`}>
      <section aria-labelledby="footer-info-title" className="bg-emerald px-5 py-12 text-white md:py-14">
        <div className="mx-auto max-w-3xl text-center">
          <h2 id="footer-info-title" className="text-[26px] font-extrabold tracking-[-0.02em] md:text-[32px]">For Information</h2>

          {links.length > 0 && (
            <ul className="mt-5 flex flex-wrap items-center justify-center gap-y-2">
              {links.map((x, i) => (
                <li key={`${x.name}-${i}`} className="flex items-center">
                  {i > 0 && <span aria-hidden="true" className="mx-3 h-7 w-px bg-white/40 md:mx-4" />}
                  <a
                    href={x.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${x.label} NanaKoe`}
                    title={x.label}
                    className="grid size-11 place-items-center rounded-full text-white transition hover:-translate-y-0.5 hover:bg-white/10"
                  >
                    <SocialIcon name={x.name} className="size-[26px]" />
                  </a>
                </li>
              ))}
            </ul>
          )}

          {photos.length > 0 && (
            <div className={`mt-8 grid gap-2.5 md:gap-4 ${PHOTO_GRID[Math.min(photos.length, 3)]}`}>
              {photos.slice(0, 3).map((photo, i) => {
                const img = <img src={mediaUrl(photo.url)} alt={`Foto Instagram NanaKoe ${i + 1}`} loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />;
                return igUrl ? (
                  <a key={photo.url} href={igUrl} target="_blank" rel="noopener noreferrer" aria-label={`Foto ${i + 1}, buka Instagram NanaKoe`} className="group relative block aspect-square overflow-hidden bg-white/10">
                    {img}
                    <span aria-hidden="true" className="absolute inset-0 grid place-items-center bg-emerald-700/0 text-white opacity-0 transition duration-300 group-hover:bg-emerald-700/45 group-hover:opacity-100">
                      <SocialIcon name="instagram" className="size-8" />
                    </span>
                  </a>
                ) : (
                  <div key={photo.url} className="group relative aspect-square overflow-hidden bg-white/10">{img}</div>
                );
              })}
            </div>
          )}

          {s && (s.tagline || s.halal || s.address || s.hours_text) && (
            <div className="mt-8 flex flex-col items-center gap-4">
              {(s.tagline || s.halal) && (
                <div className="flex flex-col items-center gap-1.5">
                  {s.tagline && <p className="text-[15px] font-semibold text-white md:text-[16px]">{s.tagline}</p>}
                  {s.halal && <p className="flex items-center gap-1.5 text-[13px] text-white/75"><BadgeCheck className="size-4 shrink-0 text-white/60" aria-hidden="true" />{s.halal}</p>}
                </div>
              )}
              {(s.address || s.hours_text) && (
                <div className="mx-auto flex w-fit flex-col items-start gap-3 text-[14px] text-white/85 sm:w-auto sm:flex-row sm:justify-center sm:gap-10">
                  {s.address && <p className="flex max-w-xs items-start gap-2 text-left"><MapPin className="mt-0.5 size-4 shrink-0 text-white/60" aria-hidden="true" />{s.address}</p>}
                  {s.hours_text && <p className="flex items-start gap-2 text-left"><Clock className="mt-0.5 size-4 shrink-0 text-white/60" aria-hidden="true" />{s.hours_text}</p>}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <div id="footer-bar" className="border-t border-cocoa/15 bg-[#FBF8F3] pb-16 lg:pb-0">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-3 px-5 py-5 text-center md:grid-cols-3 md:px-8 md:text-left">
          <p className="text-xl font-bold tracking-[-0.01em] text-emerald">NanaKoe</p>
          <p className="text-[13px] text-muted md:text-center">© {new Date().getFullYear()} {s ? s.cafe_name : ''}</p>
          <ul className="flex flex-wrap items-center justify-center gap-1.5 md:justify-end">
            {links.map((x, i) => (
              <li key={`${x.name}-${i}`}>
                <a
                  href={x.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${x.label} NanaKoe`}
                  title={x.label}
                  className="grid size-9 place-items-center rounded-full bg-emerald text-white transition-colors hover:bg-emerald-700"
                >
                  <SocialIcon name={x.name} className="size-[18px]" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

export default function Layout() {
  const { pathname, hash } = useLocation();
  const isHome = pathname === '/';
  const fullWidth = isHome || pathname === '/lokasi';
  useEffect(() => { if (!hash) window.scrollTo(0, 0); }, [pathname, hash]);
  useLayoutEffect(() => {
    document.body.classList.add('public-ui');
    return () => document.body.classList.remove('public-ui');
  }, []);
  return (
    <div className="min-h-screen bg-[#FBF8F3] pb-16 lg:pb-0">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-white focus:p-2">Lewati ke konten</a>
      <Navbar />
      <main id="main" className={fullWidth ? '' : 'mx-auto max-w-7xl px-4 py-5 md:px-8 md:py-7'}><Outlet /></main>
      <Footer isHome={fullWidth} />
      <BottomNav />
      {pathname !== '/asisten' && <ChatWidget />}
    </div>
  );
}
