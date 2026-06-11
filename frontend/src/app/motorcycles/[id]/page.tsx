"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Heart, ArrowLeft, TrendingUp, Zap, Gauge } from "lucide-react";
import { apiClient } from "@/lib/api";
import Link from "next/link";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface Motorcycle {
  id: string;
  make: string;
  model: string;
  style: string;
  heroImageUrl: string;
  isActive: boolean;
}

interface PriceHistory {
  id: string;
  motorcycleId: string;
  exShowroomPrice: number;
  onRoadPrice: number;
  city: string;
  recordedTimestamp: string;
}

interface SpecData {
  engine?: {
    capacity?: string;
    cylinders?: string;
    boreStroke?: string;
    compressionRatio?: string;
    type?: string;
    maxPower?: string;
    maxTorque?: string;
    powerToWeight?: string;
    torqueToWeight?: string;
    redlineRpm?: string;
  };
  performance?: {
    topSpeed?: string;
    zeroToSixty?: string;
    zeroToHundred?: string;
    quarterMile?: string;
    rollOn?: string;
    gearWiseSpeed?: string;
  };
  fuelSystem?: {
    type?: string;
    tankCapacity?: string;
    reserve?: string;
    mileage?: string;
    realWorldMileage?: string;
    range?: string;
  };
  transmission?: {
    gears?: string;
    ratios?: string;
    slipperClutch?: string;
    quickShifter?: string;
    assistClutch?: string;
    driveType?: string;
  };
  suspension?: {
    front?: string;
    rear?: string;
    travel?: string;
    adjustability?: string;
  };
  brakes?: {
    frontDiscSize?: string;
    rearDiscSize?: string;
    drum?: string;
    abs?: string;
    brakeBrand?: string;
  };
  tyresAndWheels?: {
    frontSize?: string;
    rearSize?: string;
    tubeless?: string;
    radial?: string;
    alloySpoke?: string;
    wheelSize?: string;
  };
  dimensions?: {
    kerbWeight?: string;
    clearance?: string;
    seatHeight?: string;
    wheelbase?: string;
    lengthWidthHeight?: string;
  };
  chassis?: {
    frameType?: string;
    swingarm?: string;
  };
  electronics?: {
    tractionControl?: string;
    ridingModes?: string;
    cruiseControl?: string;
    launchControl?: string;
    wheelieControl?: string;
  };
  lightingAndCluster?: {
    ledHeadlamp?: string;
    ledDrl?: string;
    ledIndicators?: string;
    ledTail?: string;
    clusterType?: string;
    bluetooth?: string;
    navigation?: string;
  };
  comfortAndSafety?: {
    seatType?: string;
    handlebarFootpegPos?: string;
    windProtection?: string;
    vibrations?: string;
    hazardLights?: string;
    killSwitch?: string;
  };
  ownership?: {
    serviceCostInterval?: string;
    sparePartsCost?: string;
    reliability?: string;
    resaleValue?: string;
    warranty?: string;
  };
}

interface TechnicalSpecSnapshot {
  id: string;
  motorcycleId: string;
  effectiveYear: number;
  specData: SpecData;
}

