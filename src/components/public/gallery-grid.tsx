"use client";

import Image from "next/image";
import { useEffect, useState, useCallback } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

type Img = { src: string; category: string; caption: string };

export function GalleryGrid({ images, categories }: { images: Img[]; categories: readonly string[] }) {
  const [active, setActive] = useState<string>("All");
  const [index, setIndex] = useState<number | null>(null);
  const filtered = active === "All" ? images : images.filter((i) => i.category === active);

  const close = useCallback(() => setIndex(null), []);
  const prev = useCallback(() => setIndex((i) => (i === null ? null : (i - 1 + filtered.length) % filtered.length)), [filtered.length]);
  const next = useCallback(() => setIndex((i) => (i === null ? null : (i + 1) % filtered.length)), [filtered.length]);

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, close, prev, next]);

  // touch swipe
  const [touchX, setTouchX] = useState<number | null>(null);

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-6" role="tablist" aria-label="Gallery categories">
        {categories.map((c) => (
          <button
            key={c}
            role="tab"
            aria-selected={active === c}
            onClick={() => { setActive(c); setIndex(null); }}
            className={`min-h-[44px] px-4 rounded-full border text-[14px] font-semibold transition-colors ${active === c ? "bg-primary text-on-primary border-primary" : "bg-surface text-on-background border-border hover:border-primary/40"}`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((img, i) => (
          <button
            key={img.src + i}
            className="card-surface overflow-hidden text-left group focus-visible:outline focus-visible:outline-3 focus-visible:outline-focus"
            onClick={() => setIndex(i)}
            aria-label={`Open image: ${img.caption}`}
          >
            <div className="relative aspect-[4/3] bg-[#e8efe9]">
              <Image src={img.src} alt={img.caption} fill className="object-cover transition-transform duration-300 group-hover:scale-[1.02]" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" />
            </div>
            <div className="p-3">
              <p className="text-[13px] font-medium text-on-background">{img.caption}</p>
              <p className="text-[12px] text-muted">{img.category}</p>
            </div>
          </button>
        ))}
      </div>

      {index !== null && filtered[index] && (
        <div className="fixed inset-0 z-50 bg-[#10221a]/92 flex flex-col" role="dialog" aria-modal="true" aria-label="Image viewer">
          <div className="flex items-center justify-between gap-4 p-3 sm:p-4 text-white">
            <p className="text-[14px] text-[#d7e8e1]">{index + 1} / {filtered.length} — {filtered[index].caption}</p>
            <button onClick={close} className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-[8px] hover:bg-white/10" aria-label="Close viewer">
              <X size={24} />
            </button>
          </div>
          <div
            className="flex-1 relative flex items-center justify-center px-4 sm:px-16 pb-6"
            onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touchX === null) return;
              const dx = e.changedTouches[0].clientX - touchX;
              if (dx > 40) prev();
              if (dx < -40) next();
              setTouchX(null);
            }}
          >
            <button onClick={prev} className="hidden sm:inline-flex absolute left-3 top-1/2 -translate-y-1/2 min-h-[48px] min-w-[48px] items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white" aria-label="Previous image">
              <ChevronLeft size={28} />
            </button>
            <div className="relative w-full max-w-[1100px] h-[60vh] sm:h-[72vh]">
              <Image src={filtered[index].src} alt={filtered[index].caption} fill className="object-contain" sizes="100vw" priority />
            </div>
            <button onClick={next} className="hidden sm:inline-flex absolute right-3 top-1/2 -translate-y-1/2 min-h-[48px] min-w-[48px] items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white" aria-label="Next image">
              <ChevronRight size={28} />
            </button>
          </div>
          <div className="sm:hidden flex justify-center gap-3 pb-6">
            <button onClick={prev} className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-full bg-white/10 text-white" aria-label="Previous image"><ChevronLeft size={24} /></button>
            <button onClick={next} className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-full bg-white/10 text-white" aria-label="Next image"><ChevronRight size={24} /></button>
          </div>
        </div>
      )}
    </div>
  );
}
