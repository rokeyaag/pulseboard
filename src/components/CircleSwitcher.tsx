"use client";

import { useState } from "react";
import { Hash, Link2, Plus, Users } from "lucide-react";
import { TRANSLATIONS, type AppLang } from "@/lib/i18n";
import { PRESET_CIRCLES } from "@/types/pulseboard";

interface CircleSwitcherProps {
  activeCircle: string;
  availableCircles: string[];
  lang: AppLang;
  onSelectCircle: (circle: string) => void;
  onInviteCircle: (circle: string) => void;
}

export function CircleSwitcher({
  activeCircle,
  availableCircles,
  lang,
  onSelectCircle,
  onInviteCircle,
}: CircleSwitcherProps) {
  const [joiningCustom, setJoiningCustom] = useState(false);
  const [customCode, setCustomCode] = useState("");
  const t = TRANSLATIONS[lang];

  const mergedCircles = Array.from(
    new Set(["All Circles", ...PRESET_CIRCLES, ...availableCircles])
  );

  function handleJoinCustom(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = customCode.trim().slice(0, 24);
    if (!cleaned) return;
    onSelectCircle(cleaned);
    setCustomCode("");
    setJoiningCustom(false);
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap no-scrollbar py-0.5 min-w-0">
          <Users className="w-3.5 h-3.5 text-teal-700 shrink-0" />
          {mergedCircles.map((circle) => {
            const isActive = activeCircle === circle;
            return (
              <button
                key={circle}
                type="button"
                onClick={() => onSelectCircle(circle)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition shrink-0 ${
                  isActive
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {circle === "All Circles" ? t.allCircles : `#${circle}`}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onInviteCircle(activeCircle)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            title="Copy invite link for this circle"
          >
            <Link2 className="w-3.5 h-3.5 text-teal-700" />
            <span>{t.inviteBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => setJoiningCustom((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-50"
            title="Join or create a custom circle"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.roomBtn}</span>
          </button>
        </div>
      </div>

      {joiningCustom && (
        <form onSubmit={handleJoinCustom} className="flex gap-1.5">
          <div className="relative flex-1">
            <Hash className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={customCode}
              onChange={(e) => setCustomCode(e.target.value)}
              placeholder={t.customCirclePlaceholder}
              aria-label="Custom circle name"
              className="w-full rounded-lg border border-slate-300 bg-white pl-7 pr-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
              autoFocus
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white"
          >
            {t.joinBtn}
          </button>
        </form>
      )}
    </div>
  );
}
