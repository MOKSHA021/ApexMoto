"use client";

import { useSession } from "next-auth/react";
import { Bell, Search, User } from "lucide-react";

export function Navbar() {
  const { data: session } = useSession();

  return (
    <header className="sticky top-0 z-10 flex h-16 w-full items-center justify-between border-b border-zinc-900 bg-zinc-950/80 px-6 backdrop-blur-md">
      <div className="flex flex-1 items-center gap-4">
        <div className="relative w-full max-w-xs md:max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            placeholder="Search telemetry or specs..."
            className="w-full rounded-lg border border-zinc-800 bg-zinc-900/50 py-1.5 pl-10 pr-4 text-sm text-zinc-200 placeholder-zinc-500 outline-none transition-colors focus:border-red-500/50 focus:bg-zinc-900"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 text-zinc-400 hover:bg-zinc-900 hover:text-zinc-50 transition-colors">
          <Bell className="h-4 w-4" />
          <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-red-500"></span>
        </button>

        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-zinc-800 flex items-center justify-center border border-zinc-700 text-zinc-300">
            <User className="h-4 w-4" />
          </div>
          {session?.user && (
            <span className="hidden md:inline text-xs font-semibold text-zinc-400 tracking-wide uppercase px-1 border border-zinc-800 rounded bg-zinc-900/40">
              {session.user.role || "USER"}
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
