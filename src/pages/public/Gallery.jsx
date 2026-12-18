import React, { useCallback, useEffect, useState } from "react";
import { X, ChevronLeft, ChevronRight, MapPin, Images } from "lucide-react";
import { galleryImages, places } from "../../data/i18n";
import { usePreferences } from "../../context/PreferencesContext";
import PlaceArtwork from "../../components/PlaceArtwork";

function ArtworkLightbox({ items, index, onClose, onPrev, onNext }) {
  const { t } = usePreferences();
  const item = items[index];
  const onKeyDown = useCallback((event) => {
    if (event.key === "Escape") onClose();
    if (event.key === "ArrowLeft") onPrev();
    if (event.key === "ArrowRight") onNext();
  }, [onClose, onPrev, onNext]);

  useEffect(() => {
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onKeyDown]);

  if (!item) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-ink-950/95 p-4" onClick={onClose} role="dialog" aria-modal="true" aria-label={item.caption}>
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-4 py-3.5 sm:px-6">
        <p className="text-sm font-semibold text-white">{item.caption}<span className="ml-2.5 text-xs font-medium text-white/60">{index + 1} / {items.length}</span></p>
        <button onClick={onClose} aria-label={t("gal.close")} className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20"><X size={19} /></button>
      </div>
      <div className="w-full max-w-5xl" onClick={(event) => event.stopPropagation()}>
        <PlaceArtwork art={item.art} title={item.caption} className="min-h-[45vh] rounded-2xl sm:min-h-[62vh]" />
      </div>
      <button onClick={(event) => { event.stopPropagation(); onPrev(); }} aria-label={t("gal.prev")} className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20 sm:left-6"><ChevronLeft size={22} /></button>
      <button onClick={(event) => { event.stopPropagation(); onNext(); }} aria-label={t("gal.next")} className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20 sm:right-6"><ChevronRight size={22} /></button>
    </div>
  );
}

export default function Gallery() {
  const { t, lang } = usePreferences();
  const [activeIndex, setActiveIndex] = useState(null);
  const placesList = places[lang] || places.en;
  const items = galleryImages.map((item) => ({
    art: item.art,
    caption: item.place != null ? placesList[item.place]?.name || "" : item.name,
  }));

  const close = useCallback(() => setActiveIndex(null), []);
  const previous = useCallback(() => setActiveIndex((index) => (index - 1 + items.length) % items.length), [items.length]);
  const next = useCallback(() => setActiveIndex((index) => (index + 1) % items.length), [items.length]);

  return (
    <>
      <section className="relative overflow-hidden bg-linear-to-br from-royal-800 via-royal-900 to-ink-950">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,116,32,0.18),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(76,99,245,0.28),transparent_60%)]" />
        <div className="container-x relative py-14 lg:py-16">
          <span className="section-kicker border-white/20 bg-white/10 text-royal-100"><Images size={14} /> {t("gal.kicker")}</span>
          <h1 className="mt-3 max-w-3xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">{t("gal.h1")}</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/80">{t("gal.sub")}</p>
        </div>
      </section>

      <section className="container-x py-10">
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm leading-relaxed text-amber-950">{t("gal.artNote")}</div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 sm:gap-4">
          {items.map((item, index) => (
            <button key={`${item.art}-${index}`} onClick={() => setActiveIndex(index)} className="group overflow-hidden rounded-2xl border border-ink-100 bg-card text-left shadow-soft transition hover:-translate-y-1 hover:shadow-lift" aria-label={`${t("gal.open")}: ${item.caption}`}>
              <PlaceArtwork art={item.art} title={item.caption} compact className="aspect-[4/3] min-h-0" />
              <span className="flex items-center gap-2 px-4 py-3 text-sm font-semibold text-ink-800"><MapPin size={14} className="shrink-0 text-royal-500" />{item.caption}</span>
            </button>
          ))}
        </div>
      </section>

      {activeIndex != null && <ArtworkLightbox items={items} index={activeIndex} onClose={close} onPrev={previous} onNext={next} />}
    </>
  );
}
