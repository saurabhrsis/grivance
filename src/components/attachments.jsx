import React from "react";
import { clsx } from "../lib/cn";
import { Paperclip, X, FileText, Image as ImageIcon, FileSpreadsheet, Eye, ChevronLeft, ChevronRight, Download, UploadCloud } from "lucide-react";

/* ------------------------------- helpers ------------------------------- */
export const MAX_FILES = 2;
export const MAX_FILE_MB = 5;
export const ACCEPT = ".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx";
export const ACCEPT_RE = /\.(pdf|png|jpe?g|webp|doc|docx)$/i;

export const filePreviewUrl = (fileName) =>
  `/public-portal/get-file?fileName=${encodeURIComponent(String(fileName).replace(/^\d+-\d+-/, ""))}`;

/** stored names are `${timestamp}-${rand}-${originalName}`; show the original */
export const displayName = (name) => String(name || "").replace(/^\d+-\d+-/, "");

export const isImageName = (name) => /\.(png|jpe?g|webp|gif)$/i.test(String(name || ""));

const fmtSize = (bytes) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

function fileIcon(name) {
  if (isImageName(name)) return ImageIcon;
  if (/\.pdf$/i.test(name)) return FileText;
  if (/\.docx?$/i.test(name)) return FileText;
  return FileSpreadsheet;
}

/**
 * Validate and normalise picked files.
 * incoming: File[]; existing: picker items; returns { files, error }.
 */
export function mergeFiles(existing, incoming, labels = {}) {
  const errType = labels.errType || "Only PDF, image or DOC files are allowed";
  const errCount = labels.errCount || `Maximum ${MAX_FILES} files allowed`;
  const errSize = labels.errSize || `Each file must be ${MAX_FILE_MB} MB or smaller`;
  const out = [...existing];
  let error = "";
  for (const f of incoming) {
    if (!ACCEPT_RE.test(f.name)) {
      error = errType;
      continue;
    }
    if (f.size > MAX_FILE_MB * 1048576) {
      error = errSize;
      continue;
    }
    if (out.length >= MAX_FILES) {
      error = errCount;
      break;
    }
    out.push({
      file: f,
      name: f.name,
      size: f.size,
      previewUrl: isImageName(f.name) ? URL.createObjectURL(f) : null,
    });
  }
  return { files: out, error };
}

/* ---------------------------- preview lightbox ---------------------------- */
export function FileLightbox({ items, index, onIndex, onClose }) {
  if (!items?.length) return null;
  const item = items[index] || items[0];
  const images = items.filter((i) => isImageName(i.name));
  const imgIdx = images.findIndex((i) => i.name === item.name);
  const isImg = isImageName(item.name);
  const step = (d) => {
    if (!images.length) return;
    const next = (imgIdx + d + images.length) % images.length;
    const target = items.findIndex((i) => i.name === images[next].name);
    if (target >= 0) onIndex(target);
  };
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-ink-950/80 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div className="relative max-h-[88vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-card shadow-lift" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-4 border-b border-ink-100 px-5 py-3.5">
          <p className="flex items-center gap-2 truncate text-sm font-semibold text-ink-800">
            <Eye size={15} className="text-royal-500" /> {displayName(item.name)}
          </p>
          <div className="flex items-center gap-2">
            <a
              href={item.url || filePreviewUrl(item.name)}
              download={displayName(item.name)}
              className="btn-ghost btn-sm"
              title="Download"
            >
              <Download size={15} />
            </a>
            <button onClick={onClose} className="btn-ghost btn-sm" aria-label="Close preview">
              <X size={16} />
            </button>
          </div>
        </div>
        <div className="relative flex min-h-[280px] items-center justify-center bg-ink-100/60 p-4">
          {isImg ? (
            <img
              src={item.url || filePreviewUrl(item.name)}
              alt={displayName(item.name)}
              className="max-h-[70vh] w-auto max-w-full rounded-xl object-contain"
            />
          ) : (
            <div className="py-12 text-center">
              {React.createElement(fileIcon(item.name), { size: 44, className: "mx-auto text-royal-400" })}
              <p className="mt-4 text-sm font-semibold text-ink-700">{displayName(item.name)}</p>
              <a
                href={item.url || filePreviewUrl(item.name)}
                target="_blank"
                rel="noreferrer"
                className="btn-primary btn-sm mt-4 inline-flex"
              >
                <Eye size={14} /> Open file
              </a>
            </div>
          )}
          {images.length > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); step(-1); }}
                className="absolute left-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink-700 shadow-soft hover:bg-white"
                aria-label="Previous file"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); step(1); }}
                className="absolute right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink-700 shadow-soft hover:bg-white"
                aria-label="Next file"
              >
                <ChevronRight size={18} />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ chip viewers ------------------------------ */
/**
 * Display server-side attachments ({name, url?} or plain file-name strings).
 * Images open in the lightbox; pdf/doc open in a new tab.
 */
