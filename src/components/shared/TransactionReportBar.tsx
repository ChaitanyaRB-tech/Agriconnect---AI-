import { useMemo } from 'react';
import { Calendar, Download, FileSpreadsheet, Filter, RotateCcw } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, SelectInput } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/store/AppContext';
import { useToast } from '@/components/ui/toast';
import {
  exportTransactionsCSV,
  generateTransactionReportPDF,
} from '@/lib/pdfGenerator';
import { formatINR } from '@/lib/utils';
import type { Profile, Transaction } from '@/types/domain';

export interface TransactionFilterState {
  fromDate: string;
  toDate: string;
  status: string;
  query: string;
}

export const DEFAULT_TX_FILTERS: TransactionFilterState = {
  fromDate: '',
  toDate: '',
  status: 'ALL',
  query: '',
};

/**
 * Pure helper to apply date-range, payment status, and keyword search filters to transactions.
 */
export function filterTransactions(
  transactions: Transaction[],
  filters: TransactionFilterState
): Transaction[] {
  const q = filters.query.trim().toLowerCase();
  const fromMs = filters.fromDate ? new Date(`${filters.fromDate}T00:00:00`).getTime() : null;
  const toMs = filters.toDate ? new Date(`${filters.toDate}T23:59:59.999`).getTime() : null;

  return transactions.filter((tx) => {
    if (filters.status !== 'ALL' && tx.paymentStatus !== filters.status) {
      return false;
    }

    const txMs = new Date(tx.createdAt).getTime();
    if (fromMs !== null && Number.isFinite(txMs) && txMs < fromMs) {
      return false;
    }
    if (toMs !== null && Number.isFinite(txMs) && txMs > toMs) {
      return false;
    }

    if (q) {
      const hay = `${tx.receiptNumber} ${tx.cropName} ${tx.farmerName} ${tx.buyerName} ${tx.id}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });
}

function toIsoDateInput(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

interface TransactionReportBarProps {
  allTransactions: Transaction[];
  filteredTransactions: Transaction[];
  filters: TransactionFilterState;
  onFiltersChange: (next: TransactionFilterState) => void;
  reportTitle?: string;
  scopeLabel?: string;
  user?: Profile | null;
  csvFilenamePrefix?: string;
}

/**
 * Reusable Automated Transaction Report & Filter Studio bar for Farmer, Buyer, and Admin ledgers.
 */
export function TransactionReportBar({
  allTransactions,
  filteredTransactions,
  filters,
  onFiltersChange,
  reportTitle = 'Automated Transaction & Settlement Report',
  scopeLabel,
  user,
  csvFilenamePrefix = 'agriconnect-transactions',
}: TransactionReportBarProps) {
  const { profiles, logisticsRequests } = useApp();
  const { toast } = useToast();

  const summary = useMemo(() => {
    const totalQuintals = filteredTransactions.reduce((s, t) => s + t.quantityQuintals, 0);
    const settledValue = filteredTransactions
      .filter((t) => t.paymentStatus === 'paid')
      .reduce((s, t) => s + t.totalAmount, 0);
    const activeGross = filteredTransactions
      .filter((t) => t.paymentStatus !== 'refunded')
      .reduce((s, t) => s + t.totalAmount, 0);
    const paidCount = filteredTransactions.filter((t) => t.paymentStatus === 'paid').length;
    const pendingCount = filteredTransactions.filter((t) => t.paymentStatus === 'pending').length;
    return { totalQuintals, settledValue, activeGross, paidCount, pendingCount };
  }, [filteredTransactions]);

  const applyPresetDays = (days: number | 'month' | 'all') => {
    const today = new Date();
    if (days === 'all') {
      onFiltersChange({ ...filters, fromDate: '', toDate: '' });
      return;
    }
    if (days === 'month') {
      const start = new Date(today.getFullYear(), today.getMonth(), 1);
      onFiltersChange({
        ...filters,
        fromDate: toIsoDateInput(start),
        toDate: toIsoDateInput(today),
      });
      return;
    }
    const start = new Date(today);
    start.setDate(start.getDate() - days);
    onFiltersChange({
      ...filters,
      fromDate: toIsoDateInput(start),
      toDate: toIsoDateInput(today),
    });
  };

  const handleDownloadPdfReport = () => {
    const filename = generateTransactionReportPDF({
      transactions: filteredTransactions,
      user,
      title: reportTitle,
      scopeLabel,
      dateRange: {
        from: filters.fromDate || undefined,
        to: filters.toDate || undefined,
      },
      statusFilter: filters.status,
      profiles,
      logisticsRequests,
    });
    toast({
      title: 'Transaction Report PDF Generated',
      description: `Saved ${filename} (${filteredTransactions.length} trade records).`,
      variant: 'success',
    });
  };

  const handleDownloadCsv = () => {
    exportTransactionsCSV(filteredTransactions, csvFilenamePrefix);
    toast({
      title: 'CSV Ledger Exported',
      description: `Exported ${filteredTransactions.length} transactions to CSV.`,
      variant: 'info',
    });
  };

  const hasActiveFilters =
    Boolean(filters.fromDate) ||
    Boolean(filters.toDate) ||
    filters.status !== 'ALL' ||
    Boolean(filters.query.trim());

  return (
    <Card className="border-[#CFE4D4] bg-white">
      <CardHeader className="pb-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Calendar className="h-4 w-4 text-[#16A34A]" />
                Automated Transaction Report Generator
              </CardTitle>
              <Badge variant="default">PDF + CSV</Badge>
            </div>
            <CardDescription className="mt-0.5">
              Filter settlements by date range or status and export an itemized PDF audit statement.
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handleDownloadCsv}
              disabled={allTransactions.length === 0}
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-[#14532D]" />
              Export CSV
            </Button>
            <Button
              size="sm"
              onClick={handleDownloadPdfReport}
              disabled={allTransactions.length === 0}
            >
              <Download className="h-3.5 w-3.5" />
              Download Report PDF
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Preset Quick Filters */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="flex items-center gap-1 font-medium text-[#55695C] mr-1">
              <Filter className="h-3 w-3" /> Range:
            </span>
            <Button
              type="button"
              size="sm"
              variant={!filters.fromDate && !filters.toDate ? 'secondary' : 'outline'}
              className="h-7 px-2.5 text-[11px]"
              onClick={() => applyPresetDays('all')}
            >
              All Dates
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 px-2.5 text-[11px]"
              onClick={() => applyPresetDays(7)}
            >
              Last 7 Days
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 px-2.5 text-[11px]"
              onClick={() => applyPresetDays(30)}
            >
              Last 30 Days
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 px-2.5 text-[11px]"
              onClick={() => applyPresetDays('month')}
            >
              This Month
            </Button>
          </div>

          {hasActiveFilters && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="h-7 px-2 text-[11px] text-[#55695C]"
              onClick={() => onFiltersChange(DEFAULT_TX_FILTERS)}
            >
              <RotateCcw className="h-3 w-3" />
              Reset Filters
            </Button>
          )}
        </div>

        {/* Inputs Grid */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[#55695C]">From Date</label>
            <Input
              type="date"
              aria-label="Report From Date"
              value={filters.fromDate}
              onChange={(e) => onFiltersChange({ ...filters, fromDate: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[#55695C]">To Date</label>
            <Input
              type="date"
              aria-label="Report To Date"
              value={filters.toDate}
              onChange={(e) => onFiltersChange({ ...filters, toDate: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[#55695C]">Payment Status</label>
            <SelectInput
              aria-label="Report Payment Status"
              value={filters.status}
              onChange={(e) => onFiltersChange({ ...filters, status: e.target.value })}
            >
              <option value="ALL">All Statuses</option>
              <option value="paid">Paid / Settled</option>
              <option value="pending">Pending Escrow</option>
              <option value="refunded">Refunded</option>
            </SelectInput>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[#55695C]">Search Ledger</label>
            <Input
              aria-label="Search Transactions"
              value={filters.query}
              onChange={(e) => onFiltersChange({ ...filters, query: e.target.value })}
              placeholder="Receipt #, crop, or party..."
            />
          </div>
        </div>

        {/* Summary Strip */}
        <div className="grid gap-2.5 grid-cols-2 lg:grid-cols-4 rounded-xl border border-[#E2EBE4] bg-[#F8FAF7] p-3 text-xs">
          <div>
            <p className="text-[10px] font-medium uppercase text-[#55695C]">Matching Trades</p>
            <p className="mt-0.5 font-display text-sm font-bold text-[#17231B]">
              {filteredTransactions.length} / {allTransactions.length}
              <span className="ml-1.5 text-[11px] font-normal text-[#55695C]">
                ({summary.paidCount} paid, {summary.pendingCount} pending)
              </span>
            </p>
          </div>
          <div>
            <p className="text-[10px] font-medium uppercase text-[#55695C]">Total Volume</p>
            <p className="mt-0.5 font-display text-sm font-bold text-[#17231B] tabular-nums">
              {summary.totalQuintals.toLocaleString('en-IN')} qtl
            </p>
          </div>
          <div>
            <p className="text-[10px] font-medium uppercase text-[#55695C]">Settled (Paid)</p>
            <p className="mt-0.5 font-display text-sm font-bold text-[#16A34A] tabular-nums">
              {formatINR(summary.settledValue)}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-medium uppercase text-[#55695C]">Active Gross Value</p>
            <p className="mt-0.5 font-display text-sm font-bold text-[#14532D] tabular-nums">
              {formatINR(summary.activeGross)}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
