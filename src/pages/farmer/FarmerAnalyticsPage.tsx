import { Download, FileSpreadsheet } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useApp } from '@/store/AppContext';
import { useToast } from '@/components/ui/toast';
import { exportTransactionsCSV, generateTransactionReportPDF } from '@/lib/pdfGenerator';
import { formatINR } from '@/lib/utils';

export function FarmerAnalyticsPage() {
  const { currentUser, listings, transactions, rewards, profiles, logisticsRequests } = useApp();
  const { toast } = useToast();

  const myListings = listings.filter((l) => l.farmerId === currentUser?.id);
  const myTx = transactions.filter((t) => t.farmerId === currentUser?.id);
  const myRewards = rewards.filter((r) => r.farmerId === currentUser?.id);

  const totalRealized = myTx.reduce((s, t) => s + t.totalAmount, 0);
  const openPipelineValue = myListings
    .filter((l) => l.status === 'open')
    .reduce((s, l) => s + l.quantityQuintals * (l.highestBid || l.minAcceptablePrice), 0);

  const chartData = myListings.map((l) => ({
    crop: l.cropName.split(' ')[0],
    floorValue: l.minAcceptablePrice,
    highestOffer: l.highestBid || l.minAcceptablePrice,
  }));

  const handleDownloadReport = () => {
    const filename = generateTransactionReportPDF({
      transactions: myTx,
      user: currentUser,
      title: 'Farmer Earnings & Settlement Report',
      profiles,
      logisticsRequests,
    });
    toast({
      title: 'Financial Report Downloaded',
      description: `Saved ${filename}`,
      variant: 'success',
    });
  };

  const handleExportCsv = () => {
    exportTransactionsCSV(myTx, 'farmer-analytics-transactions');
    toast({
      title: 'CSV Ledger Exported',
      description: `Exported ${myTx.length} trade records.`,
      variant: 'info',
    });
  };

  return (
    <PortalLayout allowedRole="farmer">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#17231B]">
              Earnings &amp; Auction Analytics
            </h1>
            <p className="text-xs text-[#55695C]">
              Track realized sales, open auction pipeline value, competitive bidding lift, and download financial reports.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={handleExportCsv} disabled={myTx.length === 0}>
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Export CSV
            </Button>
            <Button size="sm" onClick={handleDownloadReport}>
              <Download className="h-3.5 w-3.5" />
              Download Report (PDF)
            </Button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-[#55695C]">Settled & Pending Revenue</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#14532D] tabular-nums">
                {formatINR(totalRealized)}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-[#55695C]">Open Auction Pipeline</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#16A34A] tabular-nums">
                {formatINR(openPipelineValue)}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-[#55695C]">Lifetime Loyalty Points Earned</p>
              <p className="mt-1 font-display text-2xl font-bold text-[#F59E0B] tabular-nums">
                {myRewards.filter((r) => r.points > 0).reduce((s, r) => s + r.points, 0)} pts
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Floor Price vs Highest Competitive Bid (₹/qtl)</CardTitle>
            <CardDescription>
              Direct bidding discovery premium achieved on your listings
            </CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6EFE8" />
                <XAxis dataKey="crop" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="floorValue" name="Min Floor (₹/qtl)" fill="#A7C4B0" radius={[4, 4, 0, 0]} />
                <Bar dataKey="highestOffer" name="Highest Bid (₹/qtl)" fill="#16A34A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </PortalLayout>
  );
}
