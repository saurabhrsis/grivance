import React, { useEffect, useState, useCallback } from "react";
import { X, ChevronLeft, ChevronRight, Play, Images, Video, MapPin } from "lucide-react";
import { galleryImages, galleryVideos, places } from "../../data/i18n";
import { usePreferences } from "../../context/PreferencesContext";
import { clsx } from "../../lib/cn";

function Lightbox({ items, index, onClose, onPrev, onNext }) {
  const { t } = usePreferences();
  const item = items[index];

  const handleKey = useCallback(
    (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    },
    [onClose, onPrev, onNext]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [handleKey]);

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-ink-950/95 p-4 animate-fadeUp"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      {/* top bar */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-4 py-3.5 sm:px-6">
        <p className="text-sm font-semibold text-white">
          {item.caption}
          <span className="ml-2.5 text-xs font-medium text-white/60">
            {index + 1} / {items.length}
          </span>
        </p>
        <button
          onClick={onClose}
          aria-label={t("gal.close")}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
        >
          <X size={19} />
        </button>
      </div>

      {/* media */}
      <div className="max-h-[78vh] w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
        {item.type === "video" ? (
          <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black">
            <iframe
              src={`https://www.youtube.com/embed/${item.videoId}?autoplay=1`}
              title={item.caption}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          <img src={item.src} alt={item.caption} className="mx-auto max-h-[78vh] w-auto max-w-full rounded-2xl object-contain" />
        )}
      </div>

      {/* prev / next */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onPrev();
        }}
        aria-label={t("gal.prev")}
        className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 sm:left-6"
      >
        <ChevronLeft size={22} />
      </button>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onNext();
        }}
        aria-label={t("gal.next")}
        className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-6"
      >
        <ChevronRight size={22} />
      </button>
    </div>
  );
}

export default function Gallery() {
  const { t, lang } = usePreferences();
  const [tab, setTab] = useState("images");
  const [lightbox, setLightbox] = useState(null); // { items, index }

  const placesList = places[lang] || places.en;

  const images = galleryImages.map((g) => ({
    type: "image",
    src: g.src,
    caption: g.place != null ? placesList[g.place]?.name || "" : g.name,
  }));

  const videos = galleryVideos.map((v) => ({
    type: "video",
    videoId: v.id,
    thumb: `https://img.youtube.com/vi/${v.id}/hqdefault.jpg`,
    caption: v.title,
  }));

  const items = tab === "images" ? images : videos;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-linear-to-br from-royal-800 via-royal-900 to-ink-950">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,116,32,0.18),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(76,99,245,0.28),transparent_60%)]" />
        <div className="container-x relative py-14 lg:py-16">
          <span className="section-kicker border-white/20 bg-white/10 text-royal-100">{t("gal.kicker")}</span>
          <h1 className="mt-3 max-w-3xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">{t("gal.h1")}</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/80">{t("gal.sub")}</p>
        </div>
      </section>

      {/* Tabs */}
      <section className="container-x py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex rounded-2xl border border-ink-100 bg-card p-1.5 shadow-soft">
            <button
              onClick={() => setTab("images")}
              className={clsx(
                "flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all",
                tab === "images" ? "bg-royal-600 text-white shadow-soft" : "text-ink-500 hover:text-royal-700"
              )}
            >
              <Images size={16} /> {t("gal.images")}
            </button>
            <button
              onClick={() => setTab("videos")}
              className={clsx(
                "flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all",
                tab === "videos" ? "bg-royal-600 text-white shadow-soft" : "text-ink-500 hover:text-royal-700"
              )}
            >
              <Video size={16} /> {t("gal.videos")}
            </button>
          </div>
          {tab === "videos" && <p className="text-xs font-medium text-ink-400">{t("gal.videoNote")}</p>}
        </div>

        {/* Image grid */}
        {tab === "images" && (
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 sm:gap-4">
            {images.map((img, i) => (
              <button
                key={img.src + i}
                onClick={() => setLightbox({ items: images, index: i })}
                className="group relative aspect-[4/3] overflow-hidden rounded-2xl shadow-soft"
              >
                <img
                  src={img.src}
                  alt={img.caption}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 flex items-end bg-linear-to-t from-ink-950/70 via-transparent to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-white">
                    <MapPin size={12} /> {img.caption}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Video grid */}
        {tab === "videos" && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((v, i) => (
              <button
                key={v.videoId}
                onClick={() => setLightbox({ items: videos, index: i })}
                className="group overflow-hidden rounded-2xl border border-ink-100 bg-card text-left shadow-soft transition-all hover:-translate-y-1 hover:shadow-lift"
              >
                <div className="relative aspect-video overflow-hidden">
                  <img src={v.thumb} alt={v.caption} loading="lazy" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 flex items-center justify-center bg-ink-950/35 transition-colors group-hover:bg-ink-950/20">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-flame-500 text-white shadow-lift transition-transform group-hover:scale-110">
                      <Play size={22} className="ml-0.5" fill="currentColor" />
                    </span>
                  </div>
                </div>
                <div className="p-4">
                  <p className="line-clamp-2 text-sm font-semibold text-ink-800">{v.caption}</p>
                  <p className="mt-1.5 text-xs text-royal-600">{t("gal.watch")} →</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Lightbox */}
      {lightbox && (
        <Lightbox
          items={lightbox.items}
          index={lightbox.index}
          onClose={() => setLightbox(null)}
          onPrev={() => setLightbox((b) => ({ ...b, index: (b.index - 1 + b.items.length) % b.items.length }))}
          onNext={() => setLightbox((b) => ({ ...b, index: (b.index + 1) % b.items.length }))}
        />
      )}
    </>
  );
}
