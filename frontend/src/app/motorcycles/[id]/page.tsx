"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useSession } from "next-auth/react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Heart, ArrowLeft, TrendingUp, Zap, Gauge, Fuel, Settings, Shield, Eye, Wrench, Box, Disc, Award, Star, Volume2 } from "lucide-react";
import { apiClient } from "@/lib/api";
import Link from "next/link";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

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
}

interface PriceHistory {
  id: string;
  motorcycleId: string;
  exShowroomPrice: number;
  onRoadPrice: number;
  city: string;
  recordedTimestamp: string;
}

// Matches the actual snake_case keys stored in PostgreSQL JSONB by DataSeeder.java
interface SpecData {
  engine?: Record<string, unknown>;
  performance?: Record<string, unknown>;
  fuel_system?: Record<string, unknown>;
  transmission?: Record<string, unknown>;
  suspension?: Record<string, unknown>;
  brakes?: Record<string, unknown>;
  tyres_wheels?: Record<string, unknown>;
  dimensions?: Record<string, unknown>;
  chassis?: Record<string, unknown>;
  electronics?: Record<string, unknown>;
  lighting_cluster?: Record<string, unknown>;
  comfort_safety?: Record<string, unknown>;
  ownership?: Record<string, unknown>;
  [key: string]: Record<string, unknown> | undefined;
}

interface TechnicalSpecSnapshot {
  id: string;
  motorcycleId: string;
  effectiveYear: number;
  specData: SpecData;
}

/** Convert snake_case keys like "front_disc_size" to "Front Disc Size" */
function formatSpecKey(key: string): string {
  return key
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/** Format spec values for display */
function formatSpecValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes ✓" : "No";
  return String(value);
}

