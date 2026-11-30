import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sprout, Globe, Menu, X, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DownloadProjectZipButton } from '@/components/shared/DownloadProjectZipButton';
import { useApp } from '@/store/AppContext';
import { SCHEDULED_LANGUAGES } from '@/i18n/languages';
import { cn } from '@/lib/utils';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { currentUser, language, setLanguage } = useApp();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { to: '/about', label: 'About' },
    { to: '/how-it-works', label: 'How It Works' },
    { to: '/marketplace', label: 'Marketplace' },
    { to: '/languages', label: '22 Languages' },
  ];

  const portalPath =
    currentUser?.role === 'farmer'
      ? '/farmer'
      : currentUser?.role === 'buyer'
        ? '/buyer'
        : currentUser?.role === 'admin'
          ? '/admin'
          : '/login';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF7] text-[#17231B]">
      <header className="sticky top-0 z-40 border-b border-[#E2EBE4] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#14532D] text-white shadow-sm">
              <Sprout className="h-5 w-5" />
            </div>
            <div>
              <span className="font-display text-lg font-bold tracking-tight text-[#14532D]">
                AgriConnect <span className="text-[#16A34A]">AI</span>
              </span>
              <p className="hidden text-[10px] font-medium text-[#5A6E60] sm:block">
                From Farm to Fair Price. Powered by AI.
              </p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  location.pathname === item.to
                    ? 'bg-[#DCFCE7] text-[#14532D]'
                    : 'text-[#3C5143] hover:bg-[#F1F6F2]'
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 rounded-lg border border-[#D5E2D8] bg-[#F8FAF7] px-2.5 py-1.5">
              <Globe className="h-3.5 w-3.5 text-[#14532D]" />
              <select
                aria-label="Select Language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-transparent text-xs font-medium text-[#17231B] focus:outline-none"
              >
                {SCHEDULED_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.name} ({lang.nativeName})
                  </option>
                ))}
              </select>
            </div>

            {currentUser ? (
              <Button asChild size="sm" variant="forest">
                <Link to={portalPath}>
                  Open {currentUser.role.toUpperCase()} Portal
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild size="sm" variant="outline">
                  <Link to="/login">Sign In</Link>
                </Button>
                <Button asChild size="sm">
                  <Link to="/register">Join Free</Link>
                </Button>
              </>
            )}
          </div>

          <button
            className="md:hidden rounded-lg p-2 text-[#17231B] hover:bg-[#EEF4EF]"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-[#E2EBE4] bg-white px-4 py-3 md:hidden space-y-2">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-[#17231B] hover:bg-[#DCFCE7]"
              >
                {item.label}
              </Link>
            ))}
            <div className="flex gap-2 pt-2">
              <Button asChild size="sm" variant="outline" className="flex-1">
                <Link to="/login" onClick={() => setMobileOpen(false)}>Sign In</Link>
              </Button>
              <Button asChild size="sm" className="flex-1">
                <Link to="/register" onClick={() => setMobileOpen(false)}>Join Free</Link>
              </Button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[#E2EBE4] bg-white py-8 text-xs text-[#55695C]">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2">
            <Sprout className="h-4 w-4 text-[#16A34A]" />
            <span className="font-semibold text-[#14532D]">AgriConnect AI</span>
            <span>• Direct Farmer-to-Market Trading & AI Intelligence</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/about" className="hover:text-[#14532D]">About</Link>
            <Link to="/how-it-works" className="hover:text-[#14532D]">How It Works</Link>
            <Link to="/marketplace" className="hover:text-[#14532D]">Live Marketplace</Link>
            <Link to="/languages" className="hover:text-[#14532D]">22 Scheduled Languages</Link>
            <DownloadProjectZipButton size="sm" variant="outline" className="h-7 px-2.5 text-[11px]" />
          </div>
        </div>
      </footer>
    </div>
  );
}
