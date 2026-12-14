import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, Sparkles, X } from 'lucide-react';
import { api } from '../api/client';
import { Spinner } from './ui';

const SID_KEY = 'nanakoe.chat.session';
const SUGGEST = ['Rekomendasi menu pedas', 'Minuman segar non-kopi', 'Makanan di bawah 30 ribu', 'Bisa delivery?'];

/** Percakapan chatbot. Riwayat disimpan di database (via backend), sesi diingat di browser. */
export function ChatPanel({ compact = false }) {
  const [msgs, setMsgs] = useState([{ role: 'assistant', content: 'Halo! Aku Asisten NanaKoe. Mau cari rekomendasi menu atau info cafe?' }]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [sid, setSid] = useState(() => { try { return localStorage.getItem(SID_KEY) || ''; } catch { return ''; } });
  const log = useRef(null);

  useEffect(() => {
    if (!sid) return;
    api.get(`/chat/${sid}`).then((h) => { if (h.length) setMsgs((m) => [m[0], ...h]); }).catch(() => { setSid(''); try { localStorage.removeItem(SID_KEY); } catch { /* */ } });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight; }, [msgs, busy]);

  async function send(q) {
    const message = (q ?? text).trim();
    if (!message || busy) return;
    setText('');
    setMsgs((m) => [...m, { role: 'user', content: message }]);
    setBusy(true);
    try {
      const r = await api.post('/chat', { message, session_id: sid || null });
      if (r.session_id !== sid) { setSid(r.session_id); try { localStorage.setItem(SID_KEY, r.session_id); } catch { /* */ } }
      setMsgs((m) => [...m, { role: 'assistant', content: r.answer }]);
    } catch (e) {
      setMsgs((m) => [...m, { role: 'assistant', content: e.message, error: true }]);
    } finally { setBusy(false); }
  }

  return (
    <div className={`flex flex-col font-brand ${compact ? 'h-[min(560px,72vh)]' : 'h-[calc(100dvh-250px)] min-h-[460px]'}`}>
      {/* Area percakapan: latar krem, gelembung asisten putih, gelembung pengguna hijau emerald */}
      <div ref={log} className={`flex flex-1 flex-col gap-3 overflow-y-auto bg-[#FBF8F3] ${compact ? 'p-4' : 'p-5 md:p-6'}`} aria-live="polite">
        {msgs.map((m, i) => (
          <div
            key={i}
            className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-[14px] leading-relaxed ${
              m.role === 'user'
                ? 'self-end rounded-br-md bg-emerald text-white shadow-[0_4px_12px_rgba(30,94,69,0.18)]'
                : `self-start rounded-bl-md border bg-white shadow-[0_1px_2px_rgba(102,79,73,0.06)] ${m.error ? 'border-danger/30 text-danger' : 'border-cocoa/10 text-ink'}`
            }`}
          >
            {m.content}
          </div>
        ))}
        {busy && <div className="flex items-center gap-2 self-start rounded-2xl rounded-bl-md border border-cocoa/10 bg-white px-4 py-2.5 text-[13px] text-muted"><Spinner className="size-4 text-emerald" />Asisten sedang mengetik…</div>}
      </div>

      <div className={`border-t border-cocoa/10 bg-white ${compact ? 'px-4 pb-3 pt-3' : 'px-5 pb-4 pt-4 md:px-6'}`}>
        {/* Saran pertanyaan: tombol dengan border yang jelas */}
        <div className="scrollbar-none -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {SUGGEST.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => send(s)}
              disabled={busy}
              className="shrink-0 whitespace-nowrap rounded-full border border-cocoa/25 bg-white px-3.5 py-1.5 text-[13px] font-semibold text-cocoa transition-colors hover:border-emerald hover:bg-emerald/5 hover:text-emerald disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>

        {/* Kolom pertanyaan: gaya sama dengan search menu di beranda */}
        <form className="mt-3 flex items-center gap-2 rounded-full bg-emerald/10 p-1.5" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={500}
            placeholder="Tulis pertanyaanmu…"
            aria-label="Pertanyaan"
            className="h-11 min-w-0 flex-1 rounded-full bg-white px-4 text-[14.5px] text-ink shadow-[0_1px_3px_rgba(30,94,69,0.12)] outline-none placeholder:text-muted/70 focus:ring-2 focus:ring-emerald/40"
          />
          <button
            className="grid size-11 shrink-0 place-items-center rounded-full bg-emerald text-white shadow-[0_4px_10px_rgba(30,94,69,0.25)] transition-colors hover:bg-emerald-700 disabled:bg-emerald/40 disabled:shadow-none"
            disabled={busy || !text.trim()}
            aria-label="Kirim"
          >
            <Send className="size-4" />
          </button>
        </form>
        <p className="mt-2.5 text-center text-[11.5px] text-muted">Asisten hanya memberi informasi. Pemesanan dilakukan lewat tombol Beli di menu.</p>
      </div>
    </div>
  );
}

export function ChatHeader({ compact = false, onClose }) {
  return (
    <div className={`flex items-center gap-3 bg-emerald font-brand text-white ${compact ? 'px-4 py-3.5' : 'px-5 py-4 md:px-6 md:py-5'}`}>
      <span className={`grid shrink-0 place-items-center rounded-full bg-white/15 ring-1 ring-white/25 ${compact ? 'size-10' : 'size-11'}`}>
        <Sparkles className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <strong className={`block font-bold ${compact ? 'text-[15px]' : 'text-[17px]'}`}>Asisten NanaKoe</strong>
        <span className="flex items-start gap-1.5 text-[12px] leading-snug text-white/80">
          <span className="mt-[5px] size-2 shrink-0 rounded-full bg-[#7FE0B0]" aria-hidden="true" />
          {compact ? 'Tanya menu, harga, rekomendasi' : 'Tanya menu, harga, rekomendasi, jam buka, atau delivery'}
        </span>
      </div>
      {onClose && (
        <button onClick={onClose} aria-label="Tutup asisten" className="grid size-9 place-items-center rounded-full text-white/85 transition-colors hover:bg-white/15 hover:text-white">
          <X className="size-5" />
        </button>
      )}
    </div>
  );
}

export default function ChatWidget() {
  const nav = useNavigate();
  const [open, setOpen] = useState(false);

  const [lift, setLift] = useState(false);
  useEffect(() => {
    const bar = document.getElementById('footer-bar');
    if (!bar || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(([entry]) => setLift(entry.isIntersecting));
    io.observe(bar);
    return () => io.disconnect();
  }, []);
  
  const openAssistant = () => {
    if (window.matchMedia && window.matchMedia('(min-width: 1024px)').matches) setOpen(true);
    else nav('/asisten');
  };
  return (
    <>
      <button
        onClick={openAssistant}
        className={`no-print group fixed bottom-[76px] right-3 z-30 isolate overflow-hidden rounded-full bg-white p-[3px] shadow-[0_10px_28px_rgba(23,75,55,0.35)] transition-[bottom,transform] duration-300 hover:-translate-y-0.5 lg:right-6 ${lift ? 'lg:bottom-[100px]' : 'lg:bottom-6'}`}
        aria-label="Buka Asisten NANAKOE"
      >
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 -z-10 aspect-square w-[160%] -translate-x-1/2 -translate-y-1/2 animate-[spin_3s_linear_infinite] bg-[conic-gradient(from_0deg,transparent_0deg,transparent_200deg,#D9B48F_270deg,#664F49_345deg,transparent_360deg)]"
        />
        <span className="flex size-14 items-center justify-center gap-2.5 rounded-full bg-emerald font-brand font-bold text-white transition-colors group-hover:bg-emerald-700 lg:size-auto lg:px-5 lg:py-3">
          <Sparkles className="size-6 lg:size-5" /><span className="hidden lg:inline">Tanya Asisten</span>
        </span>
      </button>
      {open && (
        <div className="slideup fixed bottom-6 right-6 z-50 hidden w-[390px] overflow-hidden rounded-3xl border border-cocoa/10 bg-white shadow-[0_24px_60px_rgba(23,75,55,0.28)] lg:block" role="dialog" aria-label="Asisten NanaKoe">
          <ChatHeader compact onClose={() => setOpen(false)} />
          <ChatPanel compact />
        </div>
      )}
    </>
  );
}