export function AttachmentChips({ items = [], onPreview }) {
  const normalized = items
    .map((i) => (typeof i === "string" ? { name: i, url: filePreviewUrl(i) } : { ...i, url: i.url || filePreviewUrl(i.name) }))
    .filter((i) => i.name);
  const [lightbox, setLightbox] = React.useState(-1);
  if (!normalized.length) return null;
  return (
    <>
      <div className="mt-2 flex flex-wrap gap-2">
        {normalized.map((item, i) => {
          const Icon = fileIcon(item.name);
          const isImg = isImageName(item.name);
          return (
            <button
              key={`${item.name}-${i}`}
              type="button"
              onClick={() => (onPreview ? onPreview(i) : isImg ? setLightbox(i) : window.open(item.url, "_blank", "noopener"))}
              className="group flex max-w-[220px] items-center gap-2 rounded-xl border border-ink-100 bg-card px-2.5 py-1.5 text-xs shadow-soft transition-colors hover:border-royal-200 hover:bg-royal-50"
            >
              {isImg && item.url ? (
                <img src={item.url} alt="" className="h-8 w-8 rounded-lg object-cover" />
              ) : (
                <Icon size={15} className="shrink-0 text-royal-500" />
              )}
              <span className="truncate font-medium text-ink-700">{displayName(item.name)}</span>
              <Eye size={12} className="shrink-0 text-ink-300 group-hover:text-royal-500" />
            </button>
          );
        })}
      </div>
      {lightbox >= 0 && (
        <FileLightbox items={normalized} index={lightbox} onIndex={setLightbox} onClose={() => setLightbox(-1)} />
      )}
    </>
  );
}

/* ------------------------------- pickers -------------------------------- */
/**
 * AttachmentPicker: upload control for up to MAX_FILES files (pdf/image/doc,
 * MAX_FILE_MB each) with thumbnails, remove buttons and click-to-preview.
 * `files` items: { file, name, size, previewUrl }.
 */
export function AttachmentPicker({ files = [], onChange, labels = {}, compact = false }) {
  const inputRef = React.useRef(null);
  const [error, setError] = React.useState("");
  const [lightbox, setLightbox] = React.useState(-1);

  const pick = (list) => {
    const { files: merged, error: err } = mergeFiles(files, Array.from(list || []), labels);
    setError(err);
    onChange(merged);
    if (inputRef.current) inputRef.current.value = "";
  };

  const remove = (idx) => {
    const target = files[idx];
    if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
    onChange(files.filter((_, i) => i !== idx));
    setError("");
  };

  const items = files.map((f) => ({ name: f.name, url: f.previewUrl || filePreviewUrl(f.name) }));

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPT}
        className="hidden"
        onChange={(e) => pick(e.target.files)}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={files.length >= MAX_FILES}
        className={clsx(
          "flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-3 text-sm font-semibold transition-colors",
          files.length >= MAX_FILES
            ? "cursor-not-allowed border-ink-100 text-ink-300"
            : "border-royal-200 bg-royal-50/50 text-royal-700 hover:border-royal-400 hover:bg-royal-50"
        )}
      >
        <UploadCloud size={17} />
        {labels.attach || "Attach files"}
        <span className="text-xs font-medium text-ink-400">
          {labels.hint || `(max ${MAX_FILES} · ${MAX_FILE_MB} MB each · PDF, image, DOC)`}
        </span>
      </button>

      {error && <p className="mt-2 text-xs font-semibold text-rose-600">{error}</p>}

      {files.length > 0 && (
        <div className="mt-2.5 space-y-2">
          {files.map((f, i) => {
            const Icon = fileIcon(f.name);
            return (
              <div key={`${f.name}-${i}`} className="flex items-center gap-3 rounded-xl border border-ink-100 bg-card px-3 py-2 shadow-soft">
                {f.previewUrl ? (
                  <img src={f.previewUrl} alt="" className="h-10 w-10 rounded-lg object-cover" />
                ) : (
                  <Icon size={19} className="text-royal-500" />
                )}
                <button
                  type="button"
                  onClick={() => setLightbox(i)}
                  className="min-w-0 flex-1 truncate text-left text-xs font-semibold text-ink-700 hover:text-royal-600"
                  title="Preview"
                >
                  {f.name}
                  <span className="ml-2 text-[10px] font-medium text-ink-400">{fmtSize(f.size)}</span>
                </button>
                <Eye size={13} className="shrink-0 text-ink-300" />
                <button
                  type="button"
                  onClick={() => remove(i)}
                  className="shrink-0 rounded-lg p-1 text-ink-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                  aria-label={`Remove ${f.name}`}
                >
                  <X size={14} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {lightbox >= 0 && (
        <FileLightbox items={items} index={lightbox} onIndex={setLightbox} onClose={() => setLightbox(-1)} />
      )}
    </div>
  );
}

/** icon for headings */
export const PaperclipIcon = Paperclip;
