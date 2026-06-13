"use client";

import Link from "next/link";
import { Heart, ArrowRight, Zap, Gauge, Fuel, Weight } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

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

  // 3D Tilt Logic
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 30 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 30 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);
  const glareX = useTransform(mouseXSpring, [-0.5, 0.5], ["100%", "0%"]);
  const glareY = useTransform(mouseYSpring, [-0.5, 0.5], ["100%", "0%"]);

  useEffect(() => {
    setLocalLiked(isLiked);
  }, [isLiked]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    x.set(mouseX / width - 0.5);
    y.set(mouseY / height - 0.5);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };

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
    <Link href={`/motorcycles/${id}`} className="group block perspective-[1000px]">
      <motion.div
        className="relative overflow-hidden rounded-2xl glass-dark border border-white/5 transition-colors duration-500 hover:border-[#FF5A1F]/30"
        onMouseEnter={() => setIsHovered(true)}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
      >
        {/* Dynamic Glare Effect */}
        <motion.div
          className="absolute inset-0 z-30 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background: "radial-gradient(circle at center, rgba(255,255,255,0.1) 0%, transparent 60%)",
            left: glareX,
            top: glareY,
            transform: "translate(-50%, -50%)",
            width: "200%",
            height: "200%",
          }}
        />

        {/* Featured Badge */}
        {isFeatured && (
          <div className="absolute top-4 left-4 z-20" style={{ transform: "translateZ(30px)" }}>
            <div className="badge-gold flex items-center gap-1.5 px-3 py-1.5 shadow-lg">
              <Zap className="h-3.5 w-3.5" />
              <span className="text-xs font-bold">Featured</span>
            </div>
          </div>
        )}

        {/* Editor's Choice Badge */}
        {isEditorChoice && (
          <div className="absolute top-4 right-4 z-20" style={{ transform: "translateZ(30px)" }}>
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
          style={{ 
            right: isEditorChoice ? 'auto' : '1rem', 
            left: isEditorChoice ? '1rem' : 'auto',
            transform: "translateZ(40px)"
          }}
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
            style={{ transform: "translateZ(20px) scale(1.05)" }}
          />
          
          {/* Category Badge */}
          <div className="absolute bottom-4 left-4 z-20" style={{ transform: "translateZ(30px)" }}>
            <div
              className={`bg-gradient-to-r ${getCategoryColor(category)} text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-lg`}
            >
              {category.replace(/_/g, ' ')}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 relative z-20 bg-[#050505]/50 backdrop-blur-sm" style={{ transform: "translateZ(10px)" }}>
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

        {/* Outer Glow Effect */}
        <div
          className={`absolute inset-0 bg-gradient-to-br from-[#FF5A1F]/5 to-[#FF3D00]/5 opacity-0 transition-opacity duration-500 ${
            isHovered ? "opacity-100" : "opacity-0"
          } pointer-events-none`}
        />
      </motion.div>
    </Link>
  );
}
