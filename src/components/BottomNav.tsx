"use client";

import { ClipboardList, Home, PlusCircle } from "lucide-react";
import { TRANSLATIONS, type AppLang } from "@/lib/i18n";
import type { TabType } from "@/types/pulseboard";

interface BottomNavProps {
  activeTab: TabType;
  lang: AppLang;
  onSelectTab: (tab: TabType) => void;
}

export function BottomNav({ activeTab, lang, onSelectTab }: BottomNavProps) {
  const t = TRANSLATIONS[lang];

  const navItems: { id: TabType; label: string; Icon: typeof Home }[] = [
    { id: "feed", label: t.feedTab, Icon: Home },
    { id: "post", label: t.quickPostTab, Icon: PlusCircle },
    { id: "activity", label: t.activityTab, Icon: ClipboardList },
  ];

  return (
    <nav
      aria-label="Primary mobile navigation"
      className="sticky bottom-0 z-20 grid grid-cols-3 border-t border-slate-200 bg-white/95 backdrop-blur"
    >
      {navItems.map(({ id, label, Icon }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onSelectTab(id)}
            aria-current={isActive ? "page" : undefined}
            className={`flex flex-col items-center justify-center gap-1 py-2.5 text-xs transition ${
              isActive
                ? "text-teal-700 font-bold"
                : "text-slate-500 font-medium hover:text-slate-800"
            }`}
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
