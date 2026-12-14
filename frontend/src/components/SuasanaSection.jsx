import { useState } from 'react';

const ITEMS = [
  {
    src: '/suasana/wfc-friendly.webp',
    title: 'WFC Friendly',
    desc: 'Suasana tenang untuk kerja atau belajar, dengan fasilitas pendukung yang lengkap.',
  },
  {
    src: '/suasana/cozy.webp',
    title: 'Cozy',
    desc: 'Tempat duduk nyaman dan suasana hangat, pas untuk bersantai lebih lama.',
  },
  {
    src: '/suasana/aesthetic.webp',
    title: 'Aesthetic',
    desc: 'Sudut-sudut cantik yang siap jadi latar foto favoritmu.',
  },
  {
    src: '/suasana/homey.webp',
    title: 'Homey',
    desc: 'Hangat seperti di rumah sendiri, cocok untuk kumpul bersama keluarga dan teman.',
  },
];

const ACTIVE_WIDTH = 34; 

function panelWidths(active, n) {
  const widths = Array(n).fill(100 / n);
  if (active === null) return widths;
  widths[active] = ACTIVE_WIDTH;
  const shrinking = [];
  for (let i = 0; i < n; i += 1) {
    if (active < n / 2 ? i > active : i < active) shrinking.push(i);
  }
  const untouched = widths.reduce((sum, w, i) => (i === active || shrinking.includes(i) ? sum : sum + w), 0);
  const each = (100 - ACTIVE_WIDTH - untouched) / shrinking.length;
  shrinking.forEach((i) => { widths[i] = each; });
  return widths;
}

export default function SuasanaSection() {
  const [active, setActive] = useState(null);
  const widths = panelWidths(active, ITEMS.length);

  return (
    <section aria-labelledby="suasana-title" className="bg-[#FBF8F3]">
      <div className="mx-auto max-w-7xl px-4 py-14 md:px-8 md:py-20">
        <h2 id="suasana-title" className="text-center font-brand text-[30px] font-extrabold tracking-[-0.02em] text-ink md:text-[44px]">
          Nanakoe Café &amp; Pastry
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-center font-brand text-[15px] leading-relaxed text-muted md:text-[17px]">
          Beralamat di Puri Indah Ketintang, SOHO 12, Jl. Ketintang Madya No.144, Nanakoe Cafe and Pastry merupakan salah satu entri direktori kuliner di area tersebut. Tempat ini dikategorikan sebagai Kafe.
        </p>

        <div
          className="-mx-4 mt-10 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:mt-12 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden"
          onMouseLeave={() => setActive(null)}
          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setActive(null); }}
        >
          {ITEMS.map((item, i) => {
            const isActive = active === i;
            return (
              <button
                key={item.title}
                type="button"
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                aria-pressed={isActive}
                style={{ flexGrow: widths[i] }}
                className="relative h-[380px] shrink-0 basis-[78%] snap-start overflow-hidden rounded-xl text-left transition-[flex-grow] duration-500 ease-out sm:basis-[46%] md:h-[460px] md:shrink md:basis-0 lg:h-[500px]"
              >
                <img src={item.src} alt={item.title} loading="lazy" className="absolute inset-0 size-full object-cover" />

                {/* Lapisan gelap */}
                <span aria-hidden="true" className={`absolute inset-0 bg-black/35 transition-opacity duration-500 ${isActive ? 'md:opacity-100' : 'opacity-0'}`} />
                <span aria-hidden="true" className={`absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent transition-opacity duration-500 ${isActive ? 'opacity-100' : 'opacity-100 md:opacity-0'}`} />

                <span className={`absolute inset-x-0 bottom-0 p-5 text-white transition-all duration-500 md:p-7 ${isActive ? 'md:translate-y-0 md:opacity-100 md:delay-150' : 'md:translate-y-3 md:opacity-0'}`}>
                  <span className="flex items-center gap-3 font-brand text-lg font-bold uppercase tracking-[0.04em] md:text-xl">
                    {item.title}
                    <span aria-hidden="true" className="h-px w-8 bg-white/70" />
                  </span>
                  <span className="mt-2 block w-[270px] max-w-full font-brand text-sm font-light leading-relaxed text-white/85">
                    {item.desc}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
