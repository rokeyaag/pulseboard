"use client";

import type { FilterType } from "@/types/pulseboard";

interface FilterChipsProps {
  activeFilter: FilterType;
  onSelectFilter: (filter: FilterType) => void;
}

const FILTERS: FilterType[] = ["All", "Need Help", "Offering", "Update"];

export function FilterChips({ activeFilter, onSelectFilter }: FilterChipsProps) {
  return (
    <div
      role="tablist"
      aria-label="Filter community posts"
      className="flex items-center gap-2 overflow-x-auto whitespace-nowrap py-1 no-scrollbar"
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
            {filter}
          </button>
        );
      })}
    </div>
  );
}
