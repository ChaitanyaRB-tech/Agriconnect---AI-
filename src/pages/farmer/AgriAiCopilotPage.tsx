import React, { useEffect, useMemo, useState } from 'react';
import { Bot, Send, Plus, Sparkles } from 'lucide-react';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, SelectInput } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { SCHEDULED_LANGUAGES } from '@/i18n/languages';
import { useApp } from '@/store/AppContext';
import { queryAiCopilot } from '@/services/aiClient';
import { VoiceMicButton, SpeakButton } from '@/components/shared/VoiceControls';
import type { CopilotAgentType } from '@/types/domain';

const AGENTS: Array<{ id: CopilotAgentType | 'auto'; label: string }> = [
  { id: 'auto', label: 'Auto Orchestrator (All 8 Agents)' },
  { id: 'market_intelligence', label: 'Market Intelligence Agent' },
  { id: 'selling_strategy', label: 'Selling Strategy Agent' },
  { id: 'buyer_negotiation', label: 'Buyer Negotiation Agent' },
  { id: 'crop_doctor', label: 'Crop Doctor Agent' },
  { id: 'weather_advisory', label: 'Weather Advisory Agent' },
  { id: 'logistics', label: 'Logistics Agent' },
  { id: 'marketplace_support', label: 'Marketplace Support Agent' },
  { id: 'language_assistant', label: 'Language Assistant Agent' },
];

const SUGGESTED_QUESTIONS = [
  'Which buyer bid gives me the best net value right now?',
  'I have 45 quintals of Sona Masoori Paddy. Should I sell now or compare mandis?',
  'How many loyalty reward points do I have and what equipment discounts apply?',
  'What is the weather and irrigation advice for my district?',
  'ನನ್ನ ಬೆಳೆಗೆ ಬಂದಿರುವ ಅತ್ಯಧಿಕ ಬಿಡ್ ಎಷ್ಟು?',
  'मेरे खाते में कितने रिवॉर्ड पॉइंट्स हैं और किस फसल पर बोली लगी है?',
];

