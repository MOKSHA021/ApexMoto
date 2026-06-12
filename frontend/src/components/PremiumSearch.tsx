"use client";

import { useState, useEffect, useRef } from "react";
import { Search, Clock, X, TrendingUp } from "lucide-react";
import Link from "next/link";
import { apiClient } from "@/lib/api";

interface Motorcycle {
  id: string;
  make: string;
  model: string;
  heroImageUrl: string;
  latestExShowroomPrice: number | null;
}

interface PremiumSearchProps {
  onResultClick?: () => void;
  placeholder?: string;
}

export default function PremiumSearch({ onResultClick, placeholder = "Search motorcycles..." }: PremiumSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Motorcycle[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load recent searches from localStorage
    const saved = localStorage.getItem("recentSearches");
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const searchMotorcycles = async () => {
      if (query.length < 2) {
        setResults([]);
        return;
      }

      setLoading(true);
      try {
        const res = await apiClient.get(`/api/v1/motorcycles?search=${encodeURIComponent(query)}`);
        setResults(res.data.slice(0, 8));
      } catch (error) {
        console.error("Search failed:", error);
      } finally {
        setLoading(false);
      }
    };

    const debounceTimer = setTimeout(searchMotorcycles, 300);
    return () => clearTimeout(debounceTimer);
  }, [query]);

  const handleResultClick = () => {
    // Add to recent searches
    const searchTerms = [...recentSearches.filter(s => s !== query), query].slice(0, 5);
    setRecentSearches(searchTerms);
    localStorage.setItem("recentSearches", JSON.stringify(searchTerms));
    
    setQuery("");
    setShowResults(false);
    if (onResultClick) onResultClick();
  };

  const handleRecentSearchClick = (searchTerm: string) => {
    setQuery(searchTerm);
    setShowResults(true);
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem("recentSearches");
  };

  const formatPrice = (price: number) => {
    return `₹${(price / 100000).toFixed(2)}L`;
  };

  return (
    <div ref={searchRef} className="relative w-full">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowResults(true);
          }}
          onFocus={() => setShowResults(true)}
          placeholder={placeholder}
          className="input-premium w-full pl-12"
        />
        {query && (
          <button
            onClick={() => {
              setQuery("");
              setShowResults(false);
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Search Results Dropdown */}
      {showResults && (
        <div className="absolute top-full left-0 right-0 mt-2 glass-dark rounded-xl border border-white/5 shadow-premium z-50 max-h-96 overflow-y-auto">
          {loading ? (
            <div className="p-4 text-center text-zinc-500">
              <div className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-[#FF5A1F] border-t-transparent" />
            </div>
          ) : query.length < 2 ? (
            /* Recent Searches */
            recentSearches.length > 0 && (
              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-zinc-400">
                    <Clock className="h-4 w-4" />
                    Recent Searches
                  </div>
                  <button
                    onClick={clearRecentSearches}
                    className="text-xs text-zinc-500 hover:text-white transition-colors"
                  >
                    Clear
                  </button>
                </div>
                <div className="space-y-2">
                  {recentSearches.map((searchTerm, index) => (
                    <button
                      key={index}
                      onClick={() => handleRecentSearchClick(searchTerm)}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/5 transition-colors text-sm text-zinc-400 hover:text-white"
                    >
                      {searchTerm}
                    </button>
                  ))}
                </div>
              </div>
            )
          ) : results.length > 0 ? (
            /* Search Results */
            <div className="p-2">
              {results.map((motorcycle) => (
                <Link
                  key={motorcycle.id}
                  href={`/motorcycles/${motorcycle.id}`}
                  onClick={() => handleResultClick()}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors group"
                >
                  <div className="h-12 w-12 rounded-lg bg-[#0A0A0A] overflow-hidden flex-shrink-0">
                    {motorcycle.heroImageUrl ? (
                      <img
                        src={motorcycle.heroImageUrl}
                        alt={`${motorcycle.make} ${motorcycle.model}`}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-700 font-bold text-lg">
                        {motorcycle.make[0]}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-white group-hover:text-[#FF5A1F] transition-colors truncate">
                      {motorcycle.make} {motorcycle.model}
                    </p>
                    <p className="text-xs text-zinc-500 truncate">View details</p>
                  </div>
                  {motorcycle.latestExShowroomPrice && (
                    <p className="text-sm font-bold text-[#FF5A1F] flex-shrink-0">
                      {formatPrice(motorcycle.latestExShowroomPrice)}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-zinc-500">
              <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No motorcycles found</p>
            </div>
          )}

          {/* Popular Searches */}
          {query.length < 2 && !loading && (
            <div className="border-t border-white/5 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-zinc-400 mb-3">
                <TrendingUp className="h-4 w-4" />
                Popular Searches
              </div>
              <div className="flex flex-wrap gap-2">
                {["KTM Duke 390", "Royal Enfield Himalayan", "Triumph Speed 400", "BMW G 310 GS"].map((term) => (
                  <button
                    key={term}
                    onClick={() => handleRecentSearchClick(term)}
                    className="px-3 py-1.5 rounded-full glass-dark text-xs text-zinc-400 hover:text-white hover:border-[#FF5A1F]/30 transition-all"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
