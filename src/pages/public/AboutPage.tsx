import { Link } from 'react-router-dom';
import { ShieldCheck, Sprout, Cpu, Database, Lock, ArrowRight } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export function AboutPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-10">
        <div className="space-y-3">
          <Badge variant="default">National Hackathon Architecture</Badge>
          <h1 className="font-display text-3xl font-extrabold text-[#17231B]">
            About AgriConnect AI
          </h1>
          <p className="text-base text-[#4A5E51] leading-relaxed">
            Indian farmers frequently lose margin to layered intermediaries, opaque mandi pricing,
            and language barriers. AgriConnect AI replaces fragmented brokerage chains with a
            transparent, stock-market-style live bidding ecosystem backed by multimodal agricultural
            intelligence.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sprout className="h-5 w-5 text-[#16A34A]" />
                Farmer-First Economics
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-[#4A5E51] space-y-2">
              <p>• Free farmer registration with zero listing or subscription fees.</p>
              <p>• Farmers set minimum acceptable floor prices and retain full bid acceptance control.</p>
              <p>• Loyalty points reward accurate listings and successful digital settlements.</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#16A34A]" />
                Buyer Trust & Prepaid Wallet
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-[#4A5E51] space-y-2">
              <p>• Verified buyers fund prepaid wallets optionally before settlement.</p>
              <p>• Transparent digital receipts, refund workflows, and trust scores.</p>
              <p>• Logistics cost estimates clarify true net proceeds before dispatch.</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cpu className="h-5 w-5 text-[#16A34A]" />
                Responsible Server-Side AI
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-[#4A5E51] space-y-2">
              <p>• Multi-agent orchestrator routes queries across 7 agricultural specialists.</p>
              <p>• AI never invents live market prices or auto-accepts bids without consent.</p>
              <p>• Crop Doctor includes uncertainty disclosures and prohibits hazardous pesticide dosages.</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5 text-[#16A34A]" />
                Full-Stack Security & RLS
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-[#4A5E51] space-y-2">
              <p>• PostgreSQL + Supabase Auth, Storage, Realtime, and Row Level Security.</p>
              <p>• Zero API secrets exposed in browser code via server-side AI endpoints.</p>
              <p>• Real-time Open-Meteo weather telemetry for district-level crop risk alerts.</p>
            </CardContent>
          </Card>
        </div>

        <div className="rounded-xl border border-[#BBF7D0] bg-[#DCFCE7]/50 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <Lock className="h-5 w-5 text-[#14532D] mt-0.5 shrink-0" />
            <div>
              <h3 className="font-display font-bold text-[#14532D]">Ready to test the live system?</h3>
              <p className="text-xs text-[#3D5746]">
                Use 1-click Farmer, Buyer, or Admin demo access to inspect live cross-tab bidding.
              </p>
            </div>
          </div>
          <Button asChild variant="forest">
            <Link to="/login">
              Launch Portal <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </PublicLayout>
  );
}
