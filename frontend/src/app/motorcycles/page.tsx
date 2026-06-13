"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal } from "lucide-react";
import { apiClient } from "@/lib/api";
import Link from "next/link";
import PremiumBikeCard from "@/components/PremiumBikeCard";
import { useSearchParams } from "next/navigation";

interface Motorcycle {
  id: string;
  make: string;
  model: string;
  style: string;
  section: string;
  heroImageUrl: string;
  tagLine: string;
  isActive: boolean;
  latestExShowroomPrice: number | null;
  latestOnRoadPrice: number | null;
  priceCity: string | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  specs?: Record<string, any>;
}

/** Parse the leading numeric portion from a spec value like "20.2 PS" → 20.2 */
function parseSpecNumber(value: unknown): number {
  if (value == null) return 0;
  if (typeof value === 'number') return value;
  const match = String(value).match(/([\d.]+)/);
  return match ? parseFloat(match[1]) : 0;
}

/** Extract flat spec values from the nested categorized spec data returned by the API */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extractSpecValue(specs: Record<string, any> | undefined, category: string, key: string): number {
  if (!specs) return 0;
  // First try flat keys (if backend has been updated)
  const flatKey = key;
  if (typeof specs[flatKey] === 'number') return specs[flatKey];
  // Then try nested category keys (current API format)
  const cat = specs[category];
  if (cat && typeof cat === 'object') {
    return parseSpecNumber(cat[key]);
  }
  return 0;
}

const CATEGORIES = [
  { id: "ALL", name: "All Bikes", color: "from-gray-500 to-gray-600" },
  { id: "RETRO", name: "Retro Classics", color: "from-amber-500 to-orange-600" },
  { id: "MODERN", name: "Modern", color: "from-blue-500 to-blue-600" },
  { id: "SPORT", name: "Sport Bikes", color: "from-red-500 to-red-600" },
  { id: "ADVENTURE", name: "Adventure", color: "from-green-500 to-emerald-600" },
  { id: "CRUISER", name: "Cruisers", color: "from-purple-500 to-purple-600" },
  { id: "CLASSIC", name: "Classics", color: "from-yellow-500 to-amber-600" },
  { id: "SCRAMBLER", name: "Scramblers", color: "from-teal-500 to-teal-600" },
  { id: "ELECTRIC", name: "Electric", color: "from-cyan-500 to-cyan-600" },
];