export default function MotorcycleDetailPage({ params }: { params: { id: string } }) {
  const { data: session } = useSession();
  const [motorcycle, setMotorcycle] = useState<Motorcycle | null>(null);
  const [priceHistory, setPriceHistory] = useState<PriceHistory[]>([]);
  const [specSnapshots, setSpecSnapshots] = useState<TechnicalSpecSnapshot[]>([]);
  const [inGarage, setInGarage] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMotorcycle();
    fetchPriceHistory();
    fetchSpecSnapshots();
    if (session) {
      checkGarageStatus();
    }
  }, [params.id, session]);

  const fetchMotorcycle = async () => {
    try {
      const res = await apiClient.get(`/api/v1/motorcycles/${params.id}`);
      setMotorcycle(res.data);
    } catch (error) {
      console.error("Failed to fetch motorcycle:", error);
    }
  };

  const fetchPriceHistory = async () => {
    try {
      const res = await apiClient.get(`/api/v1/motorcycles/${params.id}/price-history`);
      setPriceHistory(res.data);
    } catch (error) {
      console.error("Failed to fetch price history:", error);
    }
  };

  const fetchSpecSnapshots = async () => {
    try {
      const res = await apiClient.get(`/api/v1/motorcycles/${params.id}/specs`);
      setSpecSnapshots(res.data);
    } catch (error) {
      console.error("Failed to fetch spec snapshots:", error);
    } finally {
      setLoading(false);
    }
  };

  const checkGarageStatus = async () => {
    try {
      const res = await apiClient.get("/api/v1/garage");
      setInGarage(res.data.some((item: { motorcycleId: string }) => item.motorcycleId === params.id));
    } catch (error) {
      console.error("Failed to check garage status:", error);
    }
  };

  const toggleGarage = async () => {
    if (!session) return;

    try {
      if (inGarage) {
        await apiClient.delete(`/api/v1/garage/${params.id}`);
        setInGarage(false);
      } else {
        await apiClient.post("/api/v1/garage", { motorcycleId: params.id });
        setInGarage(true);
      }
    } catch (error) {
      console.error("Failed to toggle garage:", error);
    }
  };

  const formatPrice = (price: number) => {
    return `₹${(price / 100000).toFixed(2)} Lakh`;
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

  const latestSpecs = specSnapshots.length > 0 ? specSnapshots[specSnapshots.length - 1].specData : null;

  const renderSpecValue = (value: string | undefined, previousValue?: string) => {
    if (!value) return <span className="text-zinc-600">—</span>;
    
    const isUpgraded = previousValue && previousValue !== value;
    
    return (
      <span className={isUpgraded ? "text-emerald-400 font-semibold" : "text-zinc-300"}>
        {value}
        {isUpgraded && <span className="ml-1 text-xs text-emerald-500">(↑)</span>}
      </span>
    );
  };

  const renderSpecCategory = (title: string, icon: React.ReactNode, data?: Record<string, unknown> | null, previousData?: Record<string, unknown> | null) => {
    if (!data) return null;

    const entries = Object.entries(data).filter(([, value]) => value !== undefined && value !== null);

    if (entries.length === 0) return null;

    return (
      <AccordionItem value={title.toLowerCase().replace(/\s+/g, "-")} className="border-zinc-800">
        <AccordionTrigger className="text-zinc-200 hover:text-zinc-50">
          <div className="flex items-center gap-2">
            {icon}
            <span className="font-semibold">{title}</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="pt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {entries.map(([key, value]) => (
              <div key={key} className="flex justify-between items-start border-b border-zinc-900 pb-2">
                <span className="text-sm text-zinc-500 capitalize">
                  {key.replace(/([A-Z])/g, " $1").trim()}
                </span>
                <span className="text-sm text-right">
                  {renderSpecValue(value as string, previousData?.[key as keyof typeof previousData] as string)}
                </span>
              </div>
            ))}
          </div>
        </AccordionContent>
      </AccordionItem>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-zinc-400">Loading motorcycle details...</div>
      </div>
    );
  }

  if (!motorcycle) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-zinc-400">Motorcycle not found.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50">
      {/* Header */}
      <header className="border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="mx-auto max-w-7xl px-6 py-4">
          <div className="flex items-center justify-between">
            <Link
              href="/motorcycles"
              className="flex items-center gap-2 text-sm text-zinc-400 hover:text-zinc-50 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Grid
            </Link>
            {session && (
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleGarage}
                className={inGarage ? "text-red-500 hover:text-red-400" : "text-zinc-500 hover:text-red-500"}
              >
                <Heart className={`h-5 w-5 ${inGarage ? "fill-current" : ""}`} />
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="relative">
        <div className="aspect-video bg-zinc-950 relative overflow-hidden">
          {motorcycle.heroImageUrl ? (
            <img
              src={motorcycle.heroImageUrl}
              alt={`${motorcycle.make} ${motorcycle.model}`}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-zinc-700">
              <span className="text-8xl font-bold">{motorcycle.make[0]}</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/50 to-transparent" />
        </div>

        <div className="mx-auto max-w-7xl px-6 -mt-20 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="border-zinc-800 bg-zinc-900/80 backdrop-blur-xl">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold text-red-500 uppercase tracking-wider mb-1">
                      {motorcycle.make}
                    </div>
                    <h1 className="text-3xl font-bold text-zinc-50">{motorcycle.model}</h1>
                    <div className="text-sm text-zinc-400 mt-1">{motorcycle.style}</div>
                  </div>
                  {priceHistory.length > 0 && (
                    <div className="text-right">
                      <div className="text-sm text-zinc-500">Latest Price</div>
                      <div className="text-2xl font-bold text-red-500">
                        {formatPrice(priceHistory[priceHistory.length - 1].exShowroomPrice)}
                      </div>
                      <div className="text-xs text-zinc-500">Ex-Showroom</div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>

      {/* Telemetry Dashboard */}
      <main className="mx-auto max-w-7xl px-6 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-zinc-900 border border-zinc-800">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="market-trends">Market Trends</TabsTrigger>
            <TabsTrigger value="technical-telemetry">Technical Telemetry</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="border-zinc-800 bg-zinc-900/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold text-zinc-400 flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-red-500" />
                    Price Tracking
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-zinc-50">{priceHistory.length}</div>
                  <div className="text-xs text-zinc-500 mt-1">Price records</div>
                </CardContent>
              </Card>

              <Card className="border-zinc-800 bg-zinc-900/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold text-zinc-400 flex items-center gap-2">
                    <Zap className="h-4 w-4 text-red-500" />
                    Spec Snapshots
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-zinc-50">{specSnapshots.length}</div>
                  <div className="text-xs text-zinc-500 mt-1">Model years tracked</div>
                </CardContent>
              </Card>

              <Card className="border-zinc-800 bg-zinc-900/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold text-zinc-400 flex items-center gap-2">
                    <Gauge className="h-4 w-4 text-red-500" />
                    Data Points
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-zinc-50">70+</div>
                  <div className="text-xs text-zinc-500 mt-1">Spec categories</div>
                </CardContent>
              </Card>
            </div>

            {latestSpecs && (
              <Card className="border-zinc-800 bg-zinc-900/50">
                <CardHeader>
                  <CardTitle>Quick Specs</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {latestSpecs.engine?.maxPower && (
                      <div>
                        <div className="text-xs text-zinc-500">Max Power</div>
                        <div className="text-lg font-semibold text-zinc-50">{latestSpecs.engine.maxPower}</div>
                      </div>
                    )}
                    {latestSpecs.engine?.maxTorque && (
                      <div>
                        <div className="text-xs text-zinc-500">Max Torque</div>
                        <div className="text-lg font-semibold text-zinc-50">{latestSpecs.engine.maxTorque}</div>
                      </div>
                    )}
                    {latestSpecs.engine?.capacity && (
                      <div>
                        <div className="text-xs text-zinc-500">Capacity</div>
                        <div className="text-lg font-semibold text-zinc-50">{latestSpecs.engine.capacity}</div>
                      </div>
                    )}
                    {latestSpecs.dimensions?.kerbWeight && (
                      <div>
                        <div className="text-xs text-zinc-500">Kerb Weight</div>
                        <div className="text-lg font-semibold text-zinc-50">{latestSpecs.dimensions.kerbWeight}</div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="market-trends" className="space-y-6">
            <Card className="border-zinc-800 bg-zinc-900/50">
              <CardHeader>
                <CardTitle>Price History</CardTitle>
              </CardHeader>
              <CardContent>
                {chartData.length > 0 ? (
                  <div className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                        <XAxis dataKey="date" stroke="#71717a" />
                        <YAxis stroke="#71717a" />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#18181b",
                            border: "1px solid #27272a",
                            borderRadius: "0",
                          }}
                          itemStyle={{ color: "#fafafa" }}
                          labelStyle={{ color: "#a1a1aa" }}
                        />
                        <Area
                          dataKey="exShowroom"
                          stroke="#ef4444"
                          fill="#ef4444"
                          fillOpacity={0.3}
                          name="Ex-Showroom (Lakh)"
                        />
                        <Area
                          dataKey="onRoad"
                          stroke="#f97316"
                          fill="#f97316"
                          fillOpacity={0.2}
                          name="On-Road (Lakh)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="text-center py-20 text-zinc-500">No price history data available</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="technical-telemetry" className="space-y-6">
            <Card className="border-zinc-800 bg-zinc-900/50">
              <CardHeader>
                <CardTitle>Technical Specifications</CardTitle>
              </CardHeader>
              <CardContent>
                {latestSpecs ? (
                  <Accordion className="w-full">
                    {renderSpecCategory("Engine", <Zap className="h-4 w-4 text-red-500" />, latestSpecs.engine)}
                    {renderSpecCategory("Performance", <Gauge className="h-4 w-4 text-red-500" />, latestSpecs.performance)}
                    {renderSpecCategory("Fuel System", <TrendingUp className="h-4 w-4 text-red-500" />, latestSpecs.fuelSystem)}
                    {renderSpecCategory("Transmission", <Gauge className="h-4 w-4 text-red-500" />, latestSpecs.transmission)}
                    {renderSpecCategory("Suspension", <Zap className="h-4 w-4 text-red-500" />, latestSpecs.suspension)}
                    {renderSpecCategory("Brakes", <Gauge className="h-4 w-4 text-red-500" />, latestSpecs.brakes)}
                    {renderSpecCategory("Tyres & Wheels", <TrendingUp className="h-4 w-4 text-red-500" />, latestSpecs.tyresAndWheels)}
                    {renderSpecCategory("Dimensions", <Zap className="h-4 w-4 text-red-500" />, latestSpecs.dimensions)}
                    {renderSpecCategory("Chassis", <Gauge className="h-4 w-4 text-red-500" />, latestSpecs.chassis)}
                    {renderSpecCategory("Electronics", <TrendingUp className="h-4 w-4 text-red-500" />, latestSpecs.electronics)}
                    {renderSpecCategory("Lighting & Cluster", <Zap className="h-4 w-4 text-red-500" />, latestSpecs.lightingAndCluster)}
                    {renderSpecCategory("Comfort & Safety", <Gauge className="h-4 w-4 text-red-500" />, latestSpecs.comfortAndSafety)}
                    {renderSpecCategory("Ownership", <TrendingUp className="h-4 w-4 text-red-500" />, latestSpecs.ownership)}
                  </Accordion>
                ) : (
                  <div className="text-center py-20 text-zinc-500">No technical specifications available</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
