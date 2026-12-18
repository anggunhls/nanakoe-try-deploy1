import { useEffect, useState } from 'react';
import { mediaUrl } from '../api/client';
import { useApp } from '../context/AppContext';

const SLIDE_MS = 2000;

export default function HeroSlider() {
  const { catalog } = useApp();
  const settings = (catalog && catalog.settings) || {};
  const photos = settings.hero_images || [];
  const subtitle = !catalog
    ? 'Pesan sekarang melalui Nanakoe Café & Pastry!'
    : !settings.store_open
      ? 'Cafe sedang tutup. Lihat-lihat menu dulu, pemesanan dibuka kembali saat cafe buka.'
      : !settings.open_now
        ? `Cafe sedang tutup. Pemesanan dibuka lagi saat jam buka: ${settings.hours_text}.`
        : 'Pesan sekarang melalui Nanakoe Café & Pastry!';
  const count = photos.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const current = count ? index % count : 0;

  useEffect(() => {
    if (paused || count < 2) return undefined;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % count), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [index, paused, count]);

  return (
    <section
      className="relative isolate h-[440px] overflow-hidden bg-emerald sm:h-[520px] lg:h-[calc(100svh-148px)] lg:max-h-[760px] lg:min-h-[540px]"
      aria-roledescription={count > 1 ? 'carousel' : undefined}
      aria-label="Foto NanaKoe Cafe & Pastry"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {photos.map((photo, i) => (
        <img
          key={photo.url}
          src={mediaUrl(photo.url)}
          alt=""
          className={`absolute inset-0 size-full object-cover transition-opacity duration-1000 ease-in-out ${i === current ? 'opacity-100' : 'opacity-0'}`}
        />
      ))}
      {count > 0 && <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/40 to-black/55" aria-hidden="true" />}

      <div className="relative z-10 mx-auto flex h-full max-w-5xl flex-col items-center justify-center px-5 pb-8 text-center text-white">
        <h1 className="font-brand text-[34px] font-extrabold leading-[1.08] tracking-[-0.02em] sm:text-5xl lg:text-[68px]">
          Temukan Makanan Favoritmu di Setiap Momen
        </h1>
        <p className="mt-4 font-brand text-base font-light text-white/90 sm:text-lg lg:mt-6 lg:text-2xl">
          {subtitle}
        </p>
      </div>

      {count > 1 && (
        <div className="absolute inset-x-0 bottom-6 z-10 flex justify-center gap-2.5">
          {photos.map((photo, i) => (
            <button
              key={photo.url}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Tampilkan foto ${i + 1}`}
              aria-current={i === current ? 'true' : undefined}
              className={`size-3 rounded-full transition-colors ${i === current ? 'bg-white' : 'bg-white/45 hover:bg-white/75'}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
