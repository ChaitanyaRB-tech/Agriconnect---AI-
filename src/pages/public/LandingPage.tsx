import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Bot,
  CheckCircle2,
  Gavel,
  Globe,
  ShieldCheck,
  Sprout,
  TrendingUp,
  Wrench,
  CloudSun,
  Stethoscope,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LiveIndicator } from '@/components/ui/skeleton';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { useApp } from '@/store/AppContext';
import { formatINR } from '@/lib/utils';

export function LandingPage() {
  const { listings, equipment, t } = useApp();
  const openListings = listings.filter((l) => l.status === 'open').slice(0, 3);
  const featuredEquip = equipment.filter((e) => e.isSponsoredOffer).slice(0, 3);

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="border-b border-[#E2EBE4] bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-16">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#BBF7D0] bg-[#DCFCE7] px-3 py-1 text-xs font-semibold text-[#14532D]">
              <Sprout className="h-3.5 w-3.5 text-[#16A34A]" />
              Zero Commission • Direct Farmer-to-Buyer Marketplace
            </div>

            <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#17231B] sm:text-5xl leading-[1.12]">
              {t.heroTitle}
            </h1>

            <p className="text-base text-[#4A5E51] sm:text-lg leading-relaxed max-w-xl">
              {t.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button asChild size="lg">
                <Link to="/marketplace">
                  {t.exploreMarketplace}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="forest">
                <Link to="/register?role=farmer">{t.joinFarmer}</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/register?role=buyer">{t.joinBuyer}</Link>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-[#4A5E51]">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                Free Farmer Registration
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                Buyer Prepaid Wallet Escrow
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                22 Scheduled Indian Languages
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl border border-[#DCE6DF] bg-[#14532D] shadow-card">
              <img
                src="/images/hero-indian-farm.jpg"
                alt="Indian farmer inspecting harvest with digital market access"
                className="h-[340px] w-full object-cover sm:h-[400px]"
              />
              <div className="absolute inset-x-4 bottom-4 rounded-xl border border-white/25 bg-white/95 p-4 backdrop-blur shadow-lg">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E7EFE9]">
                  <div className="flex items-center gap-2">
                    <LiveIndicator label="LIVE AUCTION FEED" />
                    <span className="text-xs font-semibold text-[#17231B]">
                      Shivamogga • Sona Masoori Paddy
                    </span>
                  </div>
                  <span className="text-xs font-bold text-[#16A34A] tabular-nums">
                    +9.6% over floor
                  </span>
                </div>
                <div className="mt-2.5 grid grid-cols-3 gap-3 text-xs">
                  <div>
                    <p className="text-[#5A6E60]">Min Floor</p>
                    <p className="font-semibold text-[#17231B] tabular-nums">₹2,900/qtl</p>
                  </div>
                  <div>
                    <p className="text-[#5A6E60]">Top Live Bid</p>
                    <p className="font-bold text-[#14532D] tabular-nums">₹3,180/qtl</p>
                  </div>
                  <div>
                    <p className="text-[#5A6E60]">Lot Settlement</p>
                    <p className="font-bold text-[#16A34A] tabular-nums">₹1,43,100</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Clearly Labelled Demo Platform Metrics */}
      <section className="border-b border-[#E2EBE4] bg-[#F8FAF7] py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#55695C]">
              Platform Impact Snapshot
            </p>
            <Badge variant="amber">Demo Figures for Hackathon Showcase</Badge>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: 'Active Demo Farmer Profiles', value: '2,480+', sub: 'Zero registration fee' },
              { label: 'Verified Bulk Buyers', value: '340+', sub: 'Prepaid wallet enabled' },
              { label: 'Avg. Price Realization Gain', value: '+11.4%', sub: 'Via competitive bidding' },
              { label: 'Regional Languages Listed', value: '22', sub: 'Voice & AI copilot ready' },
            ].map((stat) => (
              <Card key={stat.label}>
                <CardContent className="p-4">
                  <p className="text-xs text-[#55695C]">{stat.label}</p>
                  <p className="mt-1 font-display text-2xl font-bold text-[#14532D] tabular-nums">
                    {stat.value}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#16A34A] font-medium">{stat.sub}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Direct Trading & How It Works */}
      <section className="py-12 mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-8">
          <div>
            <Badge variant="default">Stock-Market Style Agricultural Trading</Badge>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#17231B]">
              Direct Farmer-to-Market Price Discovery
            </h2>
          </div>
          <Link
            to="/how-it-works"
            className="text-sm font-semibold text-[#16A34A] hover:underline flex items-center gap-1"
          >
            View complete workflow <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-4">
          {[
            {
              step: '01',
              title: 'Free Farmer Listing',
              desc: 'Farmers list harvest quantity, grade, AI quality photo, and minimum acceptable price at zero platform fee.',
              icon: Sprout,
            },
            {
              step: '02',
              title: 'Live Competitive Bids',
              desc: 'Verified mills, wholesalers, and retailers compete in real time like an equity order book.',
              icon: Gavel,
            },
            {
              step: '03',
              title: 'AI Copilot & Negotiation',
              desc: 'Compare net proceeds after freight, verify mandi benchmarks, and draft counter-offers in your language.',
              icon: Bot,
            },
            {
              step: '04',
              title: 'Instant Wallet Settlement',
              desc: 'Accept the best bid, settle via Buyer Prepaid Wallet, book logistics, and earn loyalty points.',
              icon: ShieldCheck,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.step} className="hover:border-[#86EFAC]">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#DCFCE7] text-[#14532D]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-display text-xs font-bold text-[#6C8273]">
                      STEP {item.step}
                    </span>
                  </div>
                  <CardTitle className="pt-2">{item.title}</CardTitle>
                </CardHeader>
                <CardContent className="text-xs leading-relaxed text-[#55695C]">
                  {item.desc}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Live Bidding Preview */}
      <section className="border-y border-[#E2EBE4] bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
            <div>
              <div className="flex items-center gap-2">
                <LiveIndicator label="LIVE ORDER BOOK" />
                <span className="text-xs text-[#55695C]">Real-time demo auctions</span>
              </div>
              <h2 className="mt-1.5 font-display text-2xl font-bold text-[#17231B]">
                Active Crop Auctions
              </h2>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to="/marketplace">
                Browse All Active Lots <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {openListings.map((lot) => (
              <Card key={lot.id} className="overflow-hidden">
                <div className="relative h-40 bg-[#EEF4EF]">
                  <img
                    src={lot.imageUrls[0] || '/images/crop-grain.jpg'}
                    alt={lot.cropName}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute left-3 top-3 flex gap-1.5">
                    <Badge variant="forest">Grade {lot.qualityGrade}</Badge>
                    <Badge variant="default">{lot.bidCount} bids</Badge>
                  </div>
                </div>
                <CardContent className="p-4 space-y-3">
                  <div>
                    <h3 className="font-display font-bold text-[#17231B]">{lot.cropName}</h3>
                    <p className="text-xs text-[#55695C]">
                      {lot.farmerName} • {lot.location}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 rounded-lg bg-[#F8FAF7] p-2.5 text-xs border border-[#E6EFE8]">
                    <div>
                      <p className="text-[#55695C]">Qty / Floor</p>
                      <p className="font-semibold text-[#17231B] tabular-nums">
                        {lot.quantityQuintals} qtl • {formatINR(lot.minAcceptablePrice)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#55695C]">Highest Bid</p>
                      <p className="font-bold text-[#16A34A] tabular-nums">
                        {lot.highestBid > 0 ? `${formatINR(lot.highestBid)}/qtl` : 'Awaiting bid'}
                      </p>
                    </div>
                  </div>
                  <Button asChild size="sm" className="w-full" variant="secondary">
                    <Link to="/login">Sign in as Farmer or Buyer to Trade</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* AI Innovation Suite Preview */}
      <section className="py-12 mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-8 max-w-2xl">
          <Badge variant="default">Multi-Agent Agricultural AI</Badge>
          <h2 className="mt-2 font-display text-2xl font-bold text-[#17231B]">
            7 Specialized AI Agents + Crop Vision Diagnostics
          </h2>
          <p className="mt-1 text-sm text-[#55695C]">
            Every AI insight is grounded in real platform data, live Open-Meteo weather telemetry,
            and transparent safety guardrails.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Stethoscope,
              title: 'AI Crop Doctor',
              desc: 'Upload leaf photos for structured visual triage, symptoms, prevention, and KVK escalation notes.',
            },
            {
              icon: TrendingUp,
              title: 'Smart Selling Predictor',
              desc: 'Compares live bids, sample Agmarknet curves, and freight deductions to compute net realization.',
            },
            {
              icon: CloudSun,
              title: 'Weather & Risk Advisor',
              desc: 'Live Open-Meteo telemetry with rain probability, humidity warnings, and irrigation timing.',
            },
            {
              icon: Globe,
              title: 'Multilingual Voice AI',
              desc: '22 scheduled Indian languages with full English, Kannada & Hindi flows plus voice input/TTS.',
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <Card key={feat.title}>
                <CardContent className="p-5 space-y-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#DCFCE7] text-[#14532D]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="font-display font-bold text-sm text-[#17231B]">{feat.title}</h3>
                  <p className="text-xs leading-relaxed text-[#55695C]">{feat.desc}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Farmer Rewards & Equipment Marketplace Preview */}
      <section className="border-t border-[#E2EBE4] bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5 space-y-4">
            <Badge variant="amber">
              <Award className="h-3.5 w-3.5" />
              Loyalty Credits & Input Discounts
            </Badge>
            <h2 className="font-display text-2xl font-bold text-[#17231B]">
              Earn Reward Points on Every Listing & Sale
            </h2>
            <p className="text-sm text-[#55695C] leading-relaxed">
              Farmers earn platform loyalty points for completing profiles, listing accurate crop lots,
              and closing trades. Redeem points for extra discounts on company-sponsored seeds,
              sprayers, and precision tools.
            </p>
            <p className="rounded-lg border border-[#E2EBE4] bg-[#F8FAF7] p-3 text-xs text-[#4A5E51]">
              <strong>Policy Clarity:</strong> AgriConnect reward points are platform loyalty credits
              for equipment & input discounts—not loans or cash credit.
            </p>
            <Button asChild variant="forest">
              <Link to="/login">
                Explore Farmer Rewards & Equipment <Wrench className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="lg:col-span-7 grid gap-4 sm:grid-cols-3">
            {featuredEquip.map((eq) => {
              const discounted = Math.round(eq.price * (1 - eq.discountPercent / 100));
              return (
                <Card key={eq.id}>
                  <CardContent className="p-4 space-y-2.5">
                    <Badge variant="amber" className="text-[10px]">
                      {eq.discountPercent}% Sponsored Off
                    </Badge>
                    <h3 className="font-display text-sm font-bold text-[#17231B] line-clamp-2">
                      {eq.name}
                    </h3>
                    <p className="text-[11px] text-[#55695C]">{eq.brand}</p>
                    <div className="pt-1">
                      <span className="text-base font-bold text-[#14532D] tabular-nums">
                        {formatINR(discounted)}
                      </span>{' '}
                      <span className="text-xs text-[#7A8D80] line-through tabular-nums">
                        {formatINR(eq.price)}
                      </span>
                    </div>
                    <p className="text-[11px] font-medium text-[#16A34A]">
                      Redeem up to {eq.maxPointsRedeemable} pts
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Illustrative Testimonials Section */}
      <section className="border-t border-[#E2EBE4] bg-[#F8FAF7] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#17231B]">
                Built for Farmers & Verified Agri-Buyers
              </h2>
              <p className="text-xs text-[#55695C]">
                Sample user stories illustrating platform workflows
              </p>
            </div>
            <Badge variant="outline">Illustrative Demo Testimonials</Badge>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                name: 'Ramesh Gowda (Illustrative Farmer Profile)',
                loc: 'Shivamogga, Karnataka',
                quote:
                  'Using Kannada voice mode and live buyer competition, I compared 3 offers on my Sona Masoori paddy before choosing farm-gate pickup.',
              },
              {
                name: 'Sunita Patil (Illustrative Farmer Profile)',
                loc: 'Nashik, Maharashtra',
                quote:
                  'Smart Market Finder showed me net realization after freight instead of just mandi headline rates, and I redeemed reward points on soil tools.',
              },
              {
                name: 'Vikram Deshmukh (Illustrative Buyer Profile)',
                loc: 'Sahyadri Agro Mills, Bengaluru',
                quote:
                  'AI provisional quality previews, farmer trust history, and Prepaid Wallet digital receipts cut procurement settlement time down to minutes.',
              },
            ].map((item) => (
              <Card key={item.name}>
                <CardContent className="p-5 space-y-3">
                  <p className="text-xs leading-relaxed text-[#394E40]">“{item.quote}”</p>
                  <div className="pt-2 border-t border-[#EDF3EE]">
                    <p className="text-xs font-bold text-[#14532D]">{item.name}</p>
                    <p className="text-[11px] text-[#55695C]">{item.loc}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
