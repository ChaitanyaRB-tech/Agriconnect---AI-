import { useMemo, useState } from 'react';
import { Download, Receipt, RotateCcw } from 'lucide-react';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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

export function AdminTransactionsPage() {
  const { currentUser, transactions, refundTransaction } = useApp();
  const { toast } = useToast();
  const { downloadInvoicePdf } = useInvoiceActions();

  const [filters, setFilters] = useState(DEFAULT_TX_FILTERS);
  const filteredTx = useMemo(() => filterTransactions(transactions, filters), [transactions, filters]);
  const [invoiceTx, setInvoiceTx] = useState<Transaction | null>(null);

  return (
    <PortalLayout allowedRole="admin">
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#17231B]">
            Transaction &amp; Escrow Audit
          </h1>
          <p className="text-sm text-[#55695C]">
            Verify accepted bid settlements, generate automated PDF audit reports &amp; invoices, and process buyer wallet refunds.
          </p>
        </div>

        <TransactionReportBar
          allTransactions={transactions}
          filteredTransactions={filteredTx}
          filters={filters}
          onFiltersChange={setFilters}
          reportTitle="Platform-Wide Audit & Settlement Report"
          scopeLabel="AgriConnect AI Governance Escrow Ledger"
          user={currentUser}
          csvFilenamePrefix="admin-platform-transactions"
        />

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Receipt className="h-4 w-4 text-[#16A34A]" />
              Platform Transactions ({filteredTx.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {filteredTx.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#55695C]">
                No platform transactions match your current filter.
              </p>
            ) : (
              filteredTx.map((tx) => (
                <div
                  key={tx.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2EBE4] bg-[#F8FAF7] p-4 text-sm"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-[#17231B]">
                        {tx.cropName} ({tx.quantityQuintals} qtl)
                      </p>
                      <Badge
                        variant={
                          tx.paymentStatus === 'paid'
                            ? 'default'
                            : tx.paymentStatus === 'pending'
                              ? 'amber'
                              : 'muted'
                        }
                      >
                        {tx.paymentStatus.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-[#55695C]">
                      Farmer: {tx.farmerName} • Buyer: {tx.buyerName} • {tx.receiptNumber} •{' '}
                      {formatDateTime(tx.createdAt)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-base font-bold text-[#14532D] mr-1">
                      {formatINR(tx.totalAmount)}
                    </span>
                    <Button size="sm" onClick={() => downloadInvoicePdf(tx)}>
                      <Download className="h-3.5 w-3.5" />
                      PDF Invoice
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setInvoiceTx(tx)}>
                      <Receipt className="h-3.5 w-3.5" />
                      Inspect
                    </Button>
                    {tx.paymentStatus === 'paid' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const res = refundTransaction(tx.id);
                          toast({
                            title: res.ok ? 'Refund Executed' : 'Refund Error',
                            description: res.message,
                            variant: res.ok ? 'success' : 'error',
                          });
                        }}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Issue Refund
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <InvoiceDialog
        transaction={invoiceTx}
        open={Boolean(invoiceTx)}
        onOpenChange={(o) => !o && setInvoiceTx(null)}
      />
    </PortalLayout>
  );
}
