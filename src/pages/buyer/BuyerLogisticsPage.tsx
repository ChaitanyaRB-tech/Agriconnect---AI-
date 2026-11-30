import { useState } from 'react';
import { Truck, MapPin, CheckCircle2 } from 'lucide-react';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input, SelectInput } from '@/components/ui/input';
import { useApp } from '@/store/AppContext';
import { useToast } from '@/components/ui/toast';
import { formatDateTime, formatINR } from '@/lib/utils';

const DEMO_CARRIERS = [
  { providerName: 'KisanHaul Agro Freight (Demo)', vehicleType: '4-Ton Tata Ace Pickup', perKm: 34, hours: 8 },
  { providerName: 'Sahyadri Mandi Express (Demo)', vehicleType: '10-Ton Eicher Cargo', perKm: 48, hours: 6 },
  { providerName: 'Deccan Cold-Chain Logistics (Demo)', vehicleType: 'Refrigerated Crate Van', perKm: 56, hours: 7 },
];

export function BuyerLogisticsPage() {
  const {
    currentUser,
    transactions,
    logisticsRequests,
    bookLogistics,
    advanceLogisticsStatus,
  } = useApp();
  const { toast } = useToast();

  const myTx = transactions.filter((t) => t.buyerId === currentUser?.id);
  const myLogistics = logisticsRequests.filter((l) => l.buyerId === currentUser?.id);

  const [selectedTxId, setSelectedTxId] = useState(myTx[0]?.id || '');
  const [carrierIdx, setCarrierIdx] = useState(0);
  const [distanceKm, setDistanceKm] = useState('60');

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTxId) {
      toast({ title: 'Select a transaction first', variant: 'warning' });
      return;
    }
    const carrier = DEMO_CARRIERS[carrierIdx];
    const dist = Math.max(5, Number(distanceKm || 40));
    const cost = Math.round(dist * carrier.perKm);
    const res = bookLogistics({
      transactionId: selectedTxId,
      providerName: carrier.providerName,
      vehicleType: carrier.vehicleType,
      distanceKm: dist,
      estimatedCost: cost,
      estimatedDeliveryHours: carrier.hours,
    });
    toast({
      title: res.ok ? 'Transport Scheduled (Demo)' : 'Booking Error',
      description: res.message,
      variant: res.ok ? 'success' : 'error',
    });
  };

  return (
    <PortalLayout allowedRole="buyer">
      <div className="space-y-6">
        <div>
          <Badge variant="amber">Demo Transport Providers</Badge>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#17231B]">
            Logistics & Farm-Gate Dispatch
          </h1>
          <p className="text-sm text-[#55695C]">
            Match won crop lots with demo agro-freight carriers, estimate charges, and track delivery milestones.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Truck className="h-5 w-5 text-[#16A34A]" />
                Book Farm-Gate Pickup
              </CardTitle>
              <CardDescription>
                Rates are demonstration estimates until live carrier APIs are connected.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {myTx.length === 0 ? (
                <p className="text-sm text-[#5A6E60]">
                  Win and confirm a crop auction first to schedule logistics.
                </p>
              ) : (
                <form onSubmit={handleBook} className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold">Won Trade / Lot</label>
                    <SelectInput
                      value={selectedTxId}
                      onChange={(e) => setSelectedTxId(e.target.value)}
                    >
                      {myTx.map((tx) => (
                        <option key={tx.id} value={tx.id}>
                          {tx.cropName} ({tx.quantityQuintals} qtl) — {tx.farmerName}
                        </option>
                      ))}
                    </SelectInput>
                  </div>
                  <div>
                    <label className="text-xs font-semibold">Transport Provider (Demo)</label>
                    <SelectInput
                      value={String(carrierIdx)}
                      onChange={(e) => setCarrierIdx(Number(e.target.value))}
                    >
                      {DEMO_CARRIERS.map((c, idx) => (
                        <option key={c.providerName} value={idx}>
                          {c.providerName} — {c.vehicleType} (₹{c.perKm}/km)
                        </option>
                      ))}
                    </SelectInput>
                  </div>
                  <div>
                    <label className="text-xs font-semibold">Estimated Distance (km)</label>
                    <Input
                      type="number"
                      min={5}
                      value={distanceKm}
                      onChange={(e) => setDistanceKm(e.target.value)}
                    />
                  </div>
                  <div className="rounded-lg bg-[#DCFCE7] p-3 text-xs text-[#14532D] flex justify-between font-semibold">
                    <span>Estimated Freight Cost</span>
                    <span>
                      {formatINR(
                        Math.round(Number(distanceKm || 0) * DEMO_CARRIERS[carrierIdx].perKm)
                      )}
                    </span>
                  </div>
                  <Button type="submit" className="w-full">
                    Schedule Dispatch
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle className="text-base">
                Active Shipments & Tracking ({myLogistics.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {myLogistics.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#5A6E60]">
                  No shipments scheduled yet.
                </p>
              ) : (
                myLogistics.map((log) => {
                  const tx = transactions.find((t) => t.id === log.transactionId);
                  return (
                    <div
                      key={log.id}
                      className="rounded-xl border border-[#E2EBE4] bg-[#F8FAF7] p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-semibold text-[#17231B]">
                            {tx?.cropName || 'Produce Lot'} — {log.providerName}
                          </p>
                          <p className="text-xs text-[#55695C]">
                            {log.vehicleType} • Tracking: <strong>{log.trackingCode}</strong>
                          </p>
                        </div>
                        <Badge variant={log.status === 'delivered' ? 'default' : 'amber'}>
                          {log.status.replace('_', ' ').toUpperCase()}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4C6053]">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#16A34A]" />
                          {log.distanceKm} km • ETA {log.estimatedDeliveryHours} hrs • Freight{' '}
                          {formatINR(log.estimatedCost)}
                        </span>
                        <span>{formatDateTime(log.createdAt)}</span>
                      </div>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {log.status === 'scheduled' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => advanceLogisticsStatus(log.id, 'in_transit')}
                          >
                            Mark In Transit
                          </Button>
                        )}
                        {log.status !== 'delivered' && (
                          <Button
                            size="sm"
                            onClick={() => advanceLogisticsStatus(log.id, 'delivered')}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Confirm Delivery
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </PortalLayout>
  );
}
