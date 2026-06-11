"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Heart, 
  LineChart, 
  Search, 
  LogOut
} from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/motorcycles", label: "Browse Specs", icon: Search },
  { href: "/garage", label: "My Garage", icon: Heart },
  { href: "/analytics", label: "Analytics & Upgrades", icon: LineChart },
];

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <aside className="fixed inset-y-0 left-0 z-20 flex w-64 flex-col border-r border-zinc-800 bg-zinc-950 px-4 py-6 text-zinc-400">
      {/* Brand logo */}
      <div className="mb-8 flex items-center gap-2.5 px-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-600 text-white font-bold text-lg">
          A
        </div>
        <div className="flex flex-col">
          <span className="font-bold tracking-wider text-zinc-50 font-sans text-md uppercase leading-none">ApexMoto</span>
          <span className="text-[10px] text-red-500 font-medium tracking-widest uppercase mt-0.5">Telemetry</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200",
                isActive 
                  ? "bg-red-500/10 text-red-500 border border-red-500/20" 
                  : "hover:bg-zinc-900 hover:text-zinc-50 border border-transparent"
              )}
            >
              <Icon className={cn("h-4 w-4 shrink-0 transition-transform group-hover:scale-110 duration-200", isActive ? "text-red-500" : "text-zinc-400 group-hover:text-zinc-50")} />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Profile Info */}
      {session?.user && (
        <div className="mt-auto border-t border-zinc-900 pt-4 px-2 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-zinc-800 flex items-center justify-center font-bold text-zinc-300 border border-zinc-700">
              {session.user.displayName ? session.user.displayName[0].toUpperCase() : "U"}
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-medium text-zinc-200 truncate leading-tight">
                {session.user.displayName || "User"}
              </span>
              <span className="text-[11px] text-zinc-500 truncate mt-0.5">
                {session.user.email}
              </span>
            </div>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="flex w-full items-center gap-3 rounded-lg border border-zinc-900 bg-zinc-900/50 hover:bg-zinc-900 text-zinc-400 hover:text-zinc-50 px-3 py-2 text-sm font-medium transition-colors"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </aside>
  );
}
