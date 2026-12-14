import { useLayoutEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { useApp } from '../context/AppContext';
import { Button, Field, FullPageMessage, Notice } from '../components/ui';
import { ChatHeader, ChatPanel } from '../components/ChatWidget';

const safeNext = (n, fb = '/') => (n && /^\/(?!\/)/.test(n) ? n : fb);

const authInput = 'h-12 w-full rounded-xl border border-cocoa/20 bg-white px-4 text-[15px] text-ink outline-none transition placeholder:text-muted/60 focus:border-emerald focus:ring-4 focus:ring-emerald/15';
const authBtn = 'flex h-12 w-full items-center justify-center gap-2 rounded-full bg-emerald text-[15px] font-bold text-white shadow-[0_8px_18px_rgba(30,94,69,0.25)] transition-colors hover:bg-emerald-700 disabled:opacity-70';
const authLink = 'font-bold text-emerald underline-offset-2 hover:underline';

function AuthShell({ title, subtitle, sideTitle, children }) {
  return (
    <div className="mx-auto flex w-full max-w-5xl items-center py-2 font-brand md:min-h-[calc(100svh-170px)] md:py-8">
      <div className="grid w-full overflow-hidden rounded-3xl border border-cocoa/10 bg-white shadow-[0_20px_50px_rgba(102,79,73,0.10)] md:min-h-[560px] md:grid-cols-[1fr_1.05fr]">
        <aside className="relative hidden flex-col justify-between gap-10 overflow-hidden bg-emerald p-10 text-white md:flex">
          <img src="/brand/interior-nanakoe.webp" alt="" aria-hidden="true" className="absolute inset-0 size-full object-cover" />
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-emerald/85 via-emerald/60 to-emerald/90" />
          <div className="relative">
            <p className="text-[28px] font-bold tracking-[-0.01em]">NanaKoe</p>
            <p className="text-[15px] text-white/80">Café &amp; Pastry</p>
          </div>
          <div className="relative">
            <h2 className="text-[34px] font-extrabold leading-tight tracking-[-0.01em] [text-shadow:0_2px_12px_rgba(0,0,0,0.25)]">{sideTitle}</h2>
          </div>
        </aside>
        <div className="flex flex-col justify-center p-6 sm:p-9 md:p-12">
          <h1 className="text-[28px] font-extrabold tracking-[-0.02em] text-ink md:text-[34px]">{title}</h1>
          <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted">{subtitle}</p>
          <div className="mt-7 [&_.label]:text-[13px] [&_.label]:font-semibold">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function Login({ admin = false }) {
  const { setUser, user, toast } = useApp();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useLayoutEffect(() => {
    if (!admin) return undefined;
    document.body.classList.add('admin-ui');
    return () => document.body.classList.remove('admin-ui');
  }, [admin]);
  if (user && user.role === 'admin') return <Navigate to="/pengelola" replace />;
  if (user && !admin) return <Navigate to={safeNext(params.get('next'))} replace />;

  async function submit(e) {
    e.preventDefault(); setErr('');
    if (!f.email || !f.password) { setErr('Email dan password wajib diisi.'); return; }
    setBusy(true);
    try {
      const u = await api.post('/auth/login', f);
      if (admin && u.role !== 'admin') { await api.post('/auth/logout'); setErr('Akun ini bukan akun pengelola.'); return; }
      setUser(u);
      toast(`Halo, ${u.name}!`);
      nav(u.role === 'admin' ? '/pengelola' : safeNext(params.get('next')), { replace: true });
    } catch (ex) { setErr(ex.message); } finally { setBusy(false); }
  }

  if (admin) {
    return (
      <div className="min-h-screen bg-[#FBF8F3] px-4 py-6 md:px-8">
        <p className="mb-4 pt-2 text-center font-brand text-[26px] font-extrabold tracking-[-0.02em] text-emerald md:hidden">NanaKoe</p>
        <AuthShell title="Masuk Pengelola" subtitle="Khusus staf NANAKOE Cafe & Pastry untuk mengelola pesanan dan menu." sideTitle="Dashboard Pengelola">
          <form onSubmit={submit} noValidate className="flex flex-col gap-4">
            {err && <Notice tone="error">{err}</Notice>}
            <Field label="Email"><input className={authInput} type="email" autoComplete="username" placeholder="Email pengelola" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} maxLength={120} /></Field>
            <Field label="Password"><input className={authInput} type="password" autoComplete="current-password" placeholder="Password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} maxLength={72} /></Field>
            <Button className={`${authBtn} mt-2`} loading={busy}>{busy ? 'Memeriksa…' : 'Masuk'}</Button>
            <p className="text-center text-sm text-muted"><Link className={authLink} to="/">← Ke website pelanggan</Link></p>
          </form>
        </AuthShell>
      </div>
    );
  }

  return (
    <AuthShell
      title="Masuk"
      subtitle="Masuk untuk memesan dan melihat riwayat pesanan."
      sideTitle="Selamat datang kembali!"
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        {err && <Notice tone="error">{err}</Notice>}
        <Field label="Email"><input className={authInput} type="email" autoComplete="username" placeholder="nama@email.com" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} maxLength={120} /></Field>
        <Field label="Password"><input className={authInput} type="password" autoComplete="current-password" placeholder="Password kamu" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} maxLength={72} /></Field>
        <Button className={`${authBtn} mt-2`} loading={busy}>{busy ? 'Memeriksa…' : 'Masuk'}</Button>
        <p className="text-center text-sm text-muted">Belum punya akun? <Link className={authLink} to={`/daftar?next=${encodeURIComponent(safeNext(params.get('next')))}`}>Daftar</Link></p>
      </form>
    </AuthShell>
  );
}

