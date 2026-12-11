import React from "react";

export default function LegalLayout({ kicker, title, updated, children }) {
  return (
    <>
      <section className="relative overflow-hidden bg-ink-950">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(24,158,154,0.2),transparent_60%)]" />
        <div className="container-x relative py-14">
          <span className="section-kicker border-white/20 bg-white/10 text-royal-100">{kicker}</span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">{title}</h1>
          {updated && <p className="mt-2 text-sm text-white/70">Last updated: {updated}</p>}
        </div>
      </section>
      <section className="container-x py-12">
        <div className="card mx-auto max-w-3xl px-8 py-10 sm:px-12">
          <div className="prose-sm space-y-4 text-[15px] leading-relaxed text-ink-600">{children}</div>
        </div>
      </section>
    </>
  );
}

export function Clause({ n, title, children }) {
  return (
    <div>
      <h2 className="text-lg font-bold text-ink-900">
        {n}. {title}
      </h2>
      <div className="mt-2 space-y-3">{children}</div>
    </div>
  );
}
