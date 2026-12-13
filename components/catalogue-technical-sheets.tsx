"use client";
import { useRef, useState } from "react";
import type { CatalogueSeries } from "@/lib/catalogue";

export function CatalogueTechnicalSheets({ sheets }: { sheets: NonNullable<CatalogueSeries["technicalSheets"]> }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(sheets[0]);
  const [nativeSize, setNativeSize] = useState(false);
  function enlarge(sheet: typeof selected) {
    setSelected(sheet);
    setNativeSize(false);
    dialog.current?.showModal();
  }
  return <>
    <div className={`mt-8 grid items-start gap-7 ${sheets.length > 1 ? "lg:grid-cols-2" : "max-w-4xl"}`}>
      {sheets.map((sheet, index) => <figure key={sheet.src} className="min-w-0 border border-line bg-white p-3 md:p-5">
        <button type="button" className="block w-full cursor-zoom-in" onClick={() => enlarge(sheet)} aria-label={`Enlarge specification sheet ${index + 1}`}>
          {/* Native source dimensions are preserved; tables are not rasterised again. */}
          <img src={sheet.src} alt={sheet.alt} width={sheet.width} height={sheet.height} loading="lazy" className="h-auto w-full object-contain" />
        </button>
        <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm leading-6"><span>Model dimensions &amp; drawing{ sheets.length > 1 ? ` / ${index + 1}` : ""}</span><button type="button" className="min-h-11 underline underline-offset-4" onClick={() => enlarge(sheet)}>Enlarge table</button></figcaption>
      </figure>)}
    </div>
    <dialog ref={dialog} aria-label="Enlarged product specifications" className="fixed inset-0 m-auto h-[90vh] max-h-[90vh] w-[94vw] max-w-[1500px] border border-line bg-white p-0 text-ink backdrop:bg-black/70">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-3 md:px-5"><span className="text-sm font-semibold">Model dimensions &amp; technical drawing</span><div className="flex gap-3"><button type="button" className="button button-outline" onClick={() => setNativeSize(value => !value)}>{nativeSize ? "Fit to window" : "Original size"}</button><button type="button" className="button button-dark" onClick={() => dialog.current?.close()}>Close</button></div></div>
      <div tabIndex={0} role="region" aria-label="Scrollable full-size parameter image" className="h-[calc(90vh_-_120px)] overflow-auto p-3 md:p-6">
        <img src={selected.src} alt={selected.alt} width={selected.width} height={selected.height} loading="lazy" className={nativeSize ? "h-auto max-w-none" : "mx-auto h-auto max-w-full"} style={nativeSize ? { width: selected.width, maxWidth: "none" } : undefined} />
      </div>
    </dialog>
  </>;
}
