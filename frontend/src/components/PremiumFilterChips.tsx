"use client";

import { useState } from "react";
import { X, ChevronDown, SlidersHorizontal } from "lucide-react";

interface FilterOption {
  id: string;
  label: string;
  count?: number;
}

interface FilterGroup {
  id: string;
  label: string;
  options: FilterOption[];
  type?: "single" | "multiple";
}

interface PremiumFilterChipsProps {
  filters: FilterGroup[];
  onFilterChange: (groupId: string, selectedOptions: string[]) => void;
  className?: string;
}

export default function PremiumFilterChips({ filters, onFilterChange, className = "" }: PremiumFilterChipsProps) {
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string[]>>({});
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());

  const toggleFilter = (groupId: string, optionId: string) => {
    const group = filters.find(g => g.id === groupId);
    if (!group) return;

    const currentSelected = selectedFilters[groupId] || [];
    let newSelected: string[];

    if (group.type === "single") {
      newSelected = currentSelected.includes(optionId) ? [] : [optionId];
    } else {
      newSelected = currentSelected.includes(optionId)
        ? currentSelected.filter(id => id !== optionId)
        : [...currentSelected, optionId];
    }

    setSelectedFilters(prev => ({ ...prev, [groupId]: newSelected }));
    onFilterChange(groupId, newSelected);
  };

  const clearGroup = (groupId: string) => {
    setSelectedFilters(prev => ({ ...prev, [groupId]: [] }));
    onFilterChange(groupId, []);
  };

  const clearAll = () => {
    setSelectedFilters({});
    filters.forEach(group => onFilterChange(group.id, []));
  };

  const toggleGroup = (groupId: string) => {
    setExpandedGroups(prev => {
      const newSet = new Set(prev);
      if (newSet.has(groupId)) {
        newSet.delete(groupId);
      } else {
        newSet.add(groupId);
      }
      return newSet;
    });
  };

  const hasActiveFilters = Object.values(selectedFilters).some(arr => arr.length > 0);

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Filter Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-5 w-5 text-[#FF5A1F]" />
          <h3 className="text-lg font-bold text-white">Filters</h3>
        </div>
        {hasActiveFilters && (
          <button
            onClick={clearAll}
            className="text-sm text-zinc-400 hover:text-white transition-colors"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Filter Groups */}
      {filters.map((group) => (
        <div key={group.id} className="premium-card">
          <button
            onClick={() => toggleGroup(group.id)}
            className="w-full flex items-center justify-between p-4"
          >
            <div className="flex items-center gap-3">
              <span className="font-semibold text-white">{group.label}</span>
              {selectedFilters[group.id]?.length > 0 && (
                <span className="bg-[#FF5A1F] text-white text-xs px-2 py-0.5 rounded-full">
                  {selectedFilters[group.id].length}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {selectedFilters[group.id]?.length > 0 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    clearGroup(group.id);
                  }}
                  className="text-zinc-500 hover:text-white transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <ChevronDown
                className={`h-4 w-4 text-zinc-500 transition-transform ${
                  expandedGroups.has(group.id) ? "rotate-180" : ""
                }`}
              />
            </div>
          </button>

          {expandedGroups.has(group.id) && (
            <div className="px-4 pb-4 pt-0">
              <div className="flex flex-wrap gap-2">
                {group.options.map((option) => {
                  const isSelected = selectedFilters[group.id]?.includes(option.id);
                  return (
                    <button
                      key={option.id}
                      onClick={() => toggleFilter(group.id, option.id)}
                      className={`group relative px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                        isSelected
                          ? "bg-gradient-to-r from-[#FF5A1F] to-[#FF3D00] text-white shadow-glow"
                          : "glass-dark text-zinc-400 hover:text-white hover:border-[#FF5A1F]/30"
                      }`}
                    >
                      <span className="relative z-10">{option.label}</span>
                      {option.count !== undefined && (
                        <span className={`ml-2 text-xs ${
                          isSelected ? "text-white/70" : "text-zinc-500"
                        }`}>
                          ({option.count})
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ))}

      {/* Active Filters Summary */}
      {hasActiveFilters && (
        <div className="premium-card">
          <h4 className="text-sm font-semibold text-zinc-400 mb-3">Active Filters</h4>
          <div className="flex flex-wrap gap-2">
            {Object.entries(selectedFilters).map(([groupId, optionIds]) => {
              const group = filters.find(g => g.id === groupId);
              if (!group || optionIds.length === 0) return null;

              return optionIds.map(optionId => {
                const option = group.options.find(o => o.id === optionId);
                if (!option) return null;

                return (
                  <div
                    key={`${groupId}-${optionId}`}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-[#FF5A1F]/20 to-[#FF3D00]/20 border border-[#FF5A1F]/30 text-sm"
                  >
                    <span className="text-white">{option.label}</span>
                    <button
                      onClick={() => toggleFilter(groupId, optionId)}
                      className="text-zinc-400 hover:text-white transition-colors"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                );
              });
            })}
          </div>
        </div>
      )}
    </div>
  );
}