function MotorcyclesContent() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category");
  
  const [motorcycles, setMotorcycles] = useState<Motorcycle[]>([]);
  const [garageIds, setGarageIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(categoryParam || "ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 5000000]);
  const [selectedMakes, setSelectedMakes] = useState<Set<string>>(new Set());

  const fetchMotorcycles = useCallback(async () => {
    try {
      const url = selectedCategory === "ALL" 
        ? "/api/v1/motorcycles"
        : `/api/v1/motorcycles?section=${selectedCategory}`;
      const res = await apiClient.get(url);
      setMotorcycles(res.data);
    } catch (error) {
      console.error("Failed to fetch motorcycles:", error);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory]);

  const fetchGarage = useCallback(async () => {
    try {
      const res = await apiClient.get("/api/v1/garage");
      const ids = new Set(res.data.map((item: { motorcycle: { id: string } }) => item.motorcycle.id)) as Set<string>;
      setGarageIds(ids);
    } catch (error) {
      console.error("Failed to fetch garage:", error);
    }
  }, []);

  useEffect(() => {
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
  }, [categoryParam]);

  useEffect(() => {
    fetchMotorcycles();
    if (session) {
      fetchGarage();
    }
  }, [session, selectedCategory, fetchMotorcycles, fetchGarage]);

  const toggleGarage = async (motorcycleId: string) => {
    if (!session) return;

    try {
      if (garageIds.has(motorcycleId)) {
        await apiClient.delete(`/api/v1/garage/${motorcycleId}`);
        setGarageIds((prev) => {
          const next = new Set(prev);
          next.delete(motorcycleId);
          return next;
        });
      } else {
        await apiClient.post(`/api/v1/garage/${motorcycleId}`);
        setGarageIds((prev) => new Set(prev).add(motorcycleId));
      }
    } catch (error) {
      console.error("Failed to toggle garage:", error);
    }
  };

  const filteredMotorcycles = motorcycles.filter((bike) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      bike.make.toLowerCase().includes(query) ||
      bike.model.toLowerCase().includes(query) ||
      bike.style.toLowerCase().includes(query)
    );
  }).filter((bike) => {
    if (priceRange[0] === 0 && priceRange[1] === 5000000) return true;
    const price = bike.latestExShowroomPrice || 0;
    return price >= priceRange[0] && price <= priceRange[1];
  }).filter((bike) => {
    if (selectedMakes.size === 0) return true;
    return selectedMakes.has(bike.make);
  });

  const getCategoryInfo = (catId: string) => {
    return CATEGORIES.find((c) => c.id === catId) || CATEGORIES[0];
  };

  const currentCategory = getCategoryInfo(selectedCategory);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-[#FF5A1F] border-t-transparent" />
          <p className="mt-4 text-zinc-400">Loading motorcycles...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-50">
      {/* Premium Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass-dark border-b border-white/5">
        <div className="mx-auto max-w-7xl px-6 py-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm">
              <Link href="/" className="text-zinc-500 hover:text-white transition-colors">
                Home
              </Link>
              <span className="text-zinc-600">/</span>
              <span className="text-white font-semibold">Motorcycles</span>
              {selectedCategory !== "ALL" && (
                <>
                  <span className="text-zinc-600">/</span>
                  <span className="text-[#FF5A1F] font-semibold">{currentCategory.name}</span>
                </>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3">
              {session && (
                <Link
                  href="/garage"
                  className="glass-dark px-4 py-2 rounded-lg text-sm font-semibold text-zinc-300 hover:text-white hover:border-[#FF5A1F]/30 transition-all"
                >
                  My Garage ({garageIds.size})
                </Link>
              )}
            </div>
          </div>

          {/* Search & Filters */}
          <div className="mt-4 flex flex-col md:flex-row gap-4">
            {/* Search Bar */}
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search motorcycles..."
                className="input-premium w-full pl-12"
              />
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="glass-dark px-4 py-3 rounded-lg text-sm font-semibold text-zinc-300 hover:text-white hover:border-[#FF5A1F]/30 transition-all flex items-center gap-2"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
            </button>
          </div>

          {/* Filter Panel */}
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 premium-card"
            >
              <div className="space-y-6">
                {/* Price Range */}
                <div>
                  <h4 className="text-sm font-semibold text-white mb-3">Price Range (₹)</h4>
                  <div className="flex items-center gap-4">
                    <input
                      type="number"
                      value={priceRange[0]}
                      onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                      className="input-premium w-full"
                      placeholder="Min"
                    />
                    <span className="text-zinc-500">to</span>
                    <input
                      type="number"
                      value={priceRange[1]}
                      onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                      className="input-premium w-full"
                      placeholder="Max"
                    />
                  </div>
                </div>

                {/* Make Filter */}
                <div>
                  <h4 className="text-sm font-semibold text-white mb-3">Make</h4>
                  <div className="flex flex-wrap gap-2">
                    {Array.from(new Set(motorcycles.map(m => m.make))).map((make) => (
                      <button
                        key={make}
                        onClick={() => {
                          setSelectedMakes(prev => {
                            const next = new Set(prev);
                            if (next.has(make)) {
                              next.delete(make);
                            } else {
                              next.add(make);
                            }
                            return next;
                          });
                        }}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                          selectedMakes.has(make)
                            ? "bg-gradient-to-r from-[#FF5A1F] to-[#FF3D00] text-white"
                            : "glass-dark text-zinc-400 hover:text-white"
                        }`}
                      >
                        {make}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Clear Filters */}
                <div className="flex items-center justify-between pt-4 border-t border-white/5">
                  <button
                    onClick={() => {
                      setPriceRange([0, 5000000]);
                      setSelectedMakes(new Set());
                    }}
                    className="text-sm text-zinc-400 hover:text-white transition-colors"
                  >
                    Clear Filters
                  </button>
                  <button
                    onClick={() => setShowFilters(false)}
                    className="btn-premium px-4 py-2"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Category Filter */}
          <div className="mt-4 flex flex-wrap gap-2">
            {CATEGORIES.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`group relative px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ${
                  selectedCategory === category.id
                    ? "bg-gradient-to-r from-[#FF5A1F] to-[#FF3D00] text-white shadow-glow"
                    : "glass-dark text-zinc-400 hover:text-white hover:border-[#FF5A1F]/30"
                }`}
              >
                <span className="relative z-10">{category.name}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-6 pt-48 pb-12">
        {/* Category Hero */}
        {selectedCategory !== "ALL" && (
          <div className="mb-12 animate-slide-up">
            <div className="relative rounded-2xl overflow-hidden glass-dark border border-white/5">
              <div className={`absolute inset-0 bg-gradient-to-r ${currentCategory.color} opacity-10`} />
              <div className="relative p-8 md:p-12">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`h-3 w-3 rounded-full bg-gradient-to-r ${currentCategory.color}`} />
                  <span className="text-sm font-semibold text-zinc-500 uppercase tracking-wider">
                    {currentCategory.name}
                  </span>
                </div>
                <h2 className="text-4xl font-bold text-white mb-2">
                  {currentCategory.name} Collection
                </h2>
                <p className="text-zinc-400 max-w-2xl">
                  Explore our curated collection of premium {currentCategory.name.toLowerCase()} motorcycles with detailed specifications and comparisons.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Results Count */}
        <div className="flex items-center justify-between mb-8">
          <p className="text-zinc-400">
            Showing <span className="text-white font-semibold">{filteredMotorcycles.length}</span> motorcycles
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredMotorcycles.map((motorcycle, index) => (
            <motion.div
              key={motorcycle.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <PremiumBikeCard
                id={motorcycle.id}
                make={motorcycle.make}
                model={motorcycle.model}
                style={motorcycle.style}
                heroImageUrl={motorcycle.heroImageUrl}
                tagLine={motorcycle.tagLine || ""}
                basePrice={motorcycle.latestExShowroomPrice || 0}
                maxPowerPs={extractSpecValue(motorcycle.specs, 'engine', 'max_power') || extractSpecValue(motorcycle.specs, '', 'max_power_ps')}
                maxTorqueNm={extractSpecValue(motorcycle.specs, 'engine', 'max_torque') || extractSpecValue(motorcycle.specs, '', 'max_torque_nm')}
                mileageKmpl={extractSpecValue(motorcycle.specs, 'fuel_system', 'mileage') || extractSpecValue(motorcycle.specs, '', 'mileage_kmpl')}
                kerbWeightKg={extractSpecValue(motorcycle.specs, 'dimensions', 'kerb_weight') || extractSpecValue(motorcycle.specs, '', 'kerb_weight_kg')}
                category={motorcycle.section}
                isFeatured={index === 0}
                isEditorChoice={index === 1}
                isLiked={garageIds.has(motorcycle.id)}
                onLikeToggle={toggleGarage}
              />
            </motion.div>
          ))}
        </div>

        {filteredMotorcycles.length === 0 && (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🏍️</div>
            <p className="text-zinc-400 text-lg">No motorcycles found matching your criteria.</p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("ALL");
              }}
              className="mt-4 btn-premium inline-flex items-center gap-2"
            >
              Clear Filters
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default function MotorcyclesPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-[#FF5A1F] border-t-transparent" />
          <p className="mt-4 text-zinc-400">Loading...</p>
        </div>
      </div>
    }>
      <MotorcyclesContent />
    </Suspense>
  );
}
