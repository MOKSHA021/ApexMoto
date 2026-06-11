"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { apiClient } from "@/lib/api";
import { 
  Cpu, 
  Database, 
  DollarSign, 
  Info, 
  Layers, 
  Zap 
} from "lucide-react";

interface Motorcycle {
  id: string;
  make: string;
  model: string;
  style: string;
  heroImageUrl: string;
  tagLine: string;
  latestPrice: number;
}

// Fallback seed data in case backend is offline
const seededMotorcycles: Motorcycle[] = [
  { id: "1", make: "Royal Enfield", model: "Himalayan 450", style: "ADVENTURE", heroImageUrl: "", tagLine: "Built for All Roads. Built for No Roads.", latestPrice: 285000 },
  { id: "2", make: "KTM", model: "Duke 390", style: "NAKED", heroImageUrl: "", tagLine: "Ready to Race", latestPrice: 311000 },
  { id: "3", make: "Triumph", model: "Scrambler 400X", style: "SCRAMBLER", heroImageUrl: "", tagLine: "Born to Explore", latestPrice: 281000 },
  { id: "4", make: "Harley-Davidson", model: "X440", style: "CRUISER", heroImageUrl: "", tagLine: "Freedom Machine", latestPrice: 239000 },
  { id: "5", make: "Triumph", model: "Speed T4", style: "NAKED", heroImageUrl: "", tagLine: "Pure Street Performance", latestPrice: 239000 },
  { id: "6", make: "KTM", model: "Duke 250", style: "NAKED", heroImageUrl: "", tagLine: "The Corner Rocket", latestPrice: 237000 },
  { id: "7", make: "Honda", model: "Hness CB350", style: "CLASSIC", heroImageUrl: "", tagLine: "Crafted by Heritage", latestPrice: 212000 },
  { id: "8", make: "Royal Enfield", model: "Classic 350", style: "CLASSIC", heroImageUrl: "", tagLine: "Timeless. Reborn.", latestPrice: 199500 },
  { id: "9", make: "Royal Enfield", model: "Hunter 350", style: "NAKED", heroImageUrl: "", tagLine: "The Everyday Rebel", latestPrice: 149000 },
  { id: "10", make: "Yamaha", model: "XSR 155", style: "CAFE_RACER", heroImageUrl: "", tagLine: "Faster Sons Heritage", latestPrice: 150000 },
];

export default function Dashboard() {
  const { data: session } = useSession();
  const [bikes, setBikes] = useState<Motorcycle[]>(seededMotorcycles);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    async function fetchMotorcycles() {
      try {
        const response = await apiClient.get("/api/v1/motorcycles");
        if (response.data && response.data.length > 0) {
          setBikes(response.data);
          setIsLive(true);
        }
      } catch (error) {
        console.log("Backend offline or error fetching. Rendering seed fallback data.", error);
        setIsLive(false);
      }
    }
    fetchMotorcycles();
  }, []);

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
            <span>Roster Size</span>
            <Layers className="h-4 w-4 text-red-500" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white tracking-tight">{bikes.length}</span>
            <span className="text-xs text-zinc-500">models tracked</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/20 p-5 hover:border-zinc-700 transition-colors">
          <div className="flex items-center justify-between text-zinc-500 text-xs font-bold uppercase tracking-wider">
            <span>Price Gate</span>
            <DollarSign className="h-4 w-4 text-red-500" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white tracking-tight">≥ ₹1.25L</span>
            <span className="text-xs text-emerald-500 font-semibold">Verified Filter</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/20 p-5 hover:border-zinc-700 transition-colors">
          <div className="flex items-center justify-between text-zinc-500 text-xs font-bold uppercase tracking-wider">
            <span>Telemetry Depth</span>
            <Cpu className="h-4 w-4 text-red-500" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white tracking-tight">70+</span>
            <span className="text-xs text-zinc-500">spec properties</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/20 p-5 hover:border-zinc-700 transition-colors">
          <div className="flex items-center justify-between text-zinc-500 text-xs font-bold uppercase tracking-wider">
            <span>Aggregator Status</span>
            <Zap className="h-4 w-4 text-red-500" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white tracking-tight">Active</span>
            <span className="text-xs text-zinc-500">cron-scraping active</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Motorcycle Table & Scraper Status */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Side: Motorcycle roster feed */}
        <div className="lg:col-span-2 rounded-2xl border border-zinc-900 bg-zinc-900/20 p-6">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-4">
            <div>
              <h2 className="text-lg font-bold text-white">Core Motorcycle Roster</h2>
              <p className="text-xs text-zinc-500 mt-0.5">High ex-showroom spec machines on the platform</p>
            </div>
            <span className="rounded-full bg-red-500/10 px-2.5 py-0.5 text-xs text-red-500 font-semibold border border-red-500/20">Class-A Roster</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-900 text-zinc-500 font-bold">
                  <th className="py-3 pr-4">Model</th>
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
                    <td className="py-3.5 px-4 vertical-align-middle">
                      <span className="rounded border border-zinc-850 bg-zinc-900/80 px-2 py-0.5 text-[10px] font-bold text-zinc-400 tracking-wider">
                        {bike.style}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-zinc-300 font-semibold">
                      {bike.latestPrice ? `₹${bike.latestPrice.toLocaleString("en-IN")}` : "N/A"}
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
