"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Search, X, Trophy, Zap, Gauge, Fuel, Weight } from "lucide-react";
import Link from "next/link";
import PremiumBikeCard from "@/components/PremiumBikeCard";
import { apiClient } from "@/lib/api";

interface Motorcycle {
  id: string;
  make: string;
  model: string;
  style: string;
  section: string;
  heroImageUrl: string;
  tagLine: string;
  latestExShowroomPrice: number | null;
  specs?: {
    engine_capacity_cc: number;
    max_power_ps: number;
    max_torque_nm: number;
    mileage_kmpl: number;
    kerb_weight_kg: number;
  };
}

export default function ComparePage() {
  const [motorcycles, setMotorcycles] = useState<Motorcycle[]>([]);
  const [selectedBikes, setSelectedBikes] = useState<Motorcycle[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    fetchMotorcycles();
  }, []);

  const fetchMotorcycles = async () => {
    try {
      const res = await apiClient.get("/api/v1/motorcycles");
      setMotorcycles(res.data);
    } catch (error) {
      console.error("Failed to fetch motorcycles:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredMotorcycles = motorcycles.filter((bike) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      bike.make.toLowerCase().includes(query) ||
      bike.model.toLowerCase().includes(query)
    );
  });

  const addBike = (bike: Motorcycle) => {
    if (selectedBikes.length < 2 && !selectedBikes.find(b => b.id === bike.id)) {
      setSelectedBikes([...selectedBikes, bike]);
      setSearchQuery("");
      setShowResults(false);
    }
  };

  const removeBike = (bikeId: string) => {
    setSelectedBikes(selectedBikes.filter(b => b.id !== bikeId));
  };

  const getWinner = (metric: keyof NonNullable<Motorcycle['specs']>) => {
    if (selectedBikes.length !== 2) return null;
    const [bike1, bike2] = selectedBikes;
    if (!bike1.specs || !bike2.specs) return null;
    
    const val1 = bike1.specs[metric];
    const val2 = bike2.specs[metric];
    
    if (val1 === val2) return null;
    return val1 > val2 ? bike1.id : bike2.id;
  };

  const formatPrice = (price: number) => {
    return `₹${(price / 100000).toFixed(2)}L`;
  };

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
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Link href="/" className="text-sm text-zinc-500 hover:text-white transition-colors">
                Home
              </Link>
              <span className="text-zinc-600">/</span>
              <span className="text-white font-semibold">Compare</span>
            </div>
            <div className="text-sm text-zinc-500">
              {selectedBikes.length}/2 bikes selected
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-6 pt-24 pb-12">
        {/* Battle Mode Header */}
        <div className="text-center mb-12 animate-slide-up">
          <div className="inline-flex items-center gap-2 mb-4">
            <span className="text-4xl font-bold gradient-text">VS</span>
            <h1 className="text-4xl font-bold text-white">Battle Mode</h1>
          </div>
          <p className="text-zinc-400 max-w-2xl mx-auto">
            Select up to 2 motorcycles to compare their specifications, performance, and features head-to-head.
          </p>
        </div>

        {/* Bike Selection */}
        <div className="mb-12">
          <div className="premium-card">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Search className="h-5 w-5 text-[#FF5A1F]" />
              Select Motorcycles
            </h2>
            
            {/* Search Bar */}
            <div className="relative mb-6">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowResults(true);
                }}
                onFocus={() => setShowResults(true)}
                placeholder="Search motorcycles to compare..."
                className="input-premium w-full pl-12"
              />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setShowResults(false);
                  }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>

            {/* Search Results */}
            {showResults && filteredMotorcycles.length > 0 && (
              <div className="absolute z-50 w-full max-w-2xl glass-dark rounded-xl border border-white/5 mt-2 max-h-96 overflow-y-auto">
                {filteredMotorcycles.slice(0, 10).map((bike) => (
                  <button
                    key={bike.id}
                    onClick={() => addBike(bike)}
                    disabled={selectedBikes.find(b => b.id === bike.id) !== undefined}
                    className="w-full p-4 flex items-center gap-4 hover:bg-white/5 transition-colors border-b border-white/5 last:border-0 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <div className="h-16 w-16 rounded-lg bg-[#0A0A0A] overflow-hidden">
                      {bike.heroImageUrl ? (
                        <img
                          src={bike.heroImageUrl}
                          alt={`${bike.make} ${bike.model}`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-zinc-700 font-bold">
                          {bike.make[0]}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-sm font-bold text-white">{bike.make} {bike.model}</p>
                      <p className="text-xs text-zinc-500">{bike.style}</p>
                    </div>
                    {bike.latestExShowroomPrice && (
                      <p className="text-sm font-bold text-[#FF5A1F]">{formatPrice(bike.latestExShowroomPrice)}</p>
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Selected Bikes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {selectedBikes.map((bike) => (
                <div key={bike.id} className="relative">
                  <PremiumBikeCard
                    id={bike.id}
                    make={bike.make}
                    model={bike.model}
                    style={bike.style}
                    heroImageUrl={bike.heroImageUrl}
                    tagLine={bike.tagLine}
                    basePrice={bike.latestExShowroomPrice || 0}
                    maxPowerPs={bike.specs?.max_power_ps || 0}
                    maxTorqueNm={bike.specs?.max_torque_nm || 0}
                    mileageKmpl={bike.specs?.mileage_kmpl || 0}
                    kerbWeightKg={bike.specs?.kerb_weight_kg || 0}
                    category={bike.section}
                  />
                  <button
                    onClick={() => removeBike(bike.id)}
                    className="absolute -top-2 -right-2 h-8 w-8 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors shadow-lg"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
              {selectedBikes.length < 2 && (
                <div className="premium-card border-2 border-dashed border-white/10 flex items-center justify-center min-h-[400px]">
                  <div className="text-center">
                    <div className="text-4xl mb-2">+</div>
                    <p className="text-zinc-400">Add another motorcycle</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Comparison Results */}
        {selectedBikes.length === 2 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
          >
            {/* VS Header */}
            <div className="premium-card text-center py-8">
              <div className="flex items-center justify-center gap-8">
                <div className="text-center">
                  <p className="text-2xl font-bold text-white">{selectedBikes[0].make}</p>
                  <p className="text-lg text-[#FF5A1F]">{selectedBikes[0].model}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="h-px w-16 bg-gradient-to-r from-transparent to-[#FF5A1F]" />
                  <span className="text-3xl font-bold gradient-text">VS</span>
                  <div className="h-px w-16 bg-gradient-to-l from-transparent to-[#FF5A1F]" />
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-white">{selectedBikes[1].make}</p>
                  <p className="text-lg text-[#FF5A1F]">{selectedBikes[1].model}</p>
                </div>
              </div>
            </div>

            {/* Price Comparison */}
            <div className="premium-card">
              <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                <Trophy className="h-5 w-5 text-[#FF5A1F]" />
                Price Comparison
              </h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 rounded-lg bg-[#0A0A0A] border border-[#1E1E1E]">
                  <p className="text-xs text-zinc-500 mb-1">{selectedBikes[0].make}</p>
                  <p className="text-2xl font-bold text-white">
                    {selectedBikes[0].latestExShowroomPrice ? formatPrice(selectedBikes[0].latestExShowroomPrice) : "N/A"}
                  </p>
                </div>
                <div className="flex items-center justify-center">
                  <span className="text-2xl font-bold gradient-text">VS</span>
                </div>
                <div className="text-center p-4 rounded-lg bg-[#0A0A0A] border border-[#1E1E1E]">
                  <p className="text-xs text-zinc-500 mb-1">{selectedBikes[1].make}</p>
                  <p className="text-2xl font-bold text-white">
                    {selectedBikes[1].latestExShowroomPrice ? formatPrice(selectedBikes[1].latestExShowroomPrice) : "N/A"}
                  </p>
                </div>
              </div>
            </div>

            {/* Performance Metrics */}
            <div className="premium-card">
              <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                <Gauge className="h-5 w-5 text-[#FF5A1F]" />
                Performance Metrics
              </h3>
              <div className="space-y-4">
                {/* Power */}
                {selectedBikes[0].specs?.max_power_ps && selectedBikes[1].specs?.max_power_ps && (
                  <div className="grid grid-cols-3 gap-4 items-center">
                    <div className={`text-center p-4 rounded-lg bg-[#0A0A0A] border ${getWinner('max_power_ps') === selectedBikes[0].id ? 'border-[#FF5A1F]' : 'border-[#1E1E1E]'}`}>
                      <div className="flex items-center justify-center mb-2">
                        <Zap className="h-4 w-4 text-[#FF5A1F]" />
                      </div>
                      <p className="text-3xl font-bold text-white">{selectedBikes[0].specs.max_power_ps}</p>
                      <p className="text-xs text-zinc-500">PS</p>
                      {getWinner('max_power_ps') === selectedBikes[0].id && (
                        <div className="badge-gold mt-2 inline-flex">Winner</div>
                      )}
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-semibold text-zinc-400">Power</p>
                    </div>
                    <div className={`text-center p-4 rounded-lg bg-[#0A0A0A] border ${getWinner('max_power_ps') === selectedBikes[1].id ? 'border-[#FF5A1F]' : 'border-[#1E1E1E]'}`}>
                      <div className="flex items-center justify-center mb-2">
                        <Zap className="h-4 w-4 text-[#FF5A1F]" />
                      </div>
                      <p className="text-3xl font-bold text-white">{selectedBikes[1].specs.max_power_ps}</p>
                      <p className="text-xs text-zinc-500">PS</p>
                      {getWinner('max_power_ps') === selectedBikes[1].id && (
                        <div className="badge-gold mt-2 inline-flex">Winner</div>
                      )}
                    </div>
                  </div>
                )}

                {/* Torque */}
                {selectedBikes[0].specs?.max_torque_nm && selectedBikes[1].specs?.max_torque_nm && (
                  <div className="grid grid-cols-3 gap-4 items-center">
                    <div className={`text-center p-4 rounded-lg bg-[#0A0A0A] border ${getWinner('max_torque_nm') === selectedBikes[0].id ? 'border-[#FF5A1F]' : 'border-[#1E1E1E]'}`}>
                      <div className="flex items-center justify-center mb-2">
                        <Gauge className="h-4 w-4 text-[#FF5A1F]" />
                      </div>
                      <p className="text-3xl font-bold text-white">{selectedBikes[0].specs.max_torque_nm}</p>
                      <p className="text-xs text-zinc-500">Nm</p>
                      {getWinner('max_torque_nm') === selectedBikes[0].id && (
                        <div className="badge-gold mt-2 inline-flex">Winner</div>
                      )}
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-semibold text-zinc-400">Torque</p>
                    </div>
                    <div className={`text-center p-4 rounded-lg bg-[#0A0A0A] border ${getWinner('max_torque_nm') === selectedBikes[1].id ? 'border-[#FF5A1F]' : 'border-[#1E1E1E]'}`}>
                      <div className="flex items-center justify-center mb-2">
                        <Gauge className="h-4 w-4 text-[#FF5A1F]" />
                      </div>
                      <p className="text-3xl font-bold text-white">{selectedBikes[1].specs.max_torque_nm}</p>
                      <p className="text-xs text-zinc-500">Nm</p>
                      {getWinner('max_torque_nm') === selectedBikes[1].id && (
                        <div className="badge-gold mt-2 inline-flex">Winner</div>
                      )}
                    </div>
                  </div>
                )}

                {/* Mileage */}
                {selectedBikes[0].specs?.mileage_kmpl && selectedBikes[1].specs?.mileage_kmpl && (
                  <div className="grid grid-cols-3 gap-4 items-center">
                    <div className={`text-center p-4 rounded-lg bg-[#0A0A0A] border ${getWinner('mileage_kmpl') === selectedBikes[0].id ? 'border-[#FF5A1F]' : 'border-[#1E1E1E]'}`}>
                      <div className="flex items-center justify-center mb-2">
                        <Fuel className="h-4 w-4 text-[#FF5A1F]" />
                      </div>
                      <p className="text-3xl font-bold text-white">{selectedBikes[0].specs.mileage_kmpl}</p>
                      <p className="text-xs text-zinc-500">kmpl</p>
                      {getWinner('mileage_kmpl') === selectedBikes[0].id && (
                        <div className="badge-gold mt-2 inline-flex">Winner</div>
                      )}
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-semibold text-zinc-400">Mileage</p>
                    </div>
                    <div className={`text-center p-4 rounded-lg bg-[#0A0A0A] border ${getWinner('mileage_kmpl') === selectedBikes[1].id ? 'border-[#FF5A1F]' : 'border-[#1E1E1E]'}`}>
                      <div className="flex items-center justify-center mb-2">
                        <Fuel className="h-4 w-4 text-[#FF5A1F]" />
                      </div>
                      <p className="text-3xl font-bold text-white">{selectedBikes[1].specs.mileage_kmpl}</p>
                      <p className="text-xs text-zinc-500">kmpl</p>
                      {getWinner('mileage_kmpl') === selectedBikes[1].id && (
                        <div className="badge-gold mt-2 inline-flex">Winner</div>
                      )}
                    </div>
                  </div>
                )}

                {/* Weight */}
                {selectedBikes[0].specs?.kerb_weight_kg && selectedBikes[1].specs?.kerb_weight_kg && (
                  <div className="grid grid-cols-3 gap-4 items-center">
                    <div className={`text-center p-4 rounded-lg bg-[#0A0A0A] border ${getWinner('kerb_weight_kg') === selectedBikes[1].id ? 'border-[#FF5A1F]' : 'border-[#1E1E1E]'}`}>
                      <div className="flex items-center justify-center mb-2">
                        <Weight className="h-4 w-4 text-[#FF5A1F]" />
                      </div>
                      <p className="text-3xl font-bold text-white">{selectedBikes[0].specs.kerb_weight_kg}</p>
                      <p className="text-xs text-zinc-500">kg</p>
                      {getWinner('kerb_weight_kg') === selectedBikes[1].id && (
                        <div className="badge-gold mt-2 inline-flex">Winner</div>
                      )}
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-semibold text-zinc-400">Weight (Lower is Better)</p>
                    </div>
                    <div className={`text-center p-4 rounded-lg bg-[#0A0A0A] border ${getWinner('kerb_weight_kg') === selectedBikes[0].id ? 'border-[#FF5A1F]' : 'border-[#1E1E1E]'}`}>
                      <div className="flex items-center justify-center mb-2">
                        <Weight className="h-4 w-4 text-[#FF5A1F]" />
                      </div>
                      <p className="text-3xl font-bold text-white">{selectedBikes[1].specs.kerb_weight_kg}</p>
                      <p className="text-xs text-zinc-500">kg</p>
                      {getWinner('kerb_weight_kg') === selectedBikes[0].id && (
                        <div className="badge-gold mt-2 inline-flex">Winner</div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Overall Winner */}
            <div className="premium-card text-center py-8">
              <div className="flex items-center justify-center gap-4 mb-4">
                <Trophy className="h-8 w-8 text-[#FF5A1F]" />
                <h3 className="text-2xl font-bold text-white">Overall Winner</h3>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-6 rounded-xl bg-[#0A0A0A] border border-[#1E1E1E]">
                  <p className="text-sm text-zinc-500 mb-2">{selectedBikes[0].make}</p>
                  <p className="text-xl font-bold text-white">{selectedBikes[0].model}</p>
                  <p className="text-xs text-zinc-500 mt-2">{selectedBikes[0].specs?.max_power_ps} PS • {selectedBikes[0].specs?.max_torque_nm} Nm</p>
                </div>
                <div className="p-6 rounded-xl bg-[#0A0A0A] border border-[#1E1E1E]">
                  <p className="text-sm text-zinc-500 mb-2">{selectedBikes[1].make}</p>
                  <p className="text-xl font-bold text-white">{selectedBikes[1].model}</p>
                  <p className="text-xs text-zinc-500 mt-2">{selectedBikes[1].specs?.max_power_ps} PS • {selectedBikes[1].specs?.max_torque_nm} Nm</p>
                </div>
              </div>
              <p className="text-sm text-zinc-500 mt-6">
                Compare detailed specifications on individual bike pages for complete analysis.
              </p>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}
