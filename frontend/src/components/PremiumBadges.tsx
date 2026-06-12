import { Award, Star, Flame, Zap } from "lucide-react";

interface PremiumBadgeProps {
  type: "featured" | "editor-choice" | "bike-of-week" | "top-rated" | "most-reliable" | "best-performance";
  size?: "sm" | "md" | "lg";
}

export default function PremiumBadge({ type, size = "md" }: PremiumBadgeProps) {
  const badges = {
    featured: {
      icon: Zap,
      text: "Featured",
      className: "from-[#FF5A1F] to-[#FF3D00]",
    },
    "editor-choice": {
      icon: Star,
      text: "Editor's Choice",
      className: "from-purple-500 to-purple-600",
    },
    "bike-of-week": {
      icon: Flame,
      text: "Bike of the Week",
      className: "from-amber-500 to-orange-600",
    },
    "top-rated": {
      icon: Star,
      text: "Top Rated",
      className: "from-yellow-500 to-yellow-600",
    },
    "most-reliable": {
      icon: Award,
      text: "Most Reliable",
      className: "from-green-500 to-emerald-600",
    },
    "best-performance": {
      icon: Zap,
      text: "Best Performance",
      className: "from-red-500 to-red-600",
    },
  };

  const badge = badges[type];
  const Icon = badge.icon;

  const sizes = {
    sm: "px-2 py-1 text-xs",
    md: "px-3 py-1.5 text-sm",
    lg: "px-4 py-2 text-base",
  };

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r ${badge.className} ${sizes[size]} text-white font-semibold shadow-lg`}
    >
      <Icon className="h-3.5 w-3.5" />
      <span>{badge.text}</span>
    </div>
  );
}