export function Register() {
  const { setUser, user, toast } = useApp();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '', password2: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={safeNext(params.get('next'))} replace />;
  const set = (k) => (e) => { const v = e.target.value; setF((x) => ({ ...x, [k]: v })); setErrors((x) => (x[k] ? { ...x, [k]: undefined } : x)); };

  async function submit(e) {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 2) er.name = 'Nama minimal 2 karakter.';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Format email tidak valid.';
    if (!/^[0-9+\s-]{9,20}$/.test(f.phone)) er.phone = 'Nomor WhatsApp tidak valid.';
    if (f.password.length < 8) er.password = 'Password minimal 8 karakter.';
    if (f.password !== f.password2) er.password2 = 'Konfirmasi password tidak sama.';
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      const { password2, ...body } = f; 
      const u = await api.post('/auth/register', body);
      setUser(u); toast('Registrasi berhasil. Selamat datang di NANAKOE!');
      nav(safeNext(params.get('next')), { replace: true });
    } catch (ex) { setErrors({ ...ex.details, _: ex.message }); } finally { setBusy(false); }
  }

  return (
    <AuthShell
      title="Daftar Akun"
      subtitle="Data ini dipakai untuk mengisi form pesanan otomatis."
      sideTitle="Gabung bersama NanaKoe"
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        {errors._ && <Notice tone="error">{errors._}</Notice>}
        <Field label="Nama lengkap" error={errors.name}><input className={authInput} value={f.name} onChange={set('name')} autoComplete="name" placeholder="Nama kamu" maxLength={60} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email" error={errors.email}><input className={authInput} type="email" value={f.email} onChange={set('email')} autoComplete="email" placeholder="nama@email.com" maxLength={120} /></Field>
          <Field label="Nomor WhatsApp" error={errors.phone}><input className={authInput} value={f.phone} onChange={set('phone')} inputMode="tel" placeholder="0812 3456 7890" maxLength={20} /></Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password" hint="Minimal 8 karakter" error={errors.password}><input className={authInput} type="password" value={f.password} onChange={set('password')} autoComplete="new-password" maxLength={72} /></Field>
          <Field label="Ulangi password" error={errors.password2}><input className={authInput} type="password" value={f.password2} onChange={set('password2')} autoComplete="new-password" maxLength={72} /></Field>
        </div>
        <Button className={`${authBtn} mt-2`} loading={busy}>Daftar</Button>
        <p className="text-center text-sm text-muted">Sudah punya akun? <Link className={authLink} to={`/masuk?next=${encodeURIComponent(safeNext(params.get('next')))}`}>Masuk</Link></p>
      </form>
    </AuthShell>
  );
}

export function Assistant() {
  return (
    <div className="mx-auto max-w-3xl font-brand">
      <div className="overflow-hidden rounded-3xl border border-cocoa/10 bg-white shadow-[0_20px_50px_rgba(102,79,73,0.10)]">
        <ChatHeader />
        <ChatPanel />
      </div>
    </div>
  );
}

export function NotFound() {
  return (
    <FullPageMessage
      visual={<p className="text-[96px] font-extrabold leading-none tracking-[-0.04em] text-emerald md:text-[128px]">404</p>}
      title="Halaman tidak ditemukan"
      actions={<>
        <Link to="/" className="btn-primary px-6">Kembali ke beranda</Link>
        <Link to="/#menu" className="btn-outline px-6">Lihat menu</Link>
      </>}
    >
      Halaman yang kamu cari tidak ada atau sudah dipindahkan. Yuk, kembali dan lanjut pilih menu favoritmu.
    </FullPageMessage>
  );
}
