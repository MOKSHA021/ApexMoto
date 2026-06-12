"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Award, Star, TrendingUp, Zap, Gauge } from "lucide-react";
import Link from "next/link";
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

const RANKING_CATEGORIES = [
  { id: "power", name: "Best Performance", icon: Zap, description: "Highest power-to-weight ratio" },
  { id: "value", name: "Best Value", icon: Star, description: "Best price-to-performance ratio" },
  { id: "mileage", name: "Best Mileage", icon: TrendingUp, description: "Highest fuel efficiency" },
  { id: "lightweight", name: "Lightest", icon: Gauge, description: "Lowest kerb weight" },
];

export default function RankingsPage() {
  const [motorcycles, setMotorcycles] = useState<Motorcycle[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("power");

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

  const getRankings = (category: string) => {
    const bikesWithSpecs = motorcycles.filter(bike => bike.specs);
    
    switch (category) {
      case "power":
        return bikesWithSpecs
          .map(bike => ({
            ...bike,
            score: bike.specs!.max_power_ps / bike.specs!.kerb_weight_kg,
          }))
          .sort((a, b) => b.score - a.score)
          .slice(0, 3);
      case "value":
        return bikesWithSpecs
          .filter(bike => bike.latestExShowroomPrice)
          .map(bike => ({
            ...bike,
            score: bike.specs!.max_power_ps / (bike.latestExShowroomPrice! / 100000),
          }))
          .sort((a, b) => b.score - a.score)
          .slice(0, 3);
      case "mileage":
        return bikesWithSpecs
          .map(bike => ({
            ...bike,
            score: bike.specs!.mileage_kmpl,
          }))
          .sort((a, b) => b.score - a.score)
          .slice(0, 3);
      case "lightweight":
        return bikesWithSpecs
          .map(bike => ({
            ...bike,
            score: -bike.specs!.kerb_weight_kg,
          }))
          .sort((a, b) => b.score - a.score)
          .slice(0, 3);
      default:
        return [];
    }
  };

  const currentRankings = getRankings(selectedCategory);
  const currentCategory = RANKING_CATEGORIES.find(c => c.id === selectedCategory);

  const formatPrice = (price: number) => {
    return `₹${(price / 100000).toFixed(2)}L`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-[#FF5A1F] border-t-transparent" />
          <p className="mt-4 text-zinc-400">Loading rankings...</p>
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
              <span className="text-white font-semibold">Rankings</span>
            </div>
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-[#FF5A1F]" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-6 pt-24 pb-12">
        {/* Hero Section */}
        <div className="text-center mb-12 animate-slide-up">
          <div className="inline-flex items-center gap-2 mb-4">
            <Trophy className="h-8 w-8 text-[#FF5A1F]" />
            <h1 className="text-4xl font-bold text-white">Motorcycle Rankings</h1>
          </div>
          <p className="text-zinc-400 max-w-2xl mx-auto">
            Discover the top-performing motorcycles across different categories based on real specifications and performance metrics.
          </p>
        </div>

        {/* Category Selector */}
        <div className="flex flex-wrap gap-3 mb-12 justify-center">
          {RANKING_CATEGORIES.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
                selectedCategory === category.id
                  ? "bg-gradient-to-r from-[#FF5A1F] to-[#FF3D00] text-white shadow-glow"
                  : "glass-dark text-zinc-400 hover:text-white hover:border-[#FF5A1F]/30"
              }`}
            >
              <category.icon className="h-4 w-4" />
              {category.name}
            </button>
          ))}
        </div>

        {/* Category Description */}
        {currentCategory && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="premium-card mb-12 text-center"
          >
            <div className="flex items-center justify-center gap-3 mb-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF5A1F]/20 to-[#FF3D00]/20 text-[#FF5A1F]">
                <currentCategory.icon className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-bold text-white">{currentCategory.name}</h2>
            </div>
            <p className="text-zinc-400">{currentCategory.description}</p>
          </motion.div>
        )}

        {/* Podium */}
        {currentRankings.length === 3 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
          >
            {/* Silver - 2nd Place */}
            <div className="order-2 md:order-1">
              <div className="premium-card h-full relative overflow-hidden">
                <div className="absolute top-4 right-4">
                  <div className="badge-silver flex items-center gap-1.5 px-3 py-1.5 shadow-lg">
                    <Award className="h-3.5 w-3.5" />
                    <span className="text-xs font-bold">2nd</span>
                  </div>
                </div>
                <div className="aspect-video mb-4 rounded-lg overflow-hidden bg-[#0A0A0A]">
                  {currentRankings[1].heroImageUrl ? (
                    <img
                      src={currentRankings[1].heroImageUrl}
                      alt={`${currentRankings[1].make} ${currentRankings[1].model}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-zinc-700 text-4xl font-bold">
                      {currentRankings[1].make[0]}
                    </div>
                  )}
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-zinc-500 uppercase">{currentRankings[1].make}</p>
                  <h3 className="text-xl font-bold text-white mb-2">{currentRankings[1].model}</h3>
                  {currentRankings[1].latestExShowroomPrice && (
                    <p className="text-lg font-bold text-zinc-300">{formatPrice(currentRankings[1].latestExShowroomPrice)}</p>
                  )}
                  {currentRankings[1].specs && (
                    <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                      <div className="bg-[#0A0A0A] rounded p-2">
                        <p className="text-zinc-500 text-xs">Power</p>
                        <p className="text-white font-semibold">{currentRankings[1].specs.max_power_ps} PS</p>
                      </div>
                      <div className="bg-[#0A0A0A] rounded p-2">
                        <p className="text-zinc-500 text-xs">Torque</p>
                        <p className="text-white font-semibold">{currentRankings[1].specs.max_torque_nm} Nm</p>
                      </div>
                    </div>
                  )}
                  <Link
                    href={`/motorcycles/${currentRankings[1].id}`}
                    className="mt-4 inline-block w-full py-2 rounded-lg bg-gradient-to-r from-gray-500 to-gray-600 text-white font-semibold hover:opacity-90 transition-opacity"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </div>

            {/* Gold - 1st Place */}
            <div className="order-1 md:order-2">
              <div className="premium-card h-full relative overflow-hidden border-2 border-[#FF5A1F]/50 shadow-glow">
                <div className="absolute top-4 right-4">
                  <div className="badge-gold flex items-center gap-1.5 px-3 py-1.5 shadow-lg">
                    <Trophy className="h-3.5 w-3.5" />
                    <span className="text-xs font-bold">1st</span>
                  </div>
                </div>
                <div className="aspect-video mb-4 rounded-lg overflow-hidden bg-[#0A0A0A]">
                  {currentRankings[0].heroImageUrl ? (
                    <img
                      src={currentRankings[0].heroImageUrl}
                      alt={`${currentRankings[0].make} ${currentRankings[0].model}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-zinc-700 text-4xl font-bold">
                      {currentRankings[0].make[0]}
                    </div>
                  )}
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-[#FF5A1F] uppercase">{currentRankings[0].make}</p>
                  <h3 className="text-2xl font-bold text-white mb-2">{currentRankings[0].model}</h3>
                  {currentRankings[0].latestExShowroomPrice && (
                    <p className="text-2xl font-bold gradient-text">{formatPrice(currentRankings[0].latestExShowroomPrice)}</p>
                  )}
                  {currentRankings[0].specs && (
                    <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                      <div className="bg-[#0A0A0A] rounded p-2 border border-[#FF5A1F]/30">
                        <p className="text-zinc-500 text-xs">Power</p>
                        <p className="text-[#FF5A1F] font-semibold">{currentRankings[0].specs.max_power_ps} PS</p>
                      </div>
                      <div className="bg-[#0A0A0A] rounded p-2 border border-[#FF5A1F]/30">
                        <p className="text-zinc-500 text-xs">Torque</p>
                        <p className="text-[#FF5A1F] font-semibold">{currentRankings[0].specs.max_torque_nm} Nm</p>
                      </div>
                    </div>
                  )}
                  <Link
                    href={`/motorcycles/${currentRankings[0].id}`}
                    className="mt-4 btn-premium inline-block w-full"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </div>

            {/* Bronze - 3rd Place */}
            <div className="order-3">
              <div className="premium-card h-full relative overflow-hidden">
                <div className="absolute top-4 right-4">
                  <div className="badge-bronze flex items-center gap-1.5 px-3 py-1.5 shadow-lg">
                    <Award className="h-3.5 w-3.5" />
                    <span className="text-xs font-bold">3rd</span>
                  </div>
                </div>
                <div className="aspect-video mb-4 rounded-lg overflow-hidden bg-[#0A0A0A]">
                  {currentRankings[2].heroImageUrl ? (
                    <img
                      src={currentRankings[2].heroImageUrl}
                      alt={`${currentRankings[2].make} ${currentRankings[2].model}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-zinc-700 text-4xl font-bold">
                      {currentRankings[2].make[0]}
                    </div>
                  )}
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-zinc-500 uppercase">{currentRankings[2].make}</p>
                  <h3 className="text-xl font-bold text-white mb-2">{currentRankings[2].model}</h3>
                  {currentRankings[2].latestExShowroomPrice && (
                    <p className="text-lg font-bold text-zinc-300">{formatPrice(currentRankings[2].latestExShowroomPrice)}</p>
                  )}
                  {currentRankings[2].specs && (
                    <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                      <div className="bg-[#0A0A0A] rounded p-2">
                        <p className="text-zinc-500 text-xs">Power</p>
                        <p className="text-white font-semibold">{currentRankings[2].specs.max_power_ps} PS</p>
                      </div>
                      <div className="bg-[#0A0A0A] rounded p-2">
                        <p className="text-zinc-500 text-xs">Torque</p>
                        <p className="text-white font-semibold">{currentRankings[2].specs.max_torque_nm} Nm</p>
                      </div>
                    </div>
                  )}
                  <Link
                    href={`/motorcycles/${currentRankings[2].id}`}
                    className="mt-4 inline-block w-full py-2 rounded-lg bg-gradient-to-r from-orange-600 to-orange-700 text-white font-semibold hover:opacity-90 transition-opacity"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* All Rankings Table */}
        <div className="premium-card">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Star className="h-5 w-5 text-[#FF5A1F]" />
            Full Rankings
          </h3>
          <div className="space-y-3">
            {getRankings(selectedCategory).map((bike, index) => (
              <Link
                key={bike.id}
                href={`/motorcycles/${bike.id}`}
                className="flex items-center gap-4 p-4 rounded-lg bg-[#0A0A0A] border border-[#1E1E1E] hover:border-[#FF5A1F]/30 transition-all group"
              >
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-[#1E1E1E] font-bold text-white">
                  {index + 1}
                </div>
                <div className="h-12 w-12 rounded-lg bg-[#0A0A0A] overflow-hidden">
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
                <div className="flex-1">
                  <p className="text-sm font-semibold text-zinc-500 uppercase">{bike.make}</p>
                  <p className="text-lg font-bold text-white group-hover:text-[#FF5A1F] transition-colors">{bike.model}</p>
                </div>
                {bike.specs && (
                  <div className="hidden md:flex items-center gap-6">
                    <div className="text-center">
                      <p className="text-xs text-zinc-500">Power</p>
                      <p className="text-sm font-semibold text-white">{bike.specs.max_power_ps} PS</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-zinc-500">Torque</p>
                      <p className="text-sm font-semibold text-white">{bike.specs.max_torque_nm} Nm</p>
                    </div>
                  </div>
                )}
                {bike.latestExShowroomPrice && (
                  <p className="text-lg font-bold text-[#FF5A1F]">{formatPrice(bike.latestExShowroomPrice)}</p>
                )}
              </Link>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
