import React, { useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Wheat,
  PlusCircle,
  Gavel,
  GitCompareArrows,
  Receipt,
  BarChart3,
  Bot,
  Stethoscope,
  TrendingUp,
  MapPin,
  CloudSun,
  ScanSearch,
  FileText,
  Award,
  Wrench,
  Bell,
  UserCog,
  ShoppingBag,
  Trophy,
  Wallet as WalletIcon,
  History,
  Sparkles,
  Truck,
  Users,
  ShieldCheck,
  Tag,
  Sprout,
  Globe,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Headphones,
} from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { SCHEDULED_LANGUAGES } from '@/i18n/languages';
import { Badge } from '@/components/ui/badge';
import { DownloadProjectZipButton } from '@/components/shared/DownloadProjectZipButton';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types/domain';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  section?: string;
}

export function PortalLayout({
  allowedRole,
  children,
}: {
  allowedRole: UserRole;
  children: React.ReactNode;
}) {
  const {
    currentUser,
    language,
    setLanguage,
    t,
    logout,
    notifications,
    backendMode,
  } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const unreadCount = useMemo(
    () =>
      currentUser
        ? notifications.filter((n) => n.userId === currentUser.id && !n.isRead).length
        : 0,
    [currentUser, notifications]
  );

  const navItems: NavItem[] = useMemo(() => {
    if (allowedRole === 'farmer') {
      return [
        { section: 'Trading & Operations', to: '/farmer', label: t.dashboard, icon: LayoutDashboard },
        { to: '/farmer/listings', label: t.myListings, icon: Wheat },
        { to: '/farmer/listings/new', label: t.createListing, icon: PlusCircle },
        { to: '/farmer/bidding', label: t.liveBidding, icon: Gavel },
        { to: '/farmer/compare-bids', label: t.compareBids, icon: GitCompareArrows },
        { to: '/farmer/transactions', label: t.transactions, icon: Receipt },
        { to: '/farmer/analytics', label: t.analytics, icon: BarChart3 },
        { section: 'AI Innovation Suite', to: '/farmer/crop-doctor', label: t.cropDoctor, icon: Stethoscope },
        { to: '/farmer/ai-assistant', label: t.aiCopilot, icon: Bot },
        { to: '/farmer/smart-selling', label: t.smartSelling, icon: TrendingUp },
        { to: '/farmer/market-finder', label: t.marketFinder, icon: MapPin },
        { to: '/farmer/weather', label: t.weatherAdvisor, icon: CloudSun },
        { to: '/farmer/quality-grading', label: t.qualityAnalysis, icon: ScanSearch },
        { to: '/farmer/ai-reports', label: t.aiReports, icon: FileText },
        { section: 'Ecosystem', to: '/farmer/rewards', label: t.rewards, icon: Award },
        { to: '/farmer/equipment', label: t.equipment, icon: Wrench },
        { to: '/farmer/notifications', label: t.notifications, icon: Bell },
        { to: '/farmer/profile', label: t.profile, icon: UserCog },
        { to: '/farmer/customer-care', label: 'AI Customer Care', icon: Headphones },
      ];
    }
    if (allowedRole === 'buyer') {
      return [
        { section: 'Procurement & Trading', to: '/buyer', label: t.dashboard, icon: LayoutDashboard },
        { to: '/buyer/marketplace', label: t.browseProducts, icon: ShoppingBag },
        { to: '/buyer/bidding', label: t.liveBidding, icon: Gavel },
        { to: '/buyer/my-bids', label: t.myBids, icon: GitCompareArrows },
        { to: '/buyer/won-auctions', label: t.wonAuctions, icon: Trophy },
        { to: '/buyer/transactions', label: t.transactions, icon: Receipt },
        { section: 'AI Buyer Intelligence', to: '/buyer/ai-bid-assistant', label: t.aiBidAssistant, icon: Sparkles },
        { to: '/buyer/crop-comparison', label: t.cropComparison, icon: BarChart3 },
        { to: '/buyer/negotiation-insights', label: t.negotiationInsights, icon: Bot },
        { to: '/buyer/logistics', label: t.logisticsOrders, icon: Truck },
        { section: 'Prepaid Wallet & Account', to: '/buyer/wallet', label: t.wallet, icon: WalletIcon },
        { to: '/buyer/wallet-history', label: t.walletHistory, icon: History },
        { to: '/buyer/equipment', label: t.equipment, icon: Wrench },
        { to: '/buyer/profile', label: t.profile, icon: UserCog },
        { to: '/buyer/customer-care', label: 'AI Customer Care', icon: Headphones },
      ];
    }
    return [
      { section: 'Platform Governance', to: '/admin', label: 'Admin Dashboard', icon: LayoutDashboard },
      { to: '/admin/users', label: 'User Management', icon: Users },
      { to: '/admin/farmers', label: 'Farmer Management', icon: Wheat },
      { to: '/admin/buyers', label: 'Buyer Management', icon: ShoppingBag },
      { to: '/admin/listings', label: 'Crop Listings', icon: ShieldCheck },
      { to: '/admin/bids', label: 'Bid Monitoring', icon: Gavel },
      { to: '/admin/transactions', label: 'Transaction Audit', icon: Receipt },
      { to: '/admin/equipment', label: 'Equipment Catalog', icon: Wrench },
      { to: '/admin/offers', label: 'Sponsored Offers', icon: Tag },
      { to: '/admin/analytics', label: 'Platform Analytics', icon: BarChart3 },
      { to: '/customer-care', label: 'AI Customer Care', icon: Headphones },
    ];
  }, [allowedRole, t]);

  if (!currentUser) {
    return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  }

  if (currentUser.role !== allowedRole) {
    const redirectMap: Record<UserRole, string> = {
      farmer: '/farmer',
      buyer: '/buyer',
      admin: '/admin',
    };
    return <Navigate to={redirectMap[currentUser.role]} replace />;
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const renderNav = () => (
    <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-3">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active =
          item.to === `/${allowedRole}`
            ? location.pathname === item.to
            : location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
        return (
          <React.Fragment key={item.to}>
            {item.section && (
              <p className="px-2.5 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#6A7F71]">
                {item.section}
              </p>
            )}
            <Link
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors',
                active
                  ? 'bg-[#DCFCE7] text-[#14532D] font-semibold'
                  : 'text-[#394E40] hover:bg-[#F1F6F2] hover:text-[#17231B]'
              )}
            >
              <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-[#16A34A]' : 'text-[#5D7264]')} />
              <span className="truncate">{item.label}</span>
              {item.to === '/farmer/notifications' && unreadCount > 0 && (
                <span className="ml-auto rounded-full bg-[#F59E0B] px-1.5 py-0.5 text-[10px] font-bold text-[#17231B]">
                  {unreadCount}
                </span>
              )}
            </Link>
          </React.Fragment>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAF7] text-[#17231B]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[#E2EBE4] bg-white">
        <div className="flex h-16 items-center gap-2.5 border-b border-[#E2EBE4] px-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#14532D] text-white">
              <Sprout className="h-4 w-4" />
            </div>
            <div>
              <p className="font-display text-sm font-bold text-[#14532D]">AgriConnect AI</p>
              <p className="text-[10px] font-medium uppercase tracking-wider text-[#16A34A]">
                {allowedRole} terminal
              </p>
            </div>
          </Link>
        </div>

        {renderNav()}

        <div className="border-t border-[#E2EBE4] p-3 space-y-2">
          <div className="rounded-lg bg-[#F4F8F5] px-3 py-2 text-xs">
            <p className="font-semibold text-[#17231B] truncate">{currentUser.fullName}</p>
            <p className="text-[11px] text-[#55695C] truncate">{currentUser.location}</p>
            <div className="mt-1.5 flex items-center justify-between">
              <Badge variant={backendMode === 'supabase-live' ? 'default' : 'amber'} className="text-[10px]">
                {backendMode === 'supabase-live' ? 'Supabase Live' : 'Demo Sync Mode'}
              </Badge>
              <Link to="/" className="text-[11px] text-[#14532D] hover:underline flex items-center gap-0.5">
                Public <ExternalLink className="h-2.5 w-2.5" />
              </Link>
            </div>
            <div className="mt-2 pt-2 border-t border-[#E2EBE4]">
              <DownloadProjectZipButton
                size="sm"
                variant="outline"
                label="Save GitHub ZIP"
                className="w-full h-7 text-[11px]"
              />
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-red-700 hover:bg-red-50 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            {t.logout}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-[#14532D]/30" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 flex w-72 flex-col bg-white border-r border-[#E2EBE4]">
            <div className="flex h-14 items-center justify-between border-b border-[#E2EBE4] px-4">
              <span className="font-display text-sm font-bold text-[#14532D]">AgriConnect AI</span>
              <button onClick={() => setSidebarOpen(false)} className="p-1 rounded-md hover:bg-[#F1F6F2]">
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderNav()}
            <div className="border-t border-[#E2EBE4] p-3">
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                {t.logout}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col lg:pl-64 min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E2EBE4] bg-white/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-1.5 text-[#17231B] hover:bg-[#EEF4EF] lg:hidden"
              aria-label="Open Navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-xs text-[#55695C]">
              <span className="inline-flex h-2 w-2 rounded-full bg-[#16A34A]" />
              <span>{t.tagline}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 rounded-lg border border-[#D5E2D8] bg-[#F8FAF7] px-2.5 py-1">
              <Globe className="h-3.5 w-3.5 text-[#14532D]" />
              <select
                aria-label="Language Selector"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-transparent text-xs font-medium text-[#17231B] focus:outline-none max-w-[130px]"
              >
                {SCHEDULED_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.name} ({lang.nativeName})
                  </option>
                ))}
              </select>
            </div>

            {allowedRole === 'farmer' && (
              <Link
                to="/farmer/rewards"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-semibold text-[#14532D] border border-[#BBF7D0]"
              >
                <Award className="h-3.5 w-3.5 text-[#16A34A]" />
                {currentUser.rewardPoints.toLocaleString('en-IN')} pts
              </Link>
            )}

            <Link
              to={allowedRole === 'farmer' ? '/farmer/notifications' : `/${allowedRole}`}
              className="relative rounded-lg p-2 text-[#394E40] hover:bg-[#F1F6F2]"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-[#F59E0B]" />
              )}
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