export function AgriAiCopilotPage() {
  const {
    currentUser,
    language,
    setLanguage,
    listings,
    bids,
    transactions,
    equipment,
    marketPrices,
    chatSessions,
    createChatSession,
    appendChatMessage,
  } = useApp();

  const [selectedAgent, setSelectedAgent] = useState<CopilotAgentType | 'auto'>('auto');
  const [activeSessionId, setActiveSessionId] = useState<string>(() => chatSessions[0]?.id || '');
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);

  useEffect(() => {
    if (!activeSessionId && chatSessions.length === 0) {
      const created = createChatSession('Farm Trading Consultation');
      setActiveSessionId(created.id);
    } else if (!activeSessionId && chatSessions[0]) {
      setActiveSessionId(chatSessions[0].id);
    }
  }, [activeSessionId, chatSessions, createChatSession]);

  const activeSession = useMemo(
    () => chatSessions.find((s) => s.id === activeSessionId) ?? chatSessions[0],
    [chatSessions, activeSessionId]
  );

  const buildPlatformContext = () => {
    const myListings = listings.filter((l) => l.farmerId === currentUser?.id);
    const myListingIds = new Set(myListings.map((l) => l.id));
    const myBids = bids.filter((b) => myListingIds.has(b.listingId));
    return {
      userName: currentUser?.fullName,
      role: currentUser?.role,
      location: currentUser?.location,
      rewardPoints: currentUser?.rewardPoints,
      listings: myListings.map((l) => ({
        id: l.id,
        cropName: l.cropName,
        quantityQuintals: l.quantityQuintals,
        minAcceptablePrice: l.minAcceptablePrice,
        highestBid: l.highestBid,
        bidCount: l.bidCount,
        status: l.status,
        qualityGrade: l.qualityGrade,
      })),
      activeBids: myBids.map((b) => ({
        listingCrop: myListings.find((l) => l.id === b.listingId)?.cropName || 'Crop',
        buyerName: b.buyerBusiness || b.buyerName,
        pricePerQuintal: b.pricePerQuintal,
        totalAmount: b.totalAmount,
        deliveryTerms: b.deliveryTerms,
        status: b.status,
      })),
      transactionsCount: transactions.filter((t) => t.farmerId === currentUser?.id).length,
      equipmentHighlights: equipment.slice(0, 3).map((e) => ({
        name: e.name,
        price: e.price,
        discountPercent: e.discountPercent,
      })),
      referencePrices: marketPrices.slice(0, 4).map((m) => ({
        cropName: m.cropName,
        marketName: m.marketName,
        modalPrice: m.modalPrice,
        source: m.dataSource,
      })),
    };
  };

  const sendMessage = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query || thinking) return;

    let sessionId = activeSession?.id;
    if (!sessionId) {
      const s = createChatSession(query.slice(0, 36));
      sessionId = s.id;
      setActiveSessionId(s.id);
    }

    appendChatMessage(sessionId, { role: 'user', content: query });
    if (!textToSend) setInput('');
    setThinking(true);

    try {
      const res = await queryAiCopilot({
        message: query,
        language,
        explicitAgent: selectedAgent === 'auto' ? undefined : selectedAgent,
        context: buildPlatformContext(),
      });
      appendChatMessage(sessionId, {
        role: 'assistant',
        agentUsed: res.agent,
        agentLabel: res.agentLabel,
        provider: res.provider,
        content: res.reply,
      });
    } catch {
      appendChatMessage(sessionId, {
        role: 'assistant',
        agentUsed: 'marketplace_support',
        agentLabel: 'Agri AI Copilot',
        content: 'Unable to reach AI endpoint right now. Please check your connection and try again.',
      });
    } finally {
      setThinking(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage();
  };

  return (
    <PortalLayout allowedRole="farmer">
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Badge variant="default">Multi-Agent Orchestrator • 8 Specialist Capabilities</Badge>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#17231B]">
              Agri Intelligence AI Copilot
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SelectInput
              aria-label="Copilot Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="h-9 w-44 text-xs"
            >
              {SCHEDULED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name} ({l.nativeName})
                </option>
              ))}
            </SelectInput>
            <SelectInput
              aria-label="Agent Route"
              value={selectedAgent}
              onChange={(e) => setSelectedAgent(e.target.value as CopilotAgentType | 'auto')}
              className="h-9 w-56 text-xs"
            >
              {AGENTS.map((a) => (
                <option key={a.id} value={a.id}>{a.label}</option>
              ))}
            </SelectInput>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          {/* Chat Sessions Sidebar */}
          <Card className="lg:col-span-3">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">Chat History</CardTitle>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    const s = createChatSession(`Session ${chatSessions.length + 1}`);
                    setActiveSessionId(s.id);
                  }}
                >
                  <Plus className="h-3.5 w-3.5" />
                  New
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-1.5">
              {chatSessions.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveSessionId(s.id)}
                  className={`w-full rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                    activeSession?.id === s.id
                      ? 'bg-[#DCFCE7] font-semibold text-[#14532D]'
                      : 'hover:bg-[#F1F6F2] text-[#394E40]'
                  }`}
                >
                  <p className="truncate">{s.title}</p>
                  <p className="text-[10px] text-[#55695C]">{s.messages.length} messages</p>
                </button>
              ))}
            </CardContent>
          </Card>

          {/* Main Chat Panel */}
          <Card className="lg:col-span-9 flex flex-col min-h-[540px]">
            <CardContent className="p-4 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-3 flex-1 overflow-y-auto max-h-[420px] pr-1">
                {!activeSession || activeSession.messages.length === 0 ? (
                  <div className="rounded-xl border border-[#DCE8DF] bg-[#F8FAF7] p-5 space-y-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#14532D]">
                      <Bot className="h-5 w-5 text-[#16A34A]" />
                      Ask anything about your crops, bids, rewards, weather, or mandis
                    </div>
                    <p className="text-xs text-[#55695C]">
                      Agri Copilot reads your real listings, active buyer bids, reward points, and
                      reference market benchmarks via our secure server endpoint.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {SUGGESTED_QUESTIONS.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => void sendMessage(q)}
                          className="rounded-lg border border-[#CFE4D4] bg-white px-3 py-1.5 text-left text-xs font-medium text-[#14532D] hover:bg-[#DCFCE7]/50 transition-colors"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  activeSession.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                          m.role === 'user'
                            ? 'bg-[#14532D] text-white'
                            : 'border border-[#DCE6DF] bg-[#F8FAF7] text-[#17231B]'
                        }`}
                      >
                        {m.role === 'assistant' && (
                          <div className="mb-1.5 flex items-center justify-between gap-3">
                            <span className="inline-flex items-center gap-1 font-semibold text-[#16A34A]">
                              <Sparkles className="h-3 w-3" />
                              {m.agentLabel || 'Agri Copilot'}
                            </span>
                            <SpeakButton text={m.content} />
                          </div>
                        )}
                        <div className="whitespace-pre-line">{m.content}</div>
                      </div>
                    </div>
                  ))
                )}

                {thinking && (
                  <div className="flex justify-start">
                    <div className="rounded-2xl border border-[#DCE6DF] bg-[#F8FAF7] px-4 py-2.5 text-xs text-[#55695C]">
                      Routing to specialist agent & querying platform context...
                    </div>
                  </div>
                )}
              </div>

              <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-[#E6EFE8] pt-3">
                <VoiceMicButton
                  onTranscript={(transcript) => setInput((prev) => (prev ? `${prev} ${transcript}` : transcript))}
                  disabled={thinking}
                />
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask in English, Kannada, Hindi, or any Indian language..."
                  className="flex-1"
                />
                <Button type="submit" disabled={thinking || !input.trim()}>
                  <Send className="h-4 w-4" />
                  Send
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </PortalLayout>
  );
}
