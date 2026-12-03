'use client';

export default function Navbar() {
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-6 sm:px-10 py-5 flex items-center justify-between pointer-events-none bg-gradient-to-b from-[#14070C]/80 via-[#14070C]/30 to-transparent">
      <button
        onClick={() => scrollToSection('hero')}
        className="pointer-events-auto group flex items-baseline gap-2.5 text-left"
        aria-label="BLOOM Home"
      >
        <span className="font-editorial text-2xl sm:text-3xl tracking-[0.22em] text-[#FFF8F1] font-light">
          BLOOM
        </span>
        <span className="hidden md:inline-block text-[10px] tracking-[0.32em] uppercase text-[#FFF8F1]/60 group-hover:text-[#ECA8BA] transition-colors">
          The Art of Flowers
        </span>
      </button>

      <nav className="pointer-events-auto hidden md:flex items-center gap-8 text-[11px] uppercase tracking-[0.26em] text-[#FFF8F1]/80 bg-black/20 backdrop-blur-md border border-white/10 rounded-full px-7 py-2.5">
        <button onClick={() => scrollToSection('story')} className="hover:text-[#ECA8BA] transition-colors cursor-pointer">
          Story
        </button>
        <button onClick={() => scrollToSection('collection')} className="hover:text-[#ECA8BA] transition-colors cursor-pointer">
          Collection
        </button>
        <button onClick={() => scrollToSection('atelier')} className="hover:text-[#ECA8BA] transition-colors cursor-pointer">
          Atelier
        </button>
        <button onClick={() => scrollToSection('occasions')} className="hover:text-[#ECA8BA] transition-colors cursor-pointer">
          Occasions
        </button>
      </nav>

      <button
        onClick={() => scrollToSection('atelier')}
        className="pointer-events-auto text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-[#FFF8F1] border border-[#FFF8F1]/30 hover:border-[#C5A46D] hover:bg-[#C5A46D]/15 backdrop-blur-md px-4 sm:px-5 py-2 rounded-full transition-all cursor-pointer"
      >
        Compose
      </button>
    </header>
  );
}