export default function MotorcycleDetailPage({ params }: { params: { id: string } }) {
  const { data: session } = useSession();
  const [motorcycle, setMotorcycle] = useState<Motorcycle | null>(null);
  const [priceHistory, setPriceHistory] = useState<PriceHistory[]>([]);
  const [specSnapshots, setSpecSnapshots] = useState<TechnicalSpecSnapshot[]>([]);
  const [inGarage, setInGarage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [isRevving, setIsRevving] = useState(false);

  // Hash function to deterministically assign one of 15 real sounds to any bike model
  const hashModelToSoundId = (modelName: string): number => {
    let hash = 0;
    for (let i = 0; i < modelName.length; i++) {
      hash = modelName.charCodeAt(i) + ((hash << 5) - hash);
    }
    return (Math.abs(hash) % 15) + 1; // 1 to 15
  };

  const playRevSound = (style: string, model: string) => {
    if (isRevving) return;
    setIsRevving(true);
    
    // First, try to play the EXACT sound for this specific bike if the user has provided it
    const exactSoundUrl = `/sounds/${model.toLowerCase().replace(/[^a-z0-9]/g, '-')}.mp3`;
    const audio = new Audio(exactSoundUrl);
    
    audio.oncanplaythrough = () => {
      audio.volume = 0.8;
      audio.play();
      setTimeout(() => setIsRevving(false), 3000);
    };

    audio.onerror = () => {
      // FALLBACK: Use a deterministic real audio clip from our library of 15 engine sounds
      const soundId = hashModelToSoundId(model);
      const fallbackAudio = new Audio(`/sounds/engine_${soundId}.mp3`);
      fallbackAudio.volume = 0.8;
      fallbackAudio.play().catch(e => console.error("Audio play failed:", e));
      setTimeout(() => setIsRevving(false), 3000);
    };
    
    // Trigger the load to check if the file exists
    audio.load();
  };

  // Scroll Animation Hooks
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "40%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0.2]);
  const cardY = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const cardOpacity = useTransform(scrollYProgress, [0, 1], [1, 0]);

  const fetchMotorcycle = useCallback(async () => {
    try {
      const res = await apiClient.get(`/api/v1/motorcycles/${params.id}`);
      setMotorcycle(res.data);
    } catch (error) {
      console.error("Failed to fetch motorcycle:", error);
    }
  }, [params.id]);

  const fetchPriceHistory = useCallback(async () => {
    try {
      const res = await apiClient.get(`/api/v1/motorcycles/${params.id}/prices`);
      setPriceHistory(res.data);
    } catch (error) {
      console.error("Failed to fetch price history:", error);
    }
  }, [params.id]);

  const fetchSpecSnapshots = useCallback(async () => {
    try {
      const res = await apiClient.get(`/api/v1/motorcycles/${params.id}/specs`);
      // API returns a single SpecSnapshotResponse, wrap it in an array
      if (res.data && !Array.isArray(res.data)) {
        setSpecSnapshots([res.data]);
      } else {
        setSpecSnapshots(res.data || []);
      }
    } catch (error) {
      console.error("Failed to fetch spec snapshots:", error);
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  const checkGarageStatus = useCallback(async () => {
    try {
      const res = await apiClient.get("/api/v1/garage");
      setInGarage(res.data.some((item: { motorcycle: { id: string } }) => item.motorcycle.id === params.id));
    } catch (error) {
      console.error("Failed to check garage status:", error);
    }
  }, [params.id]);

  useEffect(() => {
    fetchMotorcycle();
    fetchPriceHistory();
    fetchSpecSnapshots();
    if (session) {
      checkGarageStatus();
    }
  }, [params.id, session, fetchMotorcycle, fetchPriceHistory, fetchSpecSnapshots, checkGarageStatus]);

  const toggleGarage = async () => {
    if (!session) return;

    try {
      if (inGarage) {
        await apiClient.delete(`/api/v1/garage/${params.id}`);
        setInGarage(false);
      } else {
        await apiClient.post(`/api/v1/garage/${params.id}`);
        setInGarage(true);
      }
    } catch (error) {
      console.error("Failed to toggle garage:", error);
    }
  };

  const formatPrice = (price: number) => {
    return `₹${(price / 100000).toFixed(2)}L`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
    });
  };

  const chartData = priceHistory
    .sort((a, b) => new Date(a.recordedTimestamp).getTime() - new Date(b.recordedTimestamp).getTime())
    .map((item) => ({
      date: formatDate(item.recordedTimestamp),
      exShowroom: item.exShowroomPrice / 100000,
      onRoad: item.onRoadPrice / 100000,
    }));

  const latestSpecs: SpecData | null = specSnapshots.length > 0 ? specSnapshots[0].specData : null;

  const CATEGORY_CONFIG: { key: string; title: string; icon: React.ReactNode }[] = [
    { key: "engine", title: "Engine", icon: <Zap className="h-4 w-4" /> },
    { key: "performance", title: "Performance", icon: <Gauge className="h-4 w-4" /> },
    { key: "fuel_system", title: "Fuel System", icon: <Fuel className="h-4 w-4" /> },
    { key: "transmission", title: "Transmission", icon: <Settings className="h-4 w-4" /> },
    { key: "suspension", title: "Suspension", icon: <Box className="h-4 w-4" /> },
    { key: "brakes", title: "Brakes", icon: <Disc className="h-4 w-4" /> },
    { key: "tyres_wheels", title: "Tyres & Wheels", icon: <TrendingUp className="h-4 w-4" /> },
    { key: "dimensions", title: "Dimensions", icon: <Box className="h-4 w-4" /> },
    { key: "chassis", title: "Chassis", icon: <Settings className="h-4 w-4" /> },
    { key: "electronics", title: "Electronics", icon: <Zap className="h-4 w-4" /> },
    { key: "lighting_cluster", title: "Lighting & Cluster", icon: <Eye className="h-4 w-4" /> },
    { key: "comfort_safety", title: "Comfort & Safety", icon: <Shield className="h-4 w-4" /> },
    { key: "ownership", title: "Ownership", icon: <Wrench className="h-4 w-4" /> },
  ];

  const renderSpecCategory = (categoryKey: string, title: string, icon: React.ReactNode) => {
    if (!latestSpecs) return null;
    const data = latestSpecs[categoryKey];
    if (!data || typeof data !== "object") return null;
    
    const entries = Object.entries(data).filter(([, value]) => 
      value !== undefined && value !== null && value !== ""
    );
    if (entries.length === 0) return null;

    return (
      <div key={categoryKey} className="premium-card">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-[#FF5A1F]/20 to-[#FF3D00]/20 text-[#FF5A1F]">
            {icon}
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">{title}</h3>
            <p className="text-xs text-zinc-500">{entries.length} specifications</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {entries.map(([key, value]) => (
            <div key={key} className="flex justify-between items-start border-b border-[#1E1E1E] pb-3">
              <span className="text-sm text-zinc-400">
                {formatSpecKey(key)}
              </span>
              <span className="text-sm text-white text-right font-semibold">
                {formatSpecValue(value)}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-[#FF5A1F] border-t-transparent" />
          <p className="mt-4 text-zinc-400">Loading motorcycle details...</p>
        </div>
      </div>
    );
  }

  if (!motorcycle) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="text-zinc-400">Motorcycle not found.</div>
      </div>
    );
  }

  // Count total spec fields
  const totalSpecFields = latestSpecs
    ? Object.values(latestSpecs).reduce((sum, cat) => {
        if (cat && typeof cat === "object") {
          return sum + Object.keys(cat).length;
        }
        return sum;
      }, 0)
    : 0;

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-50">
      {/* Premium Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass-dark border-b border-white/5">
        <div className="mx-auto max-w-7xl px-6 py-4">
          <div className="flex items-center justify-between">
            <Link
              href="/motorcycles"
              className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Motorcycles
            </Link>
            {session && (
              <button
                onClick={toggleGarage}
                className={`p-2 rounded-lg glass-dark transition-all ${
                  inGarage ? "text-[#FF5A1F]" : "text-zinc-400 hover:text-white"
                }`}
              >
                <Heart className={`h-5 w-5 ${inGarage ? "fill-current" : ""}`} />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div ref={heroRef} className="relative pt-20">
        <div className="aspect-[21/9] max-h-[600px] bg-[#0A0A0A] relative overflow-hidden">
          {motorcycle.heroImageUrl ? (
            <motion.img
              style={{ y: heroY, opacity: heroOpacity }}
              src={motorcycle.heroImageUrl}
              alt={`${motorcycle.make} ${motorcycle.model}`}
              className="w-full h-full object-cover"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-zinc-700">
              <span className="text-8xl font-bold">{motorcycle.make[0]}</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/70 to-transparent" />
          
          {/* Floating Info Card */}
          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12">
            <div className="mx-auto max-w-7xl">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={
                  isRevving
                    ? { x: [-3, 3, -3, 3, 0], y: [-1, 1, -1, 1, 0] }
                    : { opacity: 1, y: 0 }
                }
                transition={
                  isRevving
                    ? { duration: 0.1, repeat: 25, repeatType: "mirror" }
                    : { duration: 0.6 }
                }
                style={{ y: isRevving ? 0 : cardY, opacity: cardOpacity }}
                className="glass-dark rounded-2xl p-6 md:p-8 border border-white/5"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-xs font-bold text-[#FF5A1F] uppercase tracking-wider">
                        {motorcycle.make}
                      </span>
                      <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                        {motorcycle.section}
                      </span>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">{motorcycle.model}</h1>
                    {motorcycle.tagLine && (
                      <p className="text-lg text-zinc-400 italic mb-4">&ldquo;{motorcycle.tagLine}&rdquo;</p>
                    )}
                    
                    {/* Rev Engine Button */}
                    <button
                      onClick={() => playRevSound(motorcycle.style, motorcycle.model)}
                      disabled={isRevving}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm transition-all duration-300 ${
                        isRevving
                          ? "bg-[#FF5A1F] text-white shadow-[0_0_20px_rgba(255,90,31,0.6)]"
                          : "bg-white/10 text-white hover:bg-white/20 border border-white/10 hover:border-[#FF5A1F]/50"
                      }`}
                    >
                      <Volume2 className={`h-4 w-4 ${isRevving ? "animate-pulse" : ""}`} />
                      {isRevving ? "Revving..." : "Rev Engine"}
                    </button>
                  </div>
                  {motorcycle.latestExShowroomPrice && (
                    <div className="text-left md:text-right">
                      <p className="text-sm text-zinc-500 mb-1">Starting at</p>
                      <p className="text-4xl font-bold gradient-text">
                        {formatPrice(motorcycle.latestExShowroomPrice)}
                      </p>
                      {motorcycle.latestOnRoadPrice && (
                        <p className="text-sm text-zinc-400 mt-1">
                          On-Road: {formatPrice(motorcycle.latestOnRoadPrice)}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Premium Metrics */}
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="premium-card text-center">
            <div className="flex items-center justify-center mb-2">
              <TrendingUp className="h-5 w-5 text-[#FF5A1F]" />
            </div>
            <div className="text-2xl font-bold text-white">{priceHistory.length}</div>
            <div className="text-xs text-zinc-500">Price Records</div>
          </div>
          <div className="premium-card text-center">
            <div className="flex items-center justify-center mb-2">
              <Zap className="h-5 w-5 text-[#FF5A1F]" />
            </div>
            <div className="text-2xl font-bold text-white">{specSnapshots.length}</div>
            <div className="text-xs text-zinc-500">Spec Snapshots</div>
          </div>
          <div className="premium-card text-center">
            <div className="flex items-center justify-center mb-2">
              <Gauge className="h-5 w-5 text-[#FF5A1F]" />
            </div>
            <div className="text-2xl font-bold text-white">{totalSpecFields}</div>
            <div className="text-xs text-zinc-500">Data Points</div>
          </div>
          <div className="premium-card text-center">
            <div className="flex items-center justify-center mb-2">
              <Award className="h-5 w-5 text-[#FF5A1F]" />
            </div>
            <div className="text-2xl font-bold text-white">{motorcycle.style}</div>
            <div className="text-xs text-zinc-500">Style</div>
          </div>
        </div>

        {/* Premium Tabs */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
          {[
            { id: "overview", label: "Overview", icon: Star },
            { id: "specs", label: "Specifications", icon: Settings },
            { id: "market", label: "Market Trends", icon: TrendingUp },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? "bg-gradient-to-r from-[#FF5A1F] to-[#FF3D00] text-white shadow-glow"
                  : "glass-dark text-zinc-400 hover:text-white hover:border-[#FF5A1F]/30"
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === "overview" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-6"
          >
            {/* Quick Specs */}
            {latestSpecs && (
              <div className="premium-card">
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                  <Gauge className="h-5 w-5 text-[#FF5A1F]" />
                  Quick Specifications
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {latestSpecs.engine?.max_power != null && (
                    <div className="text-center p-4 rounded-lg bg-[#0A0A0A] border border-[#1E1E1E]">
                      <div className="text-xs text-zinc-500 mb-1">Max Power</div>
                      <div className="text-2xl font-bold text-[#FF5A1F]">{String(latestSpecs.engine.max_power)}</div>
                    </div>
                  )}
                  {latestSpecs.engine?.max_torque != null && (
                    <div className="text-center p-4 rounded-lg bg-[#0A0A0A] border border-[#1E1E1E]">
                      <div className="text-xs text-zinc-500 mb-1">Max Torque</div>
                      <div className="text-2xl font-bold text-[#FF5A1F]">{String(latestSpecs.engine.max_torque)}</div>
                    </div>
                  )}
                  {latestSpecs.engine?.capacity_cc != null && (
                    <div className="text-center p-4 rounded-lg bg-[#0A0A0A] border border-[#1E1E1E]">
                      <div className="text-xs text-zinc-500 mb-1">Capacity</div>
                      <div className="text-2xl font-bold text-[#FF5A1F]">{String(latestSpecs.engine.capacity_cc)} cc</div>
                    </div>
                  )}
                  {latestSpecs.dimensions?.kerb_weight != null && (
                    <div className="text-center p-4 rounded-lg bg-[#0A0A0A] border border-[#1E1E1E]">
                      <div className="text-xs text-zinc-500 mb-1">Kerb Weight</div>
                      <div className="text-2xl font-bold text-[#FF5A1F]">{String(latestSpecs.dimensions.kerb_weight)} kg</div>
                    </div>
                  )}
                  {latestSpecs.fuel_system?.mileage != null && (
                    <div className="text-center p-4 rounded-lg bg-[#0A0A0A] border border-[#1E1E1E]">
                      <div className="text-xs text-zinc-500 mb-1">Mileage</div>
                      <div className="text-2xl font-bold text-[#FF5A1F]">{String(latestSpecs.fuel_system.mileage)} kmpl</div>
                    </div>
                  )}
                  {latestSpecs.fuel_system?.tank_capacity != null && (
                    <div className="text-center p-4 rounded-lg bg-[#0A0A0A] border border-[#1E1E1E]">
                      <div className="text-xs text-zinc-500 mb-1">Fuel Tank</div>
                      <div className="text-2xl font-bold text-[#FF5A1F]">{String(latestSpecs.fuel_system.tank_capacity)} L</div>
                    </div>
                  )}
                  {latestSpecs.brakes?.abs_type != null && (
                    <div className="text-center p-4 rounded-lg bg-[#0A0A0A] border border-[#1E1E1E]">
                      <div className="text-xs text-zinc-500 mb-1">ABS</div>
                      <div className="text-2xl font-bold text-[#FF5A1F]">{String(latestSpecs.brakes.abs_type)}</div>
                    </div>
                  )}
                  {latestSpecs.transmission?.gears != null && (
                    <div className="text-center p-4 rounded-lg bg-[#0A0A0A] border border-[#1E1E1E]">
                      <div className="text-xs text-zinc-500 mb-1">Gears</div>
                      <div className="text-2xl font-bold text-[#FF5A1F]">{String(latestSpecs.transmission.gears)}-Speed</div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === "specs" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-6"
          >
            <div className="premium-card">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <Settings className="h-5 w-5 text-[#FF5A1F]" />
                Technical Specifications ({totalSpecFields} data points)
              </h2>
              {latestSpecs && totalSpecFields > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {CATEGORY_CONFIG.map(({ key, title, icon }) =>
                    renderSpecCategory(key, title, icon)
                  )}
                </div>
              ) : (
                <div className="text-center py-20 text-zinc-500">
                  <p className="mb-2">No technical specifications available</p>
                  <p className="text-xs text-zinc-600">Specifications will be available soon</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === "market" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-6"
          >
            <div className="premium-card">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-[#FF5A1F]" />
                Price History
              </h2>
              {chartData.length > 0 ? (
                <div className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E1E1E" />
                      <XAxis dataKey="date" stroke="#71717a" />
                      <YAxis stroke="#71717a" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0A0A0A",
                          border: "1px solid #1E1E1E",
                          borderRadius: "0.5rem",
                        }}
                        itemStyle={{ color: "#fafafa" }}
                        labelStyle={{ color: "#a1a1aa" }}
                      />
                      <Area
                        dataKey="exShowroom"
                        stroke="#FF5A1F"
                        fill="#FF5A1F"
                        fillOpacity={0.3}
                        name="Ex-Showroom (Lakh)"
                      />
                      <Area
                        dataKey="onRoad"
                        stroke="#FF3D00"
                        fill="#FF3D00"
                        fillOpacity={0.2}
                        name="On-Road (Lakh)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="text-center py-20 text-zinc-500">No price history data available</div>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
