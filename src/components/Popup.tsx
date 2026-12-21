"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "@phosphor-icons/react";

let naechstePopupId = 0;
const popupStapel: { id: number; zIndex: number }[] = [];
let urspruenglichesOverflow: string | null = null;

/**
 * Geteiltes Popup für den Mitgliederbereich: abgedunkelter Hintergrund,
 * zentrierte Karte (mobil als Bottom-Sheet), Schließen per X, Escape oder
 * Klick auf den Hintergrund. Der Chat hat sein eigenes Vollbild-Overlay,
 * Casino/Duell/GurkenMail sind eigene Seiten – alles andere öffnet hier.
 *
 * Wird per Portal in den Body gehangen, damit auch ein Popup über einem
 * offenen Popup (z. B. Captcha über Punkte) korrekt überlagert. Escape
 * schließt immer nur das oberste Popup.
 */
export function Popup({
  titel,
  icon,
  onClose,
  zIndex = 50,
  children,
}: {
  titel: string;
  icon?: ReactNode;
  onClose: () => void;
  zIndex?: number;
  children: ReactNode;
}) {
  const [id] = useState(() => ++naechstePopupId);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const eintrag = { id, zIndex };
    popupStapel.push(eintrag);
    popupStapel.sort((a, b) => a.zIndex - b.zIndex);
    if (popupStapel.length === 1) {
      urspruenglichesOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }

    function esc(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      const oberstes = popupStapel[popupStapel.length - 1];
      if (!oberstes || oberstes.id !== id) return;
      onCloseRef.current();
    }
    document.addEventListener("keydown", esc);

    return () => {
      document.removeEventListener("keydown", esc);
      const index = popupStapel.indexOf(eintrag);
      if (index >= 0) popupStapel.splice(index, 1);
      if (popupStapel.length === 0 && urspruenglichesOverflow !== null) {
        document.body.style.overflow = urspruenglichesOverflow;
        urspruenglichesOverflow = null;
      }
    };
  }, [id, zIndex]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 flex items-end justify-center p-4 sm:items-center sm:p-6"
      style={{ zIndex }}
      role="dialog"
      aria-modal="true"
      aria-label={titel}
    >
      <button
        type="button"
        aria-label="Popup schließen"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/70 backdrop-blur-[2px]"
      />
      <div className="popup-eintritt relative flex max-h-[85dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#101b14]">
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-4">
          <div className="flex min-w-0 items-center gap-2.5">
            {icon}
            <h2 className="font-display truncate text-lg font-semibold text-[#faf8f1]">
              {titel}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Schließen"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-white/10 text-[#a3ad9a] transition-colors hover:border-white/25 hover:text-[#ede8d6]"
          >
            <X size={18} weight="bold" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-5 md:px-6 md:py-6">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
