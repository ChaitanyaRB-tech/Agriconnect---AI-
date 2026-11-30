import { useState } from 'react';
import { Sparkles, Send, Bot, Loader2 } from 'lucide-react';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/store/AppContext';
import { queryAiCopilot } from '@/services/aiClient';
import { formatINR } from '@/lib/utils';

const PROMPTS = [
  'Which open onion or paddy lots offer the best spread below Agmarknet modal rates?',
  'Recommend a fair winning bid strategy for Sona Masoori Paddy in Shivamogga.',
  'How much balance do I have in my wallet and what pending deals need settlement?',
];

export function BuyerAiBidAssistantPage() {
  const { currentUser, language, listings, bids, wallets, marketPrices, transactions } = useApp();
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<
    Array<{ role: 'user' | 'assistant'; text: string; agent?: string; provider?: string }>
  >([
    {
      role: 'assistant',
      agent: 'Market Intelligence & Buyer Copilot',
      text: 'Welcome to the AI Buyer Bid Assistant. Ask me to evaluate open crop lots, compare Agmarknet benchmarks, or calculate fair procurement bid bands using your live wallet and auction data.',
    },
  ]);

  const wallet = wallets.find((w) => w.buyerId === currentUser?.id);

  const ask = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean || loading) return;
    setMessages((prev) => [...prev, { role: 'user', text: clean }]);
    setQuestion('');
    setLoading(true);
    try {
      const res = await queryAiCopilot({
        message: clean,
        language,
        explicitAgent: 'buyer_negotiation',
        context: {
          userName: currentUser?.businessName || currentUser?.fullName,
          role: 'buyer',
          location: currentUser?.location,
          walletBalance: wallet?.balance ?? 0,
          transactionsCount: transactions.filter((t) => t.buyerId === currentUser?.id).length,
          listings: listings.slice(0, 8).map((l) => ({
            id: l.id,
            cropName: l.cropName,
            quantityQuintals: l.quantityQuintals,
            minAcceptablePrice: l.minAcceptablePrice,
            highestBid: l.highestBid,
            bidCount: l.bidCount,
            status: l.status,
            qualityGrade: l.qualityGrade,
          })),
          activeBids: bids.slice(0, 8).map((b) => ({
            listingCrop: listings.find((l) => l.id === b.listingId)?.cropName || 'Crop',
            buyerName: b.buyerName,
            pricePerQuintal: b.pricePerQuintal,
            totalAmount: b.totalAmount,
            deliveryTerms: b.deliveryTerms,
            status: b.status,
          })),
          referencePrices: marketPrices.slice(0, 8).map((m) => ({
            cropName: m.cropName,
            marketName: m.marketName,
            modalPrice: m.modalPrice,
            source: m.dataSource,
          })),
        },
      });
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: res.reply, agent: res.agentLabel, provider: res.provider },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          agent: 'Local Analytical Fallback',
          text: `Your current wallet balance is ${formatINR(wallet?.balance ?? 0)}. There are ${
            listings.filter((l) => l.status === 'open').length
          } open lots. Compare floor prices against Agmarknet reference rates before placing incremental bids (+₹50/qtl).`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PortalLayout allowedRole="buyer">
      <div className="space-y-6">
        <div>
          <Badge variant="default">Buyer AI Intelligence</Badge>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#17231B]">
            AI Procurement & Bid Assistant
          </h1>
          <p className="text-sm text-[#55695C]">
            Context-aware procurement intelligence grounded in live listings, competing bids, and your wallet balance.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {PROMPTS.map((p) => (
            <Button key={p} size="sm" variant="outline" onClick={() => void ask(p)}>
              <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
              {p}
            </Button>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Bot className="h-5 w-5 text-[#16A34A]" />
              Procurement Copilot Thread
            </CardTitle>
            <CardDescription>
              Advisory suggestions only — the buyer always confirms and submits bids manually.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl p-3.5 text-sm ${
                    m.role === 'user'
                      ? 'ml-auto max-w-[82%] bg-[#14532D] text-white'
                      : 'mr-auto max-w-[90%] border border-[#DCE6DF] bg-[#F8FAF7] text-[#17231B]'
                  }`}
                >
                  {m.agent && (
                    <div className="mb-1 flex items-center gap-2 text-[11px] font-semibold text-[#16A34A]">
                      <span>{m.agent}</span>
                      {m.provider && <Badge variant="outline">{m.provider}</Badge>}
                    </div>
                  )}
                  <p className="whitespace-pre-line leading-relaxed">{m.text}</p>
                </div>
              ))}
              {loading && (
                <div className="flex items-center gap-2 text-xs text-[#55695C]">
                  <Loader2 className="h-4 w-4 animate-spin text-[#16A34A]" />
                  Analyzing open lots and mandi spreads...
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void ask(question);
              }}
              className="flex gap-2"
            >
              <Input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask about fair bid range, crop quality grades, or market spreads..."
              />
              <Button type="submit" disabled={loading}>
                <Send className="h-4 w-4" />
                Ask AI
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </PortalLayout>
  );
}
