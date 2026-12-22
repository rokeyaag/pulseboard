"use client";

import { ClipboardList, Home, PlusCircle } from "lucide-react";
import type { TabType } from "@/types/pulseboard";

interface BottomNavProps {
  activeTab: TabType;
  onSelectTab: (tab: TabType) => void;
}

const NAV_ITEMS: { id: TabType; label: string; Icon: typeof Home }[] = [
  { id: "feed", label: "Feed", Icon: Home },
  { id: "post", label: "Quick Post", Icon: PlusCircle },
  { id: "activity", label: "My Activity", Icon: ClipboardList },
];

export function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  return (
    <nav
      aria-label="Primary mobile navigation"
      className="sticky bottom-0 z-20 grid grid-cols-3 border-t border-slate-200 bg-white/95 backdrop-blur"
    >
      {NAV_ITEMS.map(({ id, label, Icon }) => {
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
