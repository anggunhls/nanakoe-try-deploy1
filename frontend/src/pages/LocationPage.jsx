import { Link } from 'react-router-dom';
import { Clock, MapPin, Phone } from 'lucide-react';
import { displayPhone, waLink } from '../api/client';
import { useApp } from '../context/AppContext';
import { PageLoader } from '../components/ui';
import SocialIcon from '../components/SocialIcon';

const FOTO = {
  hero: '/lokasi/hero.webp',
  tentang: '/lokasi/tentang.webp',
  kiri: '/lokasi/kiri.webp',
  kanan: '/lokasi/kanan.webp',
};

function Eyebrow({ children, light = false }) {
  return <p className={`text-[12.5px] font-bold uppercase tracking-[0.18em] ${light ? 'text-white/70' : 'text-emerald'}`}>{children}</p>;
}

export default function LocationPage() {
  const { catalog } = useApp();
  if (!catalog) return <PageLoader />;
  const s = catalog.settings;
  const mapQuery = `${s.cafe_name}, ${s.address}`;
  const info = [
    { icon: MapPin, label: 'Alamat', value: s.address },
    { icon: Clock, label: 'Jam Operasional', value: s.hours_text },
    { icon: Phone, label: 'Kontak', value: `${displayPhone(s.whatsapp)} (WhatsApp)` },
  ];

  return (
    <div className="font-brand">
      
      <section className="relative isolate -mt-5 grid h-[300px] place-items-center overflow-hidden pt-5 md:h-[420px]">
        <img src={FOTO.hero} alt="" aria-hidden="true" className="absolute inset-0 -z-10 size-full object-cover" />
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-black/35 via-emerald-700/50 to-emerald-700/75" />
        <div className="px-4 text-center text-white">
          <h1 className="text-[44px] font-extrabold tracking-[-0.02em] [text-shadow:0_2px_16px_rgba(0,0,0,0.3)] md:text-[64px]">Lokasi</h1>
          <p className="mt-1 text-[14px] text-white/80"><Link to="/" className="hover:text-white">Beranda</Link> / <span className="text-white">Lokasi</span></p>
        </div>
      </section>

      <section aria-labelledby="lokasi-tentang" className="bg-[#FBF8F3]">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-[0.85fr_1.15fr] md:gap-16 md:px-8 md:py-20">
          <div className="mx-auto w-full max-w-[400px] overflow-hidden rounded-b-[32px] rounded-t-full shadow-[0_20px_50px_rgba(102,79,73,0.15)]">
            <img src={FOTO.tentang} alt={`Suasana di dalam ${s.cafe_name}`} className="aspect-[4/5] size-full object-cover" />
          </div>
          <div>
            <Eyebrow>Discover Our Location</Eyebrow>
            <h2 id="lokasi-tentang" className="mt-3 text-[32px] font-extrabold leading-tight tracking-[-0.02em] text-ink md:text-[44px]">Temukan Nanakoe Café</h2>
            <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-muted md:text-[17px]">
              Temukan tempat terbaik untuk menikmati hidangan favoritmu. Kami hadir untuk memberikan pengalaman bersantai yang nyaman dan menyenangkan di setiap kunjungan.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="lokasi-kunjungi" className="bg-emerald">
      
        <div className="grid grid-cols-2 lg:hidden">
          <img src={FOTO.kiri} alt="" aria-hidden="true" className="h-44 w-full object-cover sm:h-56" />
          <img src={FOTO.kanan} alt="" aria-hidden="true" className="h-44 w-full object-cover sm:h-56" />
        </div>
        <div className="grid lg:min-h-[620px] lg:grid-cols-[1fr_minmax(0,600px)_1fr]">
          <img src={FOTO.kiri} alt="" aria-hidden="true" className="hidden size-full object-cover lg:block" />
          <div className="flex flex-col justify-center px-5 py-14 text-center text-white md:px-12 md:py-16">
            <Eyebrow light>Visit Us</Eyebrow>
            <h2 id="lokasi-kunjungi" className="mt-3 text-[30px] font-extrabold leading-tight tracking-[-0.02em] md:text-[40px]">Kami Menantikan Kunjunganmu!</h2>
            <p className="mx-auto mt-3 max-w-md text-[15.5px] leading-relaxed text-white/80">Rencanakan kunjunganmu dan nikmati berbagai sajian istimewa di Nanakoe Café.</p>
            <ul className="mt-8 flex flex-col gap-3 text-left">
              {info.map(({ icon: Icon, label, value }) => (
                <li key={label} className="flex items-start gap-4 rounded-2xl bg-white/10 p-4 ring-1 ring-white/10">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-emerald"><Icon className="size-5" /></span>
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-semibold uppercase tracking-[0.08em] text-white/65">{label}</p>
                    <p className="mt-0.5 text-[15px] font-semibold leading-snug">{value}</p>
                  </div>
                </li>
              ))}
            </ul>
            <a
              href={waLink(s.whatsapp, 'Halo NANAKOE, saya ingin bertanya.')}
              target="_blank"
              rel="noopener noreferrer"
              className="mx-auto mt-8 inline-flex h-12 items-center gap-2.5 rounded-full bg-white px-7 text-[15px] font-bold text-emerald shadow-[0_8px_20px_rgba(0,0,0,0.15)] transition-colors hover:bg-cocoa-50"
            >
              <SocialIcon name="whatsapp" className="size-5" />Hubungi Kami
            </a>
          </div>
          <img src={FOTO.kanan} alt="" aria-hidden="true" className="hidden size-full object-cover lg:block" />
        </div>
      </section>

      <section aria-labelledby="lokasi-peta" className="bg-[#FBF8F3]">
        <div className="mx-auto max-w-6xl px-4 py-14 md:px-8 md:py-20">
          <div className="text-center">
            <Eyebrow>Find Us on Maps</Eyebrow>
            <h2 id="lokasi-peta" className="mt-3 text-[30px] font-extrabold tracking-[-0.02em] text-ink md:text-[40px]">Temukan Lokasi Kami</h2>
          </div>
          <div className="mt-8 overflow-hidden rounded-3xl border border-cocoa/10 bg-cocoa-50 shadow-[0_20px_50px_rgba(102,79,73,0.10)]">
            <iframe
              title={`Peta lokasi ${s.cafe_name}`}
              src={`https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`}
              className="block h-[340px] w-full md:h-[460px]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </section>
    </div>
  );
}
