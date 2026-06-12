"use client";

import Link from "next/link";
import { Heart, ArrowRight, Zap, Gauge, Fuel, Weight } from "lucide-react";
import { useState, useEffect } from "react";

interface PremiumBikeCardProps {
  id: string;
  make: string;
  model: string;
  style: string;
  heroImageUrl: string;
  tagLine: string;
  basePrice: number;
  maxPowerPs: number;
  maxTorqueNm: number;
  mileageKmpl: number;
  kerbWeightKg: number;
  category: string;
  isFeatured?: boolean;
  isEditorChoice?: boolean;
  isLiked?: boolean;
  onLikeToggle?: (id: string) => void;
}

export default function PremiumBikeCard({
  id,
  make,
  model,
  heroImageUrl,
  tagLine,
  basePrice,
  maxPowerPs,
  maxTorqueNm,
  mileageKmpl,
  kerbWeightKg,
  category,
  isFeatured = false,
  isEditorChoice = false,
  isLiked = false,
  onLikeToggle,
}: PremiumBikeCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [localLiked, setLocalLiked] = useState(isLiked);

  useEffect(() => {
    setLocalLiked(isLiked);
  }, [isLiked]);

  const formatPrice = (price: number) => {
    return `₹${(price / 100000).toFixed(2)}L`;
  };

  const getCategoryColor = (cat: string) => {
    const colors: Record<string, string> = {
      RETRO_CLASSIC: "from-amber-500 to-orange-600",
      SPORT: "from-red-500 to-red-600",
      NAKED: "from-blue-500 to-blue-600",
      ADVENTURE: "from-green-500 to-emerald-600",
      CRUISER: "from-purple-500 to-purple-600",
      SCRAMBLER: "from-yellow-500 to-amber-600",
      ELECTRIC: "from-cyan-500 to-cyan-600",
      SUPERBIKE: "from-pink-500 to-rose-600",
      CAFE_RACER: "from-orange-500 to-red-600",
      NEO_RETRO: "from-teal-500 to-teal-600",
      POWER_CRUISER: "from-violet-500 to-purple-600",
      SPORT_TOURER: "from-indigo-500 to-indigo-600",
      PREMIUM_COMMUTER: "from-slate-500 to-slate-600",
    };
    return colors[cat] || "from-gray-500 to-gray-600";
  };

  return (
    <Link
      href={`/motorcycles/${id}`}
      className="group relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative overflow-hidden rounded-2xl glass-dark border border-white/5 transition-all duration-500 hover:border-[#FF5A1F]/30 hover:shadow-premium-hover hover:-translate-y-2">
        {/* Featured Badge */}
        {isFeatured && (
          <div className="absolute top-4 left-4 z-20">
            <div className="badge-gold flex items-center gap-1.5 px-3 py-1.5 shadow-lg">
              <Zap className="h-3.5 w-3.5" />
              <span className="text-xs font-bold">Featured</span>
            </div>
          </div>
        )}

        {/* Editor's Choice Badge */}
        {isEditorChoice && (
          <div className="absolute top-4 right-4 z-20">
            <div className="bg-gradient-to-r from-[#FF5A1F] to-[#FF3D00] text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-lg">
              Editor&apos;s Choice
            </div>
          </div>
        )}

        {/* Like Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            setLocalLiked(!localLiked);
            if (onLikeToggle) {
              onLikeToggle(id);
            }
          }}
          className="absolute top-4 right-4 z-20 p-2 rounded-full glass-dark hover:bg-white/10 transition-colors"
          style={{ right: isEditorChoice ? 'auto' : '1rem', left: isEditorChoice ? '1rem' : 'auto' }}
        >
          <Heart
            className={`h-4 w-4 transition-colors ${
              localLiked ? "fill-[#FF5A1F] text-[#FF5A1F]" : "text-zinc-400"
            }`}
          />
        </button>

        {/* Bike Image */}
        <div className="relative h-64 overflow-hidden bg-gradient-to-br from-[#0A0A0A] to-[#111111]">
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent z-10" />
          <img
            src={heroImageUrl}
            alt={`${make} ${model}`}
            className={`w-full h-full object-cover transition-transform duration-700 ${
              isHovered ? "scale-110" : "scale-100"
            }`}
          />
          
          {/* Category Badge */}
          <div className="absolute bottom-4 left-4 z-20">
            <div
              className={`bg-gradient-to-r ${getCategoryColor(category)} text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-lg`}
            >
              {category.replace(/_/g, ' ')}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Make & Model */}
          <div>
            <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">{make}</p>
            <h3 className="text-xl font-bold text-white group-hover:text-[#FF5A1F] transition-colors">
              {model}
            </h3>
            <p className="text-sm text-zinc-400 mt-1 line-clamp-1">{tagLine}</p>
          </div>

          {/* Premium Divider */}
          <div className="premium-divider" />

          {/* Quick Stats */}
          <div className="grid grid-cols-4 gap-3">
            <div className="text-center p-2 rounded-lg bg-[#0A0A0A] border border-[#1E1E1E] group-hover:border-[#FF5A1F]/20 transition-colors">
              <div className="flex items-center justify-center mb-1">
                <Zap className="h-3 w-3 text-[#FF5A1F]" />
              </div>
              <div className="text-sm font-bold text-white">{maxPowerPs}</div>
              <div className="text-[10px] text-zinc-500">PS</div>
            </div>
            <div className="text-center p-2 rounded-lg bg-[#0A0A0A] border border-[#1E1E1E] group-hover:border-[#FF5A1F]/20 transition-colors">
              <div className="flex items-center justify-center mb-1">
                <Gauge className="h-3 w-3 text-[#FF5A1F]" />
              </div>
              <div className="text-sm font-bold text-white">{maxTorqueNm}</div>
              <div className="text-[10px] text-zinc-500">Nm</div>
            </div>
            <div className="text-center p-2 rounded-lg bg-[#0A0A0A] border border-[#1E1E1E] group-hover:border-[#FF5A1F]/20 transition-colors">
              <div className="flex items-center justify-center mb-1">
                <Fuel className="h-3 w-3 text-[#FF5A1F]" />
              </div>
              <div className="text-sm font-bold text-white">{mileageKmpl}</div>
              <div className="text-[10px] text-zinc-500">kmpl</div>
            </div>
            <div className="text-center p-2 rounded-lg bg-[#0A0A0A] border border-[#1E1E1E] group-hover:border-[#FF5A1F]/20 transition-colors">
              <div className="flex items-center justify-center mb-1">
                <Weight className="h-3 w-3 text-[#FF5A1F]" />
              </div>
              <div className="text-sm font-bold text-white">{kerbWeightKg}</div>
              <div className="text-[10px] text-zinc-500">kg</div>
            </div>
          </div>

          {/* Price & CTA */}
          <div className="flex items-center justify-between pt-2">
            <div>
              <p className="text-xs text-zinc-500">Starting at</p>
              <p className="text-2xl font-bold text-white">{formatPrice(basePrice)}</p>
            </div>
            <div className="flex items-center gap-2 text-[#FF5A1F] group-hover:translate-x-1 transition-transform duration-300">
              <span className="text-sm font-semibold">View Details</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </div>
        </div>

        {/* Hover Glow Effect */}
        <div
          className={`absolute inset-0 bg-gradient-to-br from-[#FF5A1F]/5 to-[#FF3D00]/5 opacity-0 transition-opacity duration-500 ${
            isHovered ? "opacity-100" : "opacity-0"
          } pointer-events-none`}
        />
      </div>
    </Link>
  );
}
