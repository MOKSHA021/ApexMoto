"use client";

import { useState, useEffect, useRef } from "react";
import { Search, ArrowRight, Flame, TrendingUp, Award } from "lucide-react";
import Link from "next/link";

export default function PremiumHero() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isVisible, setIsVisible] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const categories = [
    { id: "all", name: "All Bikes", color: "from-gray-500 to-gray-600" },
    { id: "retro", name: "Retro Classics", color: "from-amber-500 to-orange-600" },
    { id: "sport", name: "Sport Bikes", color: "from-red-500 to-red-600" },
    { id: "adventure", name: "Adventure", color: "from-green-500 to-emerald-600" },
    { id: "cruiser", name: "Cruisers", color: "from-purple-500 to-purple-600" },
    { id: "scrambler", name: "Scramblers", color: "from-yellow-500 to-amber-600" },
    { id: "electric", name: "Electric", color: "from-blue-500 to-cyan-600" },
  ];

  const stats = [
    { label: "Total Bikes", value: 102, icon: Flame },
    { label: "Categories", value: 9, icon: TrendingUp },
    { label: "Brands", value: 25, icon: Award },
    { label: "Comparisons", value: 5000, icon: ArrowRight },
  ];

  const StatCounter = ({ value, label, Icon }: { value: number; label: string; Icon: React.ElementType }) => {
    const [count, setCount] = useState(0);

    useEffect(() => {
      const duration = 2000;
      const steps = 60;
      const increment = value / steps;
      let current = 0;
      
      const timer = setInterval(() => {
        current += increment;
        if (current >= value) {
          setCount(value);
          clearInterval(timer);
        } else {
          setCount(Math.floor(current));
        }
      }, duration / steps);

      return () => clearInterval(timer);
    }, [value]);

    return (
      <div className="glass-dark rounded-xl p-6 text-center group hover:border-[#FF5A1F]/30 transition-all duration-300">
        <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-[#FF5A1F] to-[#FF3D00] text-white shadow-lg group-hover:scale-110 transition-transform duration-300">
          <Icon className="h-6 w-6" />
        </div>
        <div className="text-3xl font-bold text-white mb-1">{count.toLocaleString()}</div>
        <div className="text-sm text-zinc-400">{label}</div>
      </div>
    );
  };

  return (
    <div ref={heroRef} className="relative min-h-screen overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[#050505]" />
        <div className="absolute -left-[20%] -top-[10%] h-[600px] w-[600px] rounded-full bg-[#FF5A1F]/10 blur-[150px] animate-pulse" />
        <div className="absolute -right-[20%] -bottom-[10%] h-[600px] w-[600px] rounded-full bg-[#FF3D00]/10 blur-[150px] animate-pulse" style={{ animationDelay: "1s" }} />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1E1E1E_1px,transparent_1px),linear-gradient(to_bottom,#1E1E1E_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20" />
        
        {/* Animated particles */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-[#FF5A1F]/30 rounded-full animate-float"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${3 + Math.random() * 2}s`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 mx-auto max-w-7xl px-6 py-20 lg:px-8 lg:py-32">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-center">
          {/* Left Content */}
          <div className={`space-y-8 ${isVisible ? 'animate-slide-up' : 'opacity-0'}`}>
            {/* Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FF5A1F]/30 bg-[#FF5A1F]/10 px-4 py-2 text-sm font-semibold text-[#FF5A1F] backdrop-blur-sm">
              <Flame className="h-4 w-4" />
              <span>PREMIUM MOTORCYCLE COMPARISON PLATFORM</span>
            </div>

            {/* Main Heading */}
            <h1 className="text-5xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl">
              Find Your Perfect{" "}
              <span className="gradient-text">Ride</span>
            </h1>

            {/* Subheading */}
            <p className="text-lg text-zinc-400 max-w-xl leading-relaxed">
              Compare 100+ motorcycles with detailed specifications, price tracking, and premium analytics. 
              The ultimate platform for motorcycle enthusiasts.
            </p>

            {/* Search Bar */}
            <div className="relative max-w-xl">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-zinc-500" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search motorcycles by brand, model, or category..."
                className="input-premium w-full pl-12 pr-4 py-4 text-lg"
              />
              <Link
                href={`/motorcycles?search=${encodeURIComponent(searchQuery)}`}
                className="absolute inset-y-0 right-2 my-2 flex items-center px-4 rounded-lg bg-gradient-to-r from-[#FF5A1F] to-[#FF3D00] text-white font-semibold hover:shadow-glow transition-all duration-300"
              >
                <ArrowRight className="h-5 w-5" />
              </Link>
            </div>

            {/* Category Selector */}
            <div className="space-y-4">
              <p className="text-sm font-semibold text-zinc-500 uppercase tracking-wider">Browse by Category</p>
              <div className="flex flex-wrap gap-3">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/motorcycles?category=${cat.id}`}
                    className={`group relative px-5 py-2.5 rounded-lg font-medium transition-all duration-300 ${
                      selectedCategory === cat.id
                        ? "bg-gradient-to-r from-[#FF5A1F] to-[#FF3D00] text-white shadow-glow"
                        : "glass-dark text-zinc-300 hover:text-white hover:border-[#FF5A1F]/30"
                    }`}
                    onClick={() => setSelectedCategory(cat.id)}
                  >
                    <span className="relative z-10">{cat.name}</span>
                    {selectedCategory === cat.id && (
                      <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-[#FF5A1F] to-[#FF3D00] opacity-100 transition-opacity" />
                    )}
                  </Link>
                ))}
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4">
              <Link
                href="/motorcycles"
                className="btn-premium inline-flex items-center gap-2 text-white"
              >
                Explore All Bikes
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg glass-dark px-6 py-3 font-semibold text-zinc-300 hover:text-white hover:border-[#FF5A1F]/30 transition-all duration-300"
              >
                Go to Dashboard
              </Link>
            </div>
          </div>

          {/* Right Content - Featured Bike */}
          <div className={`relative ${isVisible ? 'animate-slide-in-right' : 'opacity-0'}`}>
            <div className="relative rounded-2xl glass-dark p-8 shadow-premium">
              {/* Featured Badge */}
              <div className="absolute -top-3 -right-3">
                <div className="badge-gold flex items-center gap-2 px-4 py-2">
                  <Award className="h-4 w-4" />
                  <span>Featured</span>
                </div>
              </div>

              {/* Bike Image Placeholder */}
              <div className="relative h-64 rounded-xl bg-gradient-to-br from-[#0A0A0A] to-[#111111] mb-6 overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-6xl mb-2">🏍️</div>
                    <p className="text-zinc-500 text-sm">Featured Bike Image</p>
                  </div>
                </div>
                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-[#FF5A1F]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>

              {/* Bike Details */}
              <div className="space-y-4">
                <div>
                  <h3 className="text-2xl font-bold text-white mb-1">KTM Duke 390</h3>
                  <p className="text-zinc-400">The Ultimate Naked Machine</p>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-3 rounded-lg bg-[#0A0A0A] border border-[#1E1E1E]">
                    <div className="text-xl font-bold text-[#FF5A1F]">45 PS</div>
                    <div className="text-xs text-zinc-500">Power</div>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-[#0A0A0A] border border-[#1E1E1E]">
                    <div className="text-xl font-bold text-[#FF5A1F]">39 Nm</div>
                    <div className="text-xs text-zinc-500">Torque</div>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-[#0A0A0A] border border-[#1E1E1E]">
                    <div className="text-xl font-bold text-[#FF5A1F]">₹3.11L</div>
                    <div className="text-xs text-zinc-500">Price</div>
                  </div>
                </div>

                {/* View Details Button */}
                <Link
                  href="/motorcycles/ktm-duke-390"
                  className="w-full btn-premium inline-flex items-center justify-center gap-2 text-white"
                >
                  View Details
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Premium Statistics */}
        <div className="mt-20 grid grid-cols-2 gap-4 md:grid-cols-4">
          {stats.map((stat) => (
            <StatCounter key={stat.label} {...stat} Icon={stat.icon} />
          ))}
        </div>
      </div>
    </div>
  );
}
