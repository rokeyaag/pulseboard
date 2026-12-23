"use client";

import { Search, X } from "lucide-react";
import { TRANSLATIONS, type AppLang } from "@/lib/i18n";
import type { FilterType } from "@/types/pulseboard";

interface FilterChipsProps {
  activeFilter: FilterType;
  onSelectFilter: (filter: FilterType) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  openOnly: boolean;
  onToggleOpenOnly: () => void;
  lang: AppLang;
}

const FILTERS: FilterType[] = ["All", "Need Help", "Offering", "Update"];

export function FilterChips({
  activeFilter,
  onSelectFilter,
  searchQuery,
  onSearchChange,
  openOnly,
  onToggleOpenOnly,
  lang,
}: FilterChipsProps) {
  const t = TRANSLATIONS[lang];

  const filterLabels: Record<FilterType, string> = {
    All: t.all,
    "Need Help": t.needHelp,
    Offering: t.offering,
    Update: t.update,
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label="Search community posts"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-8 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-teal-600 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleOpenOnly}
          aria-pressed={openOnly}
          className={`rounded-xl px-3 py-1.5 text-xs font-semibold border transition shrink-0 ${
            openOnly
              ? "bg-teal-700 text-white border-teal-700"
              : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
          }`}
        >
          {t.openOnly}
        </button>
      </div>

      <div
        role="tablist"
        aria-label="Filter community posts"
        className="flex items-center gap-2 overflow-x-auto whitespace-nowrap py-0.5 no-scrollbar"
      >
        {FILTERS.map((filter) => {
          const isActive = activeFilter === filter;
          return (
            <button
              key={filter}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectFilter(filter)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                isActive
                  ? "bg-teal-700 text-white shadow-sm"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {filterLabels[filter]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
