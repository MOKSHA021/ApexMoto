"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { apiClient } from "@/lib/api";
import { 
  Database, 
  Info, 
  Layers, 
  Zap,
  TrendingUp,
  Bike
} from "lucide-react";

interface DashboardStats {
  totalMotorcycles: number;
  sectionCounts: Record<string, number>;
  styleCounts: Record<string, number>;
  makes: string[];
}

interface Motorcycle {
  id: string;
  make: string;
  model: string;
  style: string;
  section: string;
  heroImageUrl: string;
  tagLine: string;
  latestExShowroomPrice: number;
}

export default function Dashboard() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [bikes, setBikes] = useState<Motorcycle[]>([]);
  const [isLive, setIsLive] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const [statsRes, bikesRes] = await Promise.all([
          apiClient.get("/api/v1/motorcycles/dashboard/stats"),
          apiClient.get("/api/v1/motorcycles")
        ]);
        
        if (statsRes.data) {
          setStats(statsRes.data);
        }
        
        if (bikesRes.data && bikesRes.data.length > 0) {
          setBikes(bikesRes.data.slice(0, 10)); // Show first 10 bikes
          setIsLive(true);
        }
      } catch (error) {
        console.log("Backend offline or error fetching. Rendering empty state.", error);
        setIsLive(false);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-zinc-400">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-2 border-red-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Greetings banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-900 pb-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl font-sans">
            Console Dashboard
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Welcome back, <span className="text-red-500 font-bold">{session?.user?.displayName || "Operator"}</span>. System telemetry is online.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/30 px-3.5 py-1.5 text-xs text-zinc-400">
          <div className={`h-2 w-2 rounded-full ${isLive ? "bg-emerald-500 animate-pulse" : "bg-orange-500"}`} />
          <span>Database Connection: <strong className={isLive ? "text-emerald-500" : "text-orange-500"}>{isLive ? "LIVE DATA" : "SANDBOX MODE"}</strong></span>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {/* Metric 1 */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/20 p-5 hover:border-zinc-700 transition-colors">
          <div className="flex items-center justify-between text-zinc-500 text-xs font-bold uppercase tracking-wider">
            <span>Total Motorcycles</span>
            <Bike className="h-4 w-4 text-red-500" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white tracking-tight">{stats?.totalMotorcycles || 0}</span>
            <span className="text-xs text-zinc-500">in database</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/20 p-5 hover:border-zinc-700 transition-colors">
          <div className="flex items-center justify-between text-zinc-500 text-xs font-bold uppercase tracking-wider">
            <span>Retro Classics</span>
            <TrendingUp className="h-4 w-4 text-red-500" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white tracking-tight">{stats?.sectionCounts?.RETRO || 0}</span>
            <span className="text-xs text-zinc-500">retro models</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/20 p-5 hover:border-zinc-700 transition-colors">
          <div className="flex items-center justify-between text-zinc-500 text-xs font-bold uppercase tracking-wider">
            <span>Modern Bikes</span>
            <Zap className="h-4 w-4 text-red-500" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white tracking-tight">{stats?.sectionCounts?.MODERN || 0}</span>
            <span className="text-xs text-zinc-500">modern models</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/20 p-5 hover:border-zinc-700 transition-colors">
          <div className="flex items-center justify-between text-zinc-500 text-xs font-bold uppercase tracking-wider">
            <span>Brands</span>
            <Layers className="h-4 w-4 text-red-500" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white tracking-tight">{stats?.makes?.length || 0}</span>
            <span className="text-xs text-zinc-500">manufacturers</span>
          </div>
        </div>
      </div>

      {/* Section Breakdown */}
      <div className="rounded-2xl border border-zinc-900 bg-zinc-900/20 p-6">
        <h2 className="text-lg font-bold text-white mb-4">Section Distribution</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats?.sectionCounts && Object.entries(stats.sectionCounts).map(([section, count]) => (
            <div key={section} className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-4 text-center">
              <div className="text-2xl font-bold text-red-500">{count}</div>
              <div className="text-xs text-zinc-500 uppercase tracking-wider">{section.toLowerCase()}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Grid: Motorcycle Table & Scraper Status */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Side: Motorcycle roster feed */}
        <div className="lg:col-span-2 rounded-2xl border border-zinc-900 bg-zinc-900/20 p-6">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-4">
            <div>
              <h2 className="text-lg font-bold text-white">Recent Motorcycles</h2>
              <p className="text-xs text-zinc-500 mt-0.5">Latest additions to the platform</p>
            </div>
            <span className="rounded-full bg-red-500/10 px-2.5 py-0.5 text-xs text-red-500 font-semibold border border-red-500/20">Live Feed</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-900 text-zinc-500 font-bold">
                  <th className="py-3 pr-4">Model</th>
                  <th className="py-3 px-4">Section</th>
                  <th className="py-3 px-4">Style</th>
                  <th className="py-3 px-4 text-right">Base Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900/50">
                {bikes.map((bike) => (
                  <tr key={bike.id} className="group hover:bg-zinc-900/30 transition-colors">
                    <td className="py-3.5 pr-4">
                      <div className="font-semibold text-zinc-200 group-hover:text-white transition-colors">{bike.make} {bike.model}</div>
                      <div className="text-xs text-zinc-500 font-mono mt-0.5">{bike.tagLine}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="rounded border border-zinc-850 bg-zinc-900/80 px-2 py-0.5 text-[10px] font-bold text-zinc-400 tracking-wider">
                        {bike.section}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="rounded border border-zinc-850 bg-zinc-900/80 px-2 py-0.5 text-[10px] font-bold text-zinc-400 tracking-wider">
                        {bike.style}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-zinc-300 font-semibold">
                      {bike.latestExShowroomPrice ? `₹${bike.latestExShowroomPrice.toLocaleString("en-IN")}` : "N/A"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Side: Telemetry Scraper Info */}
        <div className="space-y-6">
          {/* Telemetry Architecture Panel */}
          <div className="rounded-2xl border border-zinc-900 bg-zinc-900/20 p-6">
            <h3 className="text-sm font-bold text-zinc-200 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Database className="h-4 w-4 text-red-500" />
              Scraper Workers
            </h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-zinc-900/80 pb-3">
                <div>
                  <div className="text-sm font-medium text-zinc-300">Jsoup Scraper Task</div>
                  <div className="text-xs text-zinc-500 mt-0.5">DOM Parsing for price indices</div>
                </div>
                <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-500 border border-emerald-500/20">
                  ONLINE
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-zinc-900/80 pb-3">
                <div>
                  <div className="text-sm font-medium text-zinc-300">Selenium Grid Node</div>
                  <div className="text-xs text-zinc-500 mt-0.5">Headless Chrome dynamic render</div>
                </div>
                <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-500 border border-emerald-500/20">
                  ONLINE
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-zinc-900/80 pb-3">
                <div>
                  <div className="text-sm font-medium text-zinc-300">RabbitMQ Broker</div>
                  <div className="text-xs text-zinc-500 mt-0.5">Spec & price message routing</div>
                </div>
                <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-500 border border-emerald-500/20">
                  CONNECTED
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium text-zinc-300">Redis Cache</div>
                  <div className="text-xs text-zinc-500 mt-0.5">Speed optimization TTL tiers</div>
                </div>
                <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-500 border border-emerald-500/20">
                  CONNECTED
                </span>
              </div>
            </div>
          </div>

          {/* Quick Info Box */}
          <div className="rounded-2xl border border-red-500/10 bg-red-500/5 p-6">
            <h4 className="text-sm font-bold text-red-500 flex items-center gap-2 mb-2">
              <Info className="h-4 w-4" />
              Console Guidance
            </h4>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Use the sidebar to explore technical specifications, view multi-year spec upgrade histories (including fuzzy matching variables like power-to-weight, slipper clutch, chassis details) and track price history indices across key cities using our interactive AreaCharts.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
