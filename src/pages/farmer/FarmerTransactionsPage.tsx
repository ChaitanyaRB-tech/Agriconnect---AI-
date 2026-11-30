import { useMemo, useState } from 'react';
import { Receipt, Truck, Star, Download } from 'lucide-react';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, SelectInput } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { InvoiceDialog, useInvoiceActions } from '@/components/shared/InvoiceDialog';
import {
  DEFAULT_TX_FILTERS,
  filterTransactions,
  TransactionReportBar,
} from '@/components/shared/TransactionReportBar';
import { useApp } from '@/store/AppContext';
import { useToast } from '@/components/ui/toast';
import { formatDateTime, formatINR } from '@/lib/utils';
import type { Transaction } from '@/types/domain';

const DEMO_PROVIDERS = [
  { providerName: 'KisanHaul Agro Freight (Demo)', vehicleType: '4-Ton Tata Ace Pickup', perKm: 34, hours: 8 },
  { providerName: 'Sahyadri Mandi Express (Demo)', vehicleType: '10-Ton Eicher Cargo', perKm: 48, hours: 6 },
  { providerName: 'Deccan Cold-Chain Logistics (Demo)', vehicleType: 'Refrigerated Crate Van', perKm: 56, hours: 7 },
];

export function FarmerTransactionsPage() {
  const {
    currentUser,
    transactions,
    logisticsRequests,
    bookLogistics,
    advanceLogisticsStatus,
    submitReview,
  } = useApp();
  const { toast } = useToast();
  const { downloadInvoicePdf } = useInvoiceActions();

  const myTx = useMemo(
    () => transactions.filter((t) => t.farmerId === currentUser?.id),
    [transactions, currentUser?.id]
  );
  const [filters, setFilters] = useState(DEFAULT_TX_FILTERS);
  const filteredTx = useMemo(() => filterTransactions(myTx, filters), [myTx, filters]);
  const [receiptTx, setReceiptTx] = useState<Transaction | null>(null);
  const [logisticsTx, setLogisticsTx] = useState<Transaction | null>(null);
  const [selectedProviderIdx, setSelectedProviderIdx] = useState(0);
  const [distanceKm, setDistanceKm] = useState('55');
  const [reviewTx, setReviewTx] = useState<Transaction | null>(null);
  const [rating, setRating] = useState('5');
  const [comment, setComment] = useState('');

  const handleBookLogistics = () => {
    if (!logisticsTx) return;
    const provider = DEMO_PROVIDERS[selectedProviderIdx];
    const dist = Math.max(5, Number(distanceKm || 40));
    const cost = Math.round(dist * provider.perKm);
    const res = bookLogistics({
      transactionId: logisticsTx.id,
      providerName: provider.providerName,
      vehicleType: provider.vehicleType,
      distanceKm: dist,
      estimatedCost: cost,
      estimatedDeliveryHours: provider.hours,
    });
    toast({ title: res.ok ? 'Logistics Scheduled' : 'Error', description: res.message, variant: 'success' });
    setLogisticsTx(null);
  };

  return (
    <PortalLayout allowedRole="farmer">
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#17231B]">
            My Transactions, Invoices &amp; Smart Logistics
          </h1>
          <p className="text-xs text-[#55695C]">
            Download automated PDF invoices, generate date-range transaction reports, manage transport, and rate buyers.
          </p>
        </div>

        <TransactionReportBar
          allTransactions={myTx}
          filteredTransactions={filteredTx}
          filters={filters}
          onFiltersChange={setFilters}
          reportTitle="Farmer Sales & Settlement Report"
          user={currentUser}
          csvFilenamePrefix="farmer-transactions"
        />

        {filteredTx.length === 0 ? (
          <Card>
            <CardContent className="p-10 text-center text-sm text-[#55695C]">
              {myTx.length === 0
                ? 'No completed or pending transactions yet. Accept a buyer bid to generate your first trade record and invoice.'
                : 'No transactions match your current date range or status filter.'}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredTx.map((tx) => {
              const log = logisticsRequests.find((l) => l.transactionId === tx.id);
              return (
                <Card key={tx.id}>
                  <CardContent className="p-5 space-y-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-lg font-bold text-[#17231B]">
                            {tx.cropName} ({tx.quantityQuintals} qtl)
                          </h3>
                          <Badge variant={tx.paymentStatus === 'paid' ? 'default' : 'amber'}>
                            {tx.paymentStatus.toUpperCase()}
                          </Badge>
                          <span className="text-xs font-mono text-[#55695C]">{tx.receiptNumber}</span>
                        </div>
                        <p className="text-xs text-[#55695C]">
                          Buyer: <strong>{tx.buyerName}</strong> • Rate:{' '}
                          {formatINR(tx.pricePerQuintal)}/qtl • {formatDateTime(tx.createdAt)}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-xs text-[#55695C]">Gross Value</p>
                        <p className="font-display text-xl font-extrabold text-[#14532D] tabular-nums">
                          {formatINR(tx.totalAmount)}
                        </p>
                      </div>
                    </div>

                    {log && (
                      <div className="rounded-xl border border-[#DCE8DF] bg-[#F8FAF7] p-3.5 text-xs flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-0.5">
                          <p className="font-semibold text-[#14532D] flex items-center gap-1.5">
                            <Truck className="h-3.5 w-3.5 text-[#16A34A]" />
                            {log.providerName} • {log.vehicleType} ({log.distanceKm} km)
                          </p>
                          <p className="text-[#55695C]">
                            Est. Freight: <strong>{formatINR(log.estimatedCost)}</strong> • ETA:{' '}
                            {log.estimatedDeliveryHours}h • Net Farmer Proceeds:{' '}
                            <strong className="text-[#16A34A]">{formatINR(log.netFarmerProceeds)}</strong>
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{log.status.toUpperCase()}</Badge>
                          {log.status !== 'delivered' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                advanceLogisticsStatus(
                                  log.id,
                                  log.status === 'quote'
                                    ? 'scheduled'
                                    : log.status === 'scheduled'
                                      ? 'in_transit'
                                      : 'delivered'
                                )
                              }
                            >
                              Advance Status
                            </Button>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" onClick={() => downloadInvoicePdf(tx)}>
                        <Download className="h-3.5 w-3.5" />
                        Download Invoice (PDF)
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setReceiptTx(tx)}>
                        <Receipt className="h-3.5 w-3.5" />
                        View Invoice
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => setLogisticsTx(tx)}>
                        <Truck className="h-3.5 w-3.5" />
                        Select Transport Option
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setReviewTx(tx)}>
                        <Star className="h-3.5 w-3.5 text-[#F59E0B]" />
                        Rate Buyer
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        <InvoiceDialog
          transaction={receiptTx}
          open={Boolean(receiptTx)}
          onOpenChange={(o) => !o && setReceiptTx(null)}
        />

        {/* Smart Logistics Modal */}
        <Dialog open={Boolean(logisticsTx)} onOpenChange={(o) => !o && setLogisticsTx(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Smart Logistics Matching (Demo Providers)</DialogTitle>
            </DialogHeader>
            {logisticsTx && (
              <div className="space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="font-semibold">Estimated Distance (km)</label>
                  <Input
                    type="number"
                    min="5"
                    value={distanceKm}
                    onChange={(e) => setDistanceKm(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="font-semibold">Choose Transport Partner</label>
                  {DEMO_PROVIDERS.map((p, idx) => {
                    const estCost = Math.round(Number(distanceKm || 40) * p.perKm);
                    const net = Math.max(0, logisticsTx.totalAmount - estCost);
                    return (
                      <button
                        key={p.providerName}
                        type="button"
                        onClick={() => setSelectedProviderIdx(idx)}
                        className={`w-full rounded-xl border p-3 text-left ${
                          selectedProviderIdx === idx
                            ? 'border-[#16A34A] bg-[#DCFCE7]/40'
                            : 'border-[#DCE6DF]'
                        }`}
                      >
                        <div className="flex justify-between font-semibold text-[#17231B]">
                          <span>{p.providerName}</span>
                          <span>{formatINR(estCost)}</span>
                        </div>
                        <p className="text-[#55695C] mt-0.5">
                          {p.vehicleType} • ETA {p.hours}h • Net Farmer Proceeds: {formatINR(net)}
                        </p>
                      </button>
                    );
                  })}
                </div>
                <Button className="w-full" onClick={handleBookLogistics}>
                  Schedule Pickup & Update Tracking
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Review Modal */}
        <Dialog open={Boolean(reviewTx)} onOpenChange={(o) => !o && setReviewTx(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Rate Buyer Experience</DialogTitle>
            </DialogHeader>
            {reviewTx && (
              <div className="space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="font-semibold">Rating (1-5)</label>
                  <SelectInput value={rating} onChange={(e) => setRating(e.target.value)}>
                    <option value="5">5 - Excellent Settlement & Pickup</option>
                    <option value="4">4 - Good Experience</option>
                    <option value="3">3 - Average</option>
                    <option value="2">2 - Delayed</option>
                    <option value="1">1 - Issue Reported</option>
                  </SelectInput>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold">Comment</label>
                  <Input
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share settlement speed and pickup punctuality..."
                  />
                </div>
                <Button
                  className="w-full"
                  onClick={() => {
                    const res = submitReview({
                      transactionId: reviewTx.id,
                      revieweeId: reviewTx.buyerId,
                      rating: Number(rating),
                      comment,
                    });
                    toast({
                      title: res.ok ? 'Review Submitted' : 'Notice',
                      description: res.message,
                      variant: res.ok ? 'success' : 'warning',
                    });
                    setReviewTx(null);
                  }}
                >
                  Submit Trust Feedback
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </PortalLayout>
  );
}
