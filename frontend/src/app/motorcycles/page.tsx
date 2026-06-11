"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart } from "lucide-react";
import { apiClient } from "@/lib/api";
import Link from "next/link";

interface Motorcycle {
  id: string;
  make: string;
  model: string;
  style: string;
  heroImageUrl: string;
  isActive: boolean;
}

export default function MotorcyclesPage() {
  const { data: session } = useSession();
  const [motorcycles, setMotorcycles] = useState<Motorcycle[]>([]);
  const [garageIds, setGarageIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMotorcycles();
    if (session) {
      fetchGarage();
    }
  }, [session]);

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

  const fetchGarage = async () => {
    try {
      const res = await apiClient.get("/api/v1/garage");
      const ids = new Set(res.data.map((item: { motorcycleId: string }) => item.motorcycleId)) as Set<string>;
      setGarageIds(ids);
    } catch (error) {
      console.error("Failed to fetch garage:", error);
    }
  };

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
        await apiClient.post("/api/v1/garage", { motorcycleId });
        setGarageIds((prev) => new Set(prev).add(motorcycleId));
      }
    } catch (error) {
      console.error("Failed to toggle garage:", error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-zinc-400">Loading motorcycles...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50">
      {/* Header */}
      <header className="border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="mx-auto max-w-7xl px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Motorcycle Grid</h1>
              <p className="text-sm text-zinc-400 mt-1">Premium motorcycles ≥ ₹1.25 Lakh</p>
            </div>
            {session && (
              <Link
                href="/garage"
                className="rounded-lg bg-zinc-900 border border-zinc-800 px-4 py-2 text-sm font-semibold hover:bg-zinc-800 transition-colors"
              >
                My Garage ({garageIds.size})
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Grid */}
      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {motorcycles.map((motorcycle, index) => (
            <motion.div
              key={motorcycle.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="group border-zinc-800 bg-zinc-900/50 hover:border-zinc-700 transition-all overflow-hidden">
                <Link href={`/motorcycles/${motorcycle.id}`}>
                  <div className="aspect-video bg-zinc-950 relative overflow-hidden">
                    {motorcycle.heroImageUrl ? (
                      <img
                        src={motorcycle.heroImageUrl}
                        alt={`${motorcycle.make} ${motorcycle.model}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-700">
                        <span className="text-4xl font-bold">{motorcycle.make[0]}</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 to-transparent" />
                  </div>
                </Link>

                <CardContent className="p-4">
                  <Link href={`/motorcycles/${motorcycle.id}`}>
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-red-500 uppercase tracking-wider">
                        {motorcycle.make}
                      </div>
                      <h3 className="text-lg font-bold text-zinc-50 group-hover:text-red-500 transition-colors">
                        {motorcycle.model}
                      </h3>
                      <div className="text-xs text-zinc-500">{motorcycle.style}</div>
                    </div>
                  </Link>
                </CardContent>

                <CardFooter className="p-4 pt-0 flex items-center justify-between">
                  <Link
                    href={`/motorcycles/${motorcycle.id}`}
                    className="text-sm font-semibold text-zinc-400 hover:text-zinc-50 transition-colors"
                  >
                    View Details
                  </Link>
                  {session && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => toggleGarage(motorcycle.id)}
                      className={`h-8 w-8 ${
                        garageIds.has(motorcycle.id)
                          ? "text-red-500 hover:text-red-400"
                          : "text-zinc-500 hover:text-red-500"
                      }`}
                    >
                      <Heart
                        className={`h-4 w-4 ${
                          garageIds.has(motorcycle.id) ? "fill-current" : ""
                        }`}
                      />
                    </Button>
                  )}
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </div>

        {motorcycles.length === 0 && (
          <div className="text-center py-20">
            <p className="text-zinc-400">No motorcycles found.</p>
          </div>
        )}
      </main>
    </div>
  );
}
