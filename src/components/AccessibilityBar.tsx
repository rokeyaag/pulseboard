"use client";

import { useState } from "react";
import { Contrast, Globe, Type, UserCheck } from "lucide-react";
import { TRANSLATIONS, type AppLang } from "@/lib/i18n";

interface AccessibilityBarProps {
  guestName: string;
  onChangeGuestName: (name: string) => void;
  largeText: boolean;
  onToggleLargeText: () => void;
  highContrast: boolean;
  onToggleHighContrast: () => void;
  lang: AppLang;
  onToggleLang: () => void;
  isLiveDb: boolean;
}

export function AccessibilityBar({
  guestName,
  onChangeGuestName,
  largeText,
  onToggleLargeText,
  highContrast,
  onToggleHighContrast,
  lang,
  onToggleLang,
  isLiveDb,
}: AccessibilityBarProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(guestName);
  const t = TRANSLATIONS[lang];

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = draft.trim();
    if (cleaned) {
      onChangeGuestName(cleaned);
    }
    setEditing(false);
  }

  return (
    <div className="bg-slate-100 border-b border-slate-200 px-4 py-2 text-xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`inline-block w-2 h-2 rounded-full shrink-0 ${
              isLiveDb ? "bg-emerald-500" : "bg-teal-600"
            }`}
            aria-hidden="true"
          />
          {editing ? (
            <form onSubmit={handleSave} className="flex items-center gap-1.5">
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                aria-label="Guest display name"
                className="w-24 rounded-md border border-slate-300 bg-white px-2 py-0.5 text-xs text-slate-900"
                autoFocus
              />
              <button
                type="submit"
                className="rounded-md bg-teal-700 px-2 py-0.5 font-semibold text-white"
              >
                {t.save}
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setDraft(guestName);
                setEditing(true);
              }}
              className="flex items-center gap-1 text-slate-700 font-medium truncate hover:text-teal-800"
              title="Tap to change your guest name"
            >
              <UserCheck className="w-3.5 h-3.5 shrink-0 text-teal-700" />
              <span className="truncate">{guestName}</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleLang}
            aria-label="Switch language between English and Bengali"
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold border bg-white text-slate-700 border-slate-300 hover:bg-slate-50 transition"
          >
            <Globe className="w-3.5 h-3.5 text-teal-700" />
            <span>{lang === "en" ? "বাং" : "EN"}</span>
          </button>

          <button
            type="button"
            onClick={onToggleLargeText}
            aria-pressed={largeText}
            aria-label="Toggle large text mode"
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold border transition ${
              largeText
                ? "bg-teal-700 text-white border-teal-700"
                : "bg-white text-slate-700 border-slate-300"
            }`}
          >
            <Type className="w-3.5 h-3.5" />
            <span>Aa+</span>
          </button>

          <button
            type="button"
            onClick={onToggleHighContrast}
            aria-pressed={highContrast}
            aria-label="Toggle high contrast mode"
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold border transition ${
              highContrast
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-white text-slate-700 border-slate-300"
            }`}
          >
            <Contrast className="w-3.5 h-3.5" />
            <span>HC</span>
          </button>
        </div>
      </div>
    </div>
  );
}
