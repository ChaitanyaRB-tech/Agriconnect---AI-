import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet as WalletIcon,
  PlusCircle,
  ShieldCheck,
  AlertTriangle,
  History,
  CheckCircle2,
} from 'lucide-react';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, SelectInput } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/store/AppContext';
import { useToast } from '@/components/ui/toast';
import { formatDateTime, formatINR } from '@/lib/utils';

export function BuyerWalletPage() {
  const {
    currentUser,
    wallets,
    walletTransactions,
    transactions,
    topupWallet,
    payTransactionWithWallet,
  } = useApp();
  const { toast } = useToast();

  const [amount, setAmount] = useState('50000');
  const [method, setMethod] = useState('UPI Sandbox (Simulated)');

  const wallet = wallets.find((w) => w.buyerId === currentUser?.id);
  const myLedger = walletTransactions.filter((w) => w.buyerId === currentUser?.id);
  const pendingTx = transactions.filter(
    (t) => t.buyerId === currentUser?.id && t.paymentStatus === 'pending'
  );
  const isLowBalance = wallet ? wallet.balance < wallet.lowBalanceThreshold : true;

  const handleTopup = (e: React.FormEvent) => {
    e.preventDefault();
    const res = topupWallet(Number(amount), method);
    if (!res.ok) {
      toast({ title: 'Top-up Failed', description: res.message, variant: 'error' });
      return;
    }
    toast({ title: 'Sandbox Funds Added', description: res.message, variant: 'success' });
  };

  const handlePayPending = (txId: string) => {
    const res = payTransactionWithWallet(txId);
    toast({
      title: res.ok ? 'Settlement Completed' : 'Insufficient Funds',
      description: res.message,
      variant: res.ok ? 'success' : 'error',
    });
  };

  return (
    <PortalLayout allowedRole="buyer">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Badge variant="amber">Buyer-Only Prepaid Sandbox Wallet</Badge>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#17231B]">
              Prepaid Procurement Wallet
            </h1>
            <p className="text-sm text-[#55695C]">
              Exclusive to buyers for instant escrow settlement of accepted bids. Farmer usage remains 100% free.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link to="/buyer/wallet-history">
              <History className="h-4 w-4" />
              Full Ledger ({myLedger.length})
            </Link>
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5 bg-[#14532D] text-white border-[#14532D]">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-white flex items-center gap-2 text-base">
                  <WalletIcon className="h-5 w-5 text-[#DCFCE7]" />
                  Available Wallet Balance
                </CardTitle>
                <Badge variant="amber">SANDBOX MODE</Badge>
              </div>
              <CardDescription className="text-[#DCFCE7]/80">
                Simulated funding flow for hackathon demonstration — no real bank debit occurs.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="font-display text-4xl font-extrabold tracking-tight">
                {formatINR(wallet?.balance ?? 0)}
              </p>
              <div className="rounded-lg bg-white/10 p-3 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#DCFCE7]/80">Low Balance Alert Threshold</span>
                  <span className="font-semibold">
                    {formatINR(wallet?.lowBalanceThreshold ?? 25000)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#DCFCE7]/80">Last Ledger Update</span>
                  <span>{wallet ? formatDateTime(wallet.updatedAt) : '—'}</span>
                </div>
              </div>
              {isLowBalance && (
                <div className="flex items-center gap-2 rounded-lg bg-amber-400/20 px-3 py-2 text-xs text-amber-100">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-[#F59E0B]" />
                  Low balance warning: add sandbox funds to settle pending auctions.
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <PlusCircle className="h-5 w-5 text-[#16A34A]" />
                Add Funds (Sandbox Payment Gateway)
              </CardTitle>
              <CardDescription>
                Simulate instant UPI, NEFT/RTGS, or Corporate Card top-up into your buyer ledger.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleTopup} className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {[10000, 25000, 50000, 100000].map((preset) => (
                    <Button
                      key={preset}
                      type="button"
                      size="sm"
                      variant={Number(amount) === preset ? 'forest' : 'outline'}
                      onClick={() => setAmount(String(preset))}
                    >
                      +{formatINR(preset)}
                    </Button>
                  ))}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold">Top-up Amount (INR)</label>
                    <Input
                      type="number"
                      min={100}
                      max={5000000}
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold">Payment Channel (Sandbox)</label>
                    <SelectInput value={method} onChange={(e) => setMethod(e.target.value)}>
                      <option value="UPI Sandbox (Simulated)">UPI Sandbox (Simulated)</option>
                      <option value="NEFT / RTGS Virtual Escrow">NEFT / RTGS Virtual Escrow</option>
                      <option value="Corporate RuPay Sandbox">Corporate RuPay Sandbox</option>
                    </SelectInput>
                  </div>
                </div>
                <Button type="submit" className="w-full" size="lg">
                  <ShieldCheck className="h-4 w-4" />
                  Credit {formatINR(Number(amount || 0))} to Sandbox Wallet
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Pending Settlements */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Pending Auction Settlements ({pendingTx.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingTx.length === 0 ? (
              <div className="flex items-center gap-2 text-sm text-[#5A6E60]">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                All accepted auctions are currently settled.
              </div>
            ) : (
              pendingTx.map((tx) => (
                <div
                  key={tx.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/50 p-3.5"
                >
                  <div>
                    <p className="font-semibold text-[#17231B]">
                      {tx.cropName} ({tx.quantityQuintals} qtl) — {tx.farmerName}
                    </p>
                    <p className="text-xs text-[#55695C]">Receipt: {tx.receiptNumber}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-display font-bold text-[#14532D]">
                      {formatINR(tx.totalAmount)}
                    </span>
                    <Button size="sm" onClick={() => handlePayPending(tx.id)}>
                      Pay Now
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Recent Ledger Preview */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Wallet Ledger</CardTitle>
            <Button asChild size="sm" variant="ghost">
              <Link to="/buyer/wallet-history">View All</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {myLedger.slice(0, 5).map((entry) => (
              <div
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E4ECE6] px-3.5 py-2.5 text-sm"
              >
                <div>
                  <p className="font-medium text-[#17231B]">{entry.description}</p>
                  <p className="text-xs text-[#5A6E60]">
                    {entry.paymentMethod} • Ref {entry.referenceId} • {formatDateTime(entry.createdAt)}
                  </p>
                </div>
                <span
                  className={`font-display font-bold ${
                    entry.type === 'payment' || entry.type === 'hold'
                      ? 'text-red-700'
                      : 'text-[#16A34A]'
                  }`}
                >
                  {entry.type === 'payment' || entry.type === 'hold' ? '-' : '+'}
                  {formatINR(entry.amount)}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </PortalLayout>
  );
}
