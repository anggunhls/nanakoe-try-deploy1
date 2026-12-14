const ITEMS = [
  { src: '/menu-sekilas/chicken-ricebowl.webp', name: 'Chicken Ricebowl' },
  { src: '/menu-sekilas/spicy-crispy-chicken-cheese.webp', name: 'Spicy Crispy Chicken Cheese' },
  { src: '/menu-sekilas/nasi-rendang.webp', name: 'Nasi Rendang Khas Pariaman' },
  { src: '/menu-sekilas/mur-regal.webp', name: 'Mur Regal' },
  { src: '/menu-sekilas/lychee-tea.webp', name: 'Lychee Tea' },
  { src: '/menu-sekilas/biscoff-coffee.webp', name: 'Biscoff Coffee' },
];

const COPIES = 3; 

export default function MenuMarquee() {
  return (
    <section aria-labelledby="menu-sekilas-title" className="overflow-hidden bg-emerald py-14 text-white md:py-20">
      
      <style>{`@keyframes nk-marquee { from { transform: translateX(0); } to { transform: translateX(calc(-100% / ${COPIES})); } }`}</style>

      <div className="mx-auto max-w-7xl px-4 text-center md:px-8">
        <h2 id="menu-sekilas-title" className="font-brand text-[30px] font-extrabold tracking-[-0.02em] md:text-[44px]">Menu</h2>
        <p className="mx-auto mt-3 max-w-xl font-brand text-[15px] leading-relaxed text-white/85 md:text-[17px]">
          Hadirkan momen istimewa melalui sajian favorit yang dibuat untukmu.
        </p>
      </div>

      <div className="mt-10 motion-reduce:overflow-x-auto md:mt-14">
        
        <div className="flex w-max animate-[nk-marquee_40s_linear_infinite] py-4 hover:[animation-play-state:paused]">
          {Array.from({ length: COPIES }, (_, copy) => (
            <ul key={copy} aria-hidden={copy > 0 ? 'true' : undefined} className="flex shrink-0 gap-10 pr-10 md:gap-16 md:pr-16">
              {ITEMS.map((item) => (
                <li key={item.name} className="group flex w-[170px] flex-col items-center md:w-[250px]">
                  <div className="flex h-[160px] w-full items-end justify-center md:h-[240px]">
                    <img
                      src={item.src}
                      alt={item.name}
                      loading="lazy"
                      draggable="false"
                      className="max-h-full max-w-full object-contain transition-transform duration-300 ease-out [filter:drop-shadow(14px_18px_14px_rgba(0,0,0,0.35))] group-hover:scale-110"
                    />
                  </div>
                  <p className="mt-6 text-center font-brand text-[15px] font-semibold md:text-lg">{item.name}</p>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      <div className="mt-8 flex justify-center px-4 md:mt-12">
        <a href="#menu" className="rounded-full bg-white px-8 py-3 font-brand text-[15px] font-bold text-emerald transition-colors hover:bg-cocoa-50 md:px-12 md:text-base">
          Lihat Menu Lengkap
        </a>
      </div>
    </section>
  );
}
