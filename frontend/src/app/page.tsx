"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { ArrowRight, Flame, Heart, LineChart, Menu, X } from "lucide-react";
import PremiumHero from "@/components/PremiumHero";
import { useState } from "react";

export default function Home() {
  const { data: session } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-50">
      {/* Premium Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 glass-dark border-b border-white/5">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex h-20 items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF5A1F] to-[#FF3D00] text-white font-bold text-lg shadow-glow">
                A
              </div>
              <span className="font-bold tracking-wider text-white text-xl uppercase">ApexMoto</span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-8">
              <Link href="/motorcycles" className="text-sm font-semibold text-zinc-300 hover:text-white transition-colors">
                Motorcycles
              </Link>
              <Link href="/compare" className="text-sm font-semibold text-zinc-300 hover:text-white transition-colors">
                Compare
              </Link>
              <Link href="/rankings" className="text-sm font-semibold text-zinc-300 hover:text-white transition-colors">
                Rankings
              </Link>
              <Link href="/garage" className="text-sm font-semibold text-zinc-300 hover:text-white transition-colors">
                Garage
              </Link>
            </nav>

            {/* Auth Buttons */}
            <div className="hidden md:flex items-center gap-4">
              {session ? (
                <Link
                  href="/dashboard"
                  className="group flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#FF5A1F] to-[#FF3D00] px-5 py-2.5 text-sm font-semibold text-white shadow-glow hover:shadow-glow-strong transition-all duration-300"
                >
                  Dashboard
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="text-sm font-semibold text-zinc-400 hover:text-white transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    className="btn-premium px-5 py-2.5 text-sm font-semibold text-white"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg glass-dark text-zinc-300 hover:text-white transition-colors"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden glass-dark border-t border-white/5">
            <div className="mx-auto max-w-7xl px-6 py-4 space-y-4">
              <Link href="/motorcycles" className="block text-sm font-semibold text-zinc-300 hover:text-white transition-colors py-2">
                Motorcycles
              </Link>
              <Link href="/compare" className="block text-sm font-semibold text-zinc-300 hover:text-white transition-colors py-2">
                Compare
              </Link>
              <Link href="/rankings" className="block text-sm font-semibold text-zinc-300 hover:text-white transition-colors py-2">
                Rankings
              </Link>
              <Link href="/garage" className="block text-sm font-semibold text-zinc-300 hover:text-white transition-colors py-2">
                Garage
              </Link>
              <div className="pt-4 border-t border-white/5 flex flex-col gap-3">
                {session ? (
                  <Link
                    href="/dashboard"
                    className="btn-premium inline-flex items-center justify-center gap-2 text-white"
                  >
                    Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="text-sm font-semibold text-zinc-400 hover:text-white transition-colors text-center py-2"
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/register"
                      className="btn-premium inline-flex items-center justify-center text-white"
                    >
                      Register
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Premium Hero Section */}
      <PremiumHero />

      {/* Premium Features Section */}
      <section className="premium-section py-24 relative">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-16 reveal">
            <h2 className="text-base font-bold tracking-widest text-[#FF5A1F] uppercase mb-4">Premium Features</h2>
            <p className="text-4xl font-bold tracking-tight text-white">
              Engineered for <span className="gradient-text">Motorcycle Enthusiasts</span>
            </p>
          </div>

          <div className="grid max-w-xl grid-cols-1 gap-8 lg:max-w-none lg:grid-cols-3">
            <div className="premium-card group">
              <div className="rounded-lg bg-gradient-to-br from-[#FF5A1F]/20 to-[#FF3D00]/20 p-3 text-[#FF5A1F] mb-4 group-hover:scale-110 transition-transform duration-300">
                <Flame className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Price Development Tracker</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Track ex-showroom and on-road price trends across major cities with dynamic scraping and historical analytics.
              </p>
            </div>

            <div className="premium-card group">
              <div className="rounded-lg bg-gradient-to-br from-[#FF5A1F]/20 to-[#FF3D00]/20 p-3 text-[#FF5A1F] mb-4 group-hover:scale-110 transition-transform duration-300">
                <LineChart className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">70+ Point Specification Telemetry</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Compare annual updates across engine, dimensions, braking, safety, and electrical specifications with deep analytics.
              </p>
            </div>

            <div className="premium-card group">
              <div className="rounded-lg bg-gradient-to-br from-[#FF5A1F]/20 to-[#FF3D00]/20 p-3 text-[#FF5A1F] mb-4 group-hover:scale-110 transition-transform duration-300">
                <Heart className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Personal Garage Manager</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Build your dream garage, analyze composite performance, and track your favorite motorcycles with premium tools.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Premium Footer */}
      <footer className="border-t border-white/5 bg-[#050505] py-12">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#FF5A1F] to-[#FF3D00] text-white font-bold">
                  A
                </div>
                <span className="font-bold tracking-wider text-white uppercase">ApexMoto</span>
              </div>
              <p className="text-sm text-zinc-500">
                Premium motorcycle comparison platform for enthusiasts.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold text-white mb-4">Explore</h4>
              <ul className="space-y-2 text-sm text-zinc-400">
                <li><Link href="/motorcycles" className="hover:text-white transition-colors">Motorcycles</Link></li>
                <li><Link href="/compare" className="hover:text-white transition-colors">Compare</Link></li>
                <li><Link href="/rankings" className="hover:text-white transition-colors">Rankings</Link></li>
                <li><Link href="/garage" className="hover:text-white transition-colors">Garage</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-4">Categories</h4>
              <ul className="space-y-2 text-sm text-zinc-400">
                <li><Link href="/motorcycles?category=retro" className="hover:text-white transition-colors">Retro Classics</Link></li>
                <li><Link href="/motorcycles?category=sport" className="hover:text-white transition-colors">Sport Bikes</Link></li>
                <li><Link href="/motorcycles?category=adventure" className="hover:text-white transition-colors">Adventure</Link></li>
                <li><Link href="/motorcycles?category=electric" className="hover:text-white transition-colors">Electric</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-white mb-4">Account</h4>
              <ul className="space-y-2 text-sm text-zinc-400">
                {session ? (
                  <>
                    <li><Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link></li>
                    <li><Link href="/garage" className="hover:text-white transition-colors">My Garage</Link></li>
                  </>
                ) : (
                  <>
                    <li><Link href="/login" className="hover:text-white transition-colors">Sign In</Link></li>
                    <li><Link href="/register" className="hover:text-white transition-colors">Register</Link></li>
                  </>
                )}
              </ul>
            </div>
          </div>

          <div className="border-t border-white/5 pt-8 text-center text-sm text-zinc-600">
            <p>© 2026 ApexMoto. All rights reserved. Premium Motorcycle Comparison Platform.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
