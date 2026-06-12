"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Home, Bike, Scale, Trophy, User, Heart } from "lucide-react";
import { useSession } from "next-auth/react";

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { data: session } = useSession();

  const navItems = [
    { href: "/", icon: Home, label: "Home" },
    { href: "/motorcycles", icon: Bike, label: "Bikes" },
    { href: "/compare", icon: Scale, label: "Compare" },
    { href: "/rankings", icon: Trophy, label: "Rankings" },
    { href: session ? "/garage" : "/login", icon: session ? Heart : User, label: session ? "Garage" : "Profile" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 glass-dark border-t border-white/5 md:hidden">
      <div className="flex items-center justify-around px-2 py-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all"
            >
              <div
                className={`flex items-center justify-center w-10 h-10 rounded-xl transition-all ${
                  isActive
                    ? "bg-gradient-to-br from-[#FF5A1F] to-[#FF3D00] text-white shadow-glow"
                    : "text-zinc-500 hover:text-white"
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <span
                className={`text-[10px] font-medium transition-colors ${
                  isActive ? "text-[#FF5A1F]" : "text-zinc-500"
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
