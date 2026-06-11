"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, Trash2, ArrowLeft } from "lucide-react";
import { apiClient } from "@/lib/api";
import Link from "next/link";

interface GarageItem {
  id: string;
  motorcycleId: string;
  addedAt: string;
  motorcycle: {
    id: string;
    make: string;
    model: string;
    style: string;
    heroImageUrl: string;
  };
}

export default function GaragePage() {
  const { status } = useSession();
  const router = useRouter();
  const [garageItems, setGarageItems] = useState<GarageItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated") {
      fetchGarage();
    }
  }, [status, router]);

  const fetchGarage = async () => {
    try {
      const res = await apiClient.get("/api/v1/garage");
      setGarageItems(res.data);
    } catch (error) {
      console.error("Failed to fetch garage:", error);
    } finally {
      setLoading(false);
    }
  };

  const removeFromGarage = async (motorcycleId: string) => {
    try {
      await apiClient.delete(`/api/v1/garage/${motorcycleId}`);
      setGarageItems((prev) => prev.filter((item) => item.motorcycleId !== motorcycleId));
    } catch (error) {
      console.error("Failed to remove from garage:", error);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-zinc-400">Loading garage...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50">
      {/* Header */}
      <header className="border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="mx-auto max-w-7xl px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link
                href="/motorcycles"
                className="flex items-center gap-2 text-sm text-zinc-400 hover:text-zinc-50 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Grid
              </Link>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">My Garage</h1>
                <p className="text-sm text-zinc-400 mt-1">
                  {garageItems.length} {garageItems.length === 1 ? "motorcycle" : "motorcycles"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Grid */}
      <main className="mx-auto max-w-7xl px-6 py-8">
        {garageItems.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {garageItems.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="group border-zinc-800 bg-zinc-900/50 hover:border-zinc-700 transition-all overflow-hidden">
                  <Link href={`/motorcycles/${item.motorcycle.id}`}>
                    <div className="aspect-video bg-zinc-950 relative overflow-hidden">
                      {item.motorcycle.heroImageUrl ? (
                        <img
                          src={item.motorcycle.heroImageUrl}
                          alt={`${item.motorcycle.make} ${item.motorcycle.model}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-zinc-700">
                          <span className="text-4xl font-bold">{item.motorcycle.make[0]}</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 to-transparent" />
                      <div className="absolute top-2 right-2">
                        <div className="flex items-center gap-1 rounded-full bg-red-500/20 px-2 py-1 text-xs font-semibold text-red-500 backdrop-blur-sm">
                          <Heart className="h-3 w-3 fill-current" />
                          <span>In Garage</span>
                        </div>
                      </div>
                    </div>
                  </Link>

                  <CardContent className="p-4">
                    <Link href={`/motorcycles/${item.motorcycle.id}`}>
                      <div className="space-y-1">
                        <div className="text-xs font-semibold text-red-500 uppercase tracking-wider">
                          {item.motorcycle.make}
                        </div>
                        <h3 className="text-lg font-bold text-zinc-50 group-hover:text-red-500 transition-colors">
                          {item.motorcycle.model}
                        </h3>
                        <div className="text-xs text-zinc-500">{item.motorcycle.style}</div>
                      </div>
                    </Link>
                    <div className="mt-3 text-xs text-zinc-600">
                      Added {new Date(item.addedAt).toLocaleDateString()}
                    </div>
                  </CardContent>

                  <CardFooter className="p-4 pt-0 flex items-center justify-between">
                    <Link
                      href={`/motorcycles/${item.motorcycle.id}`}
                      className="text-sm font-semibold text-zinc-400 hover:text-zinc-50 transition-colors"
                    >
                      View Details
                    </Link>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFromGarage(item.motorcycleId)}
                      className="h-8 w-8 text-zinc-500 hover:text-red-500 hover:bg-red-500/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-zinc-900">
              <Heart className="h-10 w-10 text-zinc-700" />
            </div>
            <h3 className="text-xl font-semibold text-zinc-50 mb-2">Your garage is empty</h3>
            <p className="text-zinc-400 mb-6">Start adding motorcycles to track and compare</p>
            <Link
              href="/motorcycles"
              className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500 transition-colors"
            >
              Browse Motorcycles
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
