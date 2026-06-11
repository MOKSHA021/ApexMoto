"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { ArrowRight, Flame, Heart, LineChart, ShieldCheck } from "lucide-react";

export default function Home() {
  const { data: session } = useSession();

  return (
    <div className="relative min-h-screen bg-zinc-950 text-zinc-50 overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute inset-0 z-0">
        <div className="absolute -left-[10%] -top-[10%] h-[500px] w-[500px] rounded-full bg-red-950/20 blur-[120px]" />
        <div className="absolute -right-[10%] -bottom-[10%] h-[500px] w-[500px] rounded-full bg-zinc-900/40 blur-[120px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#18181b_1px,transparent_1px),linear-gradient(to_bottom,#18181b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-30" />
      </div>

      {/* Header / Navbar */}
      <header className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between border-b border-zinc-900">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-600 text-white font-bold">
              A
            </div>
            <span className="font-bold tracking-wider text-zinc-50 font-sans text-md uppercase">ApexMoto</span>
          </div>

          <div className="flex items-center gap-4">
            {session ? (
              <Link
                href="/dashboard"
                className="group flex items-center gap-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-200 hover:text-zinc-50 px-4 py-1.5 text-sm font-semibold transition-colors"
              >
                Go to Dashboard
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-semibold text-zinc-400 hover:text-zinc-50 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="rounded-lg bg-red-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.2)] hover:shadow-[0_0_20px_rgba(239,68,68,0.4)] transition-all"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 mx-auto max-w-7xl px-6 py-20 lg:px-8 lg:py-32">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            {/* Price Gate Badge */}
            <div className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-3.5 py-1 text-xs font-semibold text-red-500 backdrop-blur-sm">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>THE APEX GATE: CLASS-A ENGINES ONLY (≥ ₹1.25 LAKH)</span>
            </div>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl font-sans">
              Indian Motorcycle <br />
              <span className="bg-gradient-to-r from-red-500 via-orange-500 to-red-600 bg-clip-text text-transparent">
                Telemetry & Analytics
              </span>
            </h1>

            <p className="mt-6 text-base text-zinc-400 sm:text-lg max-w-xl leading-relaxed">
              Track price developments, compare multi-year spec changes with deep telemetry, and manage your custom garage. Strictly monitoring elite motorcycles of high ex-showroom pricing.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                href={session ? "/dashboard" : "/login"}
                className="group inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-bold text-white hover:bg-red-500 shadow-[0_0_20px_rgba(239,68,68,0.3)] transition-all hover:scale-[1.02]"
              >
                Access Dashboard
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="#features"
                className="inline-flex items-center rounded-xl bg-zinc-900 border border-zinc-800 px-6 py-3 text-sm font-bold text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
              >
                Learn More
              </Link>
            </div>
          </div>

          {/* Visual Showcase Card */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 backdrop-blur-xl shadow-2xl">
              <div className="absolute right-4 top-4 h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
              <div className="absolute right-4 top-4 h-2 w-2 rounded-full bg-emerald-500" />
              
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-4">
                <span className="text-xs font-bold tracking-widest text-zinc-500 uppercase">Live Telemetry Feed</span>
                <span className="text-xs text-red-500 font-semibold font-mono">10 active units</span>
              </div>

              {/* Fake specs visualization */}
              <div className="space-y-4 font-mono text-xs text-zinc-400">
                <div className="rounded bg-zinc-950/80 p-3 border border-zinc-900">
                  <div className="flex justify-between text-zinc-300 font-bold mb-1">
                    <span>KTM Duke 390</span>
                    <span className="text-red-500">₹3,11,000</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1 text-[11px] text-zinc-500">
                    <span>Power: 45 PS</span>
                    <span>Torque: 39 Nm</span>
                  </div>
                </div>

                <div className="rounded bg-zinc-950/80 p-3 border border-zinc-900">
                  <div className="flex justify-between text-zinc-300 font-bold mb-1">
                    <span>Royal Enfield Himalayan 450</span>
                    <span className="text-red-500">₹2,85,000</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1 text-[11px] text-zinc-500">
                    <span>Power: 40 PS</span>
                    <span>Torque: 40 Nm</span>
                  </div>
                </div>

                <div className="rounded bg-zinc-950/80 p-3 border border-zinc-900">
                  <div className="flex justify-between text-zinc-300 font-bold mb-1">
                    <span>Triumph Speed 400</span>
                    <span className="text-red-500">₹2,33,000</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1 text-[11px] text-zinc-500">
                    <span>Power: 40 PS</span>
                    <span>Torque: 37.5 Nm</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Features Grid */}
      <section id="features" className="relative z-10 border-t border-zinc-900 bg-zinc-950/50 py-24 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-base font-bold tracking-widest text-red-500 uppercase">Core Architecture</h2>
            <p className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl font-sans">
              Engineered for Motorcycle Devotees
            </p>
          </div>

          <div className="mx-auto mt-16 max-w-5xl sm:mt-20 lg:mt-24">
            <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-3">
              <div className="flex flex-col items-start rounded-2xl border border-zinc-900 bg-zinc-900/20 p-6 hover:border-zinc-800 transition-colors">
                <div className="rounded-lg bg-red-500/10 p-2 text-red-500">
                  <Flame className="h-6 w-6" />
                </div>
                <dt className="mt-4 font-bold text-zinc-200">Price Development Tracker</dt>
                <dd className="mt-2 text-sm text-zinc-400 leading-relaxed">
                  Scrapes pricing dynamically to plot ex-showroom and local on-road trends in key metro cities.
                </dd>
              </div>

              <div className="flex flex-col items-start rounded-2xl border border-zinc-900 bg-zinc-900/20 p-6 hover:border-zinc-800 transition-colors">
                <div className="rounded-lg bg-red-500/10 p-2 text-red-500">
                  <LineChart className="h-6 w-6" />
                </div>
                <dt className="mt-4 font-bold text-zinc-200">70+ Point Specification Telemetry</dt>
                <dd className="mt-2 text-sm text-zinc-400 leading-relaxed">
                  Compares annual updates. Filtered across dimensions: engine, dimensions, braking, safety, and electrical.
                </dd>
              </div>

              <div className="flex flex-col items-start rounded-2xl border border-zinc-900 bg-zinc-900/20 p-6 hover:border-zinc-800 transition-colors">
                <div className="rounded-lg bg-red-500/10 p-2 text-red-500">
                  <Heart className="h-6 w-6" />
                </div>
                <dt className="mt-4 font-bold text-zinc-200">Personal Garage Manager</dt>
                <dd className="mt-2 text-sm text-zinc-400 leading-relaxed">
                  Pin your favorite machinery to your profile and analyze composite garage performance and telemetry.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-zinc-900 bg-zinc-950 py-8 text-center text-xs text-zinc-600">
        <p>© 2026 ApexMoto. All rights reserved. Class-A India Motorcycle Telemetry Engine.</p>
      </footer>
    </div>
  );
}
