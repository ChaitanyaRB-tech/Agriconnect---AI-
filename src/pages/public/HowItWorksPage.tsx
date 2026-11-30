import { Link } from 'react-router-dom';
import {
  UserPlus,
  Wheat,
  Gavel,
  Sparkles,
  Wallet,
  Truck,
  Award,
  ArrowRight,
} from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export function HowItWorksPage() {
  const steps = [
    {
      num: '1',
      role: 'Farmer',
      title: 'Free Registration & Regional Language Setup',
      desc: 'Register in seconds with zero fees. Pick from 22 scheduled Indian languages, set farm district, and earn 250 welcome loyalty points.',
      icon: UserPlus,
    },
    {
      num: '2',
      role: 'Farmer + AI',
      title: 'List Crop with Optional AI Quality Pre-Check',
      desc: 'Enter crop variety, quintals, harvest date, and minimum floor price. Optionally scan produce photos with AI Quality Grading.',
      icon: Wheat,
    },
    {
      num: '3',
      role: 'Buyers',
      title: 'Stock-Market Style Live Competitive Bidding',
      desc: 'Verified buyers inspect lot trust scores, compare freight costs, and place competing live bids that update instantly.',
      icon: Gavel,
    },
    {
      num: '4',
      role: 'AI Copilot',
      title: 'AI Negotiation & Smart Market Comparison',
      desc: 'Farmers compare net proceeds across bids vs nearby APMC benchmarks and copy editable negotiation drafts—with full manual approval.',
      icon: Sparkles,
    },
    {
      num: '5',
      role: 'Buyer Wallet',
      title: 'Prepaid Wallet Settlement & Digital Receipt',
      desc: 'Once a farmer accepts a bid, buyers settle cleanly via their Prepaid Wallet with instant digital receipts and refund protection.',
      icon: Wallet,
    },
    {
      num: '6',
      role: 'Logistics + Rewards',
      title: 'Smart Logistics Dispatch & Loyalty Redemption',
      desc: 'Schedule farm-gate transport, track delivery milestones, rate counterparties, and redeem points in the Equipment Marketplace.',
      icon: Truck,
    },
  ];

  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <Badge variant="default">End-to-End Direct Agricultural Trade</Badge>
          <h1 className="font-display text-3xl font-extrabold text-[#17231B]">
            How AgriConnect AI Works
          </h1>
          <p className="text-sm text-[#55695C]">
            Built so first-time farmer users and institutional agri-buyers can trade transparently
            with voice, AI, and prepaid escrow safeguards.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {steps.map((s) => {
            const Icon = s.icon;
            return (
              <Card key={s.num}>
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#DCFCE7] text-[#14532D]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <Badge variant="outline">
                      Step {s.num} • {s.role}
                    </Badge>
                  </div>
                  <h3 className="font-display font-bold text-base text-[#17231B]">{s.title}</h3>
                  <p className="text-xs leading-relaxed text-[#55695C]">{s.desc}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card className="bg-[#14532D] text-white border-0">
          <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3">
              <Award className="h-6 w-6 text-[#F59E0B] shrink-0 mt-0.5" />
              <div>
                <h3 className="font-display text-lg font-bold">
                  Try the Full Judge Demo Workflow in 60 Seconds
                </h3>
                <p className="text-xs text-[#DCFCE7]/90">
                  Open Farmer in one tab and Buyer in another—watch live bids, wallet settlement,
                  and reward points sync in real time.
                </p>
              </div>
            </div>
            <Button asChild variant="amber">
              <Link to="/login">
                Open Demo Accounts <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </PublicLayout>
  );
}
