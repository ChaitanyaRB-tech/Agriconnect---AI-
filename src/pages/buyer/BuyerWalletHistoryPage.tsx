import { useMemo, useState } from 'react';
import { History, Download } from 'lucide-react';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, SelectInput } from '@/components/ui/input';
import { useApp } from '@/store/AppContext';
import { downloadTextFile, formatDateTime, formatINR } from '@/lib/utils';

export function BuyerWalletHistoryPage() {
  const { currentUser, walletTransactions } = useApp();
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    return walletTransactions
      .filter((w) => w.buyerId === currentUser?.id)
      .filter((w) => typeFilter === 'ALL' || w.type === typeFilter)
      .filter(
        (w) =>
          !query ||
          w.description.toLowerCase().includes(query.toLowerCase()) ||
          w.referenceId.toLowerCase().includes(query.toLowerCase())
      );
  }, [walletTransactions, currentUser?.id, typeFilter, query]);

  const exportCsv = () => {
    const header = 'ID,Type,Amount,Method,Reference,Description,Status,Date\n';
    const rows = filtered
      .map(
        (w) =>
          `${w.id},${w.type},${w.amount},"${w.paymentMethod}",${w.referenceId},"${w.description}",${w.status},${w.createdAt}`
      )
      .join('\n');
    downloadTextFile('buyer-wallet-ledger.csv', header + rows, 'text/csv');
  };

  return (
    <PortalLayout allowedRole="buyer">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#17231B]">
              Prepaid Wallet Transaction Ledger
            </h1>
            <p className="text-sm text-[#55695C]">
              Audit trail of all sandbox top-ups, auction settlements, and refund credits.
            </p>
          </div>
          <Button variant="outline" onClick={exportCsv}>
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>

        <Card>
          <CardContent className="flex flex-wrap gap-3 p-4">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search reference ID or description..."
              className="flex-1 min-w-[200px]"
            />
            <SelectInput
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-48"
            >
              <option value="ALL">All Types</option>
              <option value="topup">Top-ups</option>
              <option value="payment">Payments</option>
              <option value="refund">Refunds</option>
            </SelectInput>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <History className="h-4 w-4 text-[#16A34A]" />
              Ledger Entries ({filtered.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {filtered.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#5A6E60]">No matching ledger records.</p>
            ) : (
              filtered.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2EBE4] bg-[#F8FAF7] p-3.5 text-sm"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          item.type === 'topup'
                            ? 'default'
                            : item.type === 'refund'
                              ? 'blue'
                              : 'amber'
                        }
                      >
                        {item.type.toUpperCase()}
                      </Badge>
                      <span className="font-semibold text-[#17231B]">{item.description}</span>
                    </div>
                    <p className="mt-1 text-xs text-[#55695C]">
                      {item.paymentMethod} • Ref: {item.referenceId} • {formatDateTime(item.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className={`font-display text-base font-bold ${
                        item.type === 'payment' || item.type === 'hold'
                          ? 'text-red-700'
                          : 'text-[#16A34A]'
                      }`}
                    >
                      {item.type === 'payment' || item.type === 'hold' ? '-' : '+'}
                      {formatINR(item.amount)}
                    </p>
                    <p className="text-[11px] uppercase text-[#5A6E60]">{item.status}</p>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </PortalLayout>
  );
}
