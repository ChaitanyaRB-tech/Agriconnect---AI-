import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Mic,
  MicOff,
  X,
  Volume2,
  VolumeX,
  Bot,
  Loader2,
  Minimize2,
  Maximize2,
  Globe,
  ChevronDown,
  Sparkles,
  Send,
  Sprout,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  isSpeechRecognitionSupported,
  primeAudioPlayback,
  speakText,
  startVoiceRecognition,
  stopSpeaking,
} from '@/lib/speech';
import { useApp } from '@/store/AppContext';
import { queryAiCopilot } from '@/services/aiClient';
import { formatINR } from '@/lib/utils';
import { SCHEDULED_LANGUAGES } from '@/i18n/languages';

interface VoiceMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  agent?: string;
  time: string;
}

const QUICK_PROMPTS: { icon: string; text: string }[] = [
  { icon: '🌾', text: 'Show me current paddy market prices' },
  { icon: '💰', text: 'What is my wallet balance and pending deals?' },
  { icon: '🩺', text: 'How do I use AI Crop Doctor?' },
  { icon: '🎯', text: 'Help me find the best buyer for my onions' },
];

function now(): string {
  return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

export function GlobalAiVoiceAssistant() {
  const location = useLocation();
  const {
    currentUser,
    language,
    setLanguage,
    listings,
    bids,
    wallets,
    marketPrices,
    transactions,
    rewards,
  } = useApp();

  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [messages, setMessages] = useState<VoiceMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `🌱 Namaste! I'm Agri Copilot — your AI farming assistant.\n\nI can help you understand market prices, compare buyer bids, diagnose crop diseases, navigate the platform, explain your rewards, and much more.\n\nTap the microphone to speak, or type your question below!`,
      time: now(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [showLangPicker, setShowLangPicker] = useState(false);
  const [stopListenFn, setStopListenFn] = useState<(() => void) | null>(null);
  const [pulse, setPulse] = useState(false);

  const messagesScrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const speechRecognitionOk = isSpeechRecognitionSupported();

  // Scroll strictly inside the widget container
  useEffect(() => {
    const el = messagesScrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, loading, listening]);

  // Pulse the FAB to attract attention after 3s
  useEffect(() => {
    const t = setTimeout(() => setPulse(true), 3000);
    const t2 = setTimeout(() => setPulse(false), 7000);
    return () => {
      clearTimeout(t);
      clearTimeout(t2);
    };
  }, []);

  const buildContext = useCallback(() => {
    const wallet = wallets.find((w) => w.buyerId === currentUser?.id);
    const myListings = listings.filter((l) => l.farmerId === currentUser?.id);
    const myBids = bids.filter((b) => b.buyerId === currentUser?.id);
    const myTx = transactions.filter(
      (t) => t.farmerId === currentUser?.id || t.buyerId === currentUser?.id
    );
    const userRewards = rewards.filter((r) => r.farmerId === currentUser?.id);
    const totalPoints = userRewards.reduce((acc, r) => acc + r.points, 0);

    return {
      userName: currentUser?.businessName || currentUser?.fullName,
      role: currentUser?.role,
      location: currentUser?.location,
      rewardPoints: currentUser ? totalPoints : undefined,
      walletBalance: wallet?.balance,
      listings: myListings.slice(0, 6).map((l) => ({
        id: l.id,
        cropName: l.cropName,
        quantityQuintals: l.quantityQuintals,
        minAcceptablePrice: l.minAcceptablePrice,
        highestBid: l.highestBid,
        bidCount: l.bidCount,
        status: l.status,
        qualityGrade: l.qualityGrade,
      })),
      activeBids: myBids.slice(0, 6).map((b) => ({
        listingCrop: listings.find((l) => l.id === b.listingId)?.cropName || 'Crop',
        buyerName: b.buyerName,
        pricePerQuintal: b.pricePerQuintal,
        totalAmount: b.totalAmount,
        deliveryTerms: b.deliveryTerms,
        status: b.status,
      })),
      transactionsCount: myTx.length,
      referencePrices: marketPrices.slice(0, 6).map((m) => ({
        cropName: m.cropName,
        marketName: m.marketName,
        modalPrice: m.modalPrice,
        source: m.dataSource,
      })),
    };
  }, [currentUser, listings, bids, wallets, transactions, rewards, marketPrices]);

  const sendMessage = useCallback(
    async (text: string) => {
      const clean = text.trim();
      if (!clean || loading) return;

      primeAudioPlayback();
      const userMsg: VoiceMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: clean,
        time: now(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setInput('');
      setLoading(true);

      try {
        const res = await queryAiCopilot({
          message: clean,
          language,
          context: buildContext(),
        });

        const assistantMsg: VoiceMessage = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: res.reply,
          agent: res.agentLabel,
          time: now(),
        };
        setMessages((prev) => [...prev, assistantMsg]);

        if (autoSpeak) {
          speakText(res.reply, language, {
            onStart: () => setSpeaking(true),
            onEnd: () => setSpeaking(false),
            onError: () => setSpeaking(false),
          });
        }
      } catch {
        // graceful local fallback
        const wallet = wallets.find((w) => w.buyerId === currentUser?.id);
        const openLots = listings.filter((l) => l.status === 'open').length;
        const fallback =
          currentUser
            ? `Here's a quick snapshot of your platform status:\n• Role: ${currentUser.role}\n• Open crop lots: ${openLots}\n• Wallet balance: ${formatINR(wallet?.balance ?? 0)}\n• Reference market data loaded for ${marketPrices.length} crop-market pairs.\n\nFor AI analysis (Gemini), please configure GEMINI_API_KEY in .env.local.`
            : `Welcome to AgriConnect AI! Sign in as a farmer, buyer, or use the demo logins on the Login page to explore the full platform. Farmers join free — no registration cost.`;

        const fallbackMsg: VoiceMessage = {
          id: `f-${Date.now()}`,
          role: 'assistant',
          text: fallback,
          agent: 'Local Platform Snapshot',
          time: now(),
        };
        setMessages((prev) => [...prev, fallbackMsg]);
      } finally {
        setLoading(false);
      }
    },
    [loading, language, buildContext, autoSpeak, wallets, listings, marketPrices, currentUser]
  );

  const handleVoiceToggle = useCallback(() => {
    primeAudioPlayback();
    if (listening && stopListenFn) {
      stopListenFn();
      setListening(false);
      setStopListenFn(null);
      return;
    }
    if (!speechRecognitionOk) {
      setMessages((prev) => [
        ...prev,
        {
          id: `sys-${Date.now()}`,
          role: 'assistant',
          text: '🎤 Voice input is not supported in this browser. Please use Chrome or Edge, or type your question below.',
          time: now(),
        },
      ]);
      return;
    }
    setListening(true);
    const stop = startVoiceRecognition({
      languageCode: language,
      onResult: (transcript) => {
        setListening(false);
        setStopListenFn(null);
        void sendMessage(transcript);
      },
      onError: (msg) => {
        setListening(false);
        setStopListenFn(null);
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            text: `🎤 ${msg}`,
            time: now(),
          },
        ]);
      },
      onEnd: () => setListening(false),
    });
    if (stop) setStopListenFn(() => stop);
  }, [listening, stopListenFn, speechRecognitionOk, language, sendMessage]);

  const handleSpeakLast = () => {
    primeAudioPlayback();
    const lastAssistant = [...messages].reverse().find((m) => m.role === 'assistant');
    if (!lastAssistant) return;
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    speakText(lastAssistant.text, language, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  // Prevent overlaying on dedicated Customer Care support pages
  if (location.pathname.includes('customer-care')) {
    return null;
  }

  return (
    <>
      {/* Floating Action Button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className={cn(
            'fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#14532D] text-white shadow-xl transition-all duration-300 hover:bg-[#166534] hover:scale-105 focus:outline-none focus:ring-4 focus:ring-[#16A34A]/40',
            pulse && 'ring-4 ring-[#16A34A]/60 ring-offset-2 scale-105'
          )}
          title="Open AI Voice Assistant"
          aria-label="Open Agri Copilot AI Voice Assistant"
        >
          <div className="relative">
            <Bot className="h-7 w-7" />
            <span className="absolute -right-1 -top-1 flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#F59E0B] opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-[#F59E0B]" />
            </span>
          </div>
        </button>
      )}

      {/* Voice Assistant Panel */}
      {open && (
        <div
          className={cn(
            'fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col rounded-2xl border border-[#D5E2D8] bg-white shadow-2xl transition-all duration-300',
            minimized ? 'h-14 w-72' : 'h-[min(560px,82vh)] w-[min(92vw,390px)] sm:w-[420px]'
          )}
        >
          {/* Header */}
          <div className="flex h-14 shrink-0 items-center gap-3 rounded-t-2xl bg-[#14532D] px-4 text-white">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15">
              <Sprout className="h-5 w-5 text-[#DCFCE7]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold leading-none">Agri Copilot</p>
              <p className="mt-0.5 text-[10px] text-[#DCFCE7]/80 leading-none">
                AI Voice Assistant • {SCHEDULED_LANGUAGES.find((l) => l.code === language)?.nativeName || 'English'}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {/* Language switcher */}
              <div className="relative">
                <button
                  onClick={() => setShowLangPicker(!showLangPicker)}
                  className="flex items-center gap-1 rounded-lg bg-white/15 px-2 py-1 text-[11px] font-medium hover:bg-white/25 transition-colors"
                  title="Change language"
                >
                  <Globe className="h-3.5 w-3.5" />
                  {language.toUpperCase()}
                  <ChevronDown className="h-3 w-3" />
                </button>
                {showLangPicker && (
                  <div className="absolute right-0 top-9 z-50 max-h-56 w-56 overflow-y-auto rounded-xl border border-[#DCE6DF] bg-white shadow-xl">
                    {SCHEDULED_LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setLanguage(lang.code);
                          setShowLangPicker(false);
                        }}
                        className={cn(
                          'flex w-full items-center justify-between gap-2 px-3 py-2.5 text-xs hover:bg-[#F1F6F2] transition-colors',
                          language === lang.code && 'bg-[#DCFCE7] font-semibold text-[#14532D]'
                        )}
                      >
                        <span className="text-[#17231B]">{lang.name}</span>
                        <span className="text-[#5A6E60]">{lang.nativeName}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={() => setMinimized(!minimized)}
                className="rounded-lg bg-white/15 p-1.5 hover:bg-white/25 transition-colors"
                title={minimized ? 'Maximize' : 'Minimize'}
              >
                {minimized ? <Maximize2 className="h-3.5 w-3.5" /> : <Minimize2 className="h-3.5 w-3.5" />}
              </button>
              <button
                onClick={() => {
                  setOpen(false);
                  setMinimized(false);
                  stopSpeaking();
                  if (listening && stopListenFn) stopListenFn();
                }}
                className="rounded-lg bg-white/15 p-1.5 hover:bg-red-500/40 transition-colors"
                title="Close"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {!minimized && (
            <>
              {/* Quick Prompts (only when no real messages) */}
              {messages.length <= 1 && (
                <div className="flex shrink-0 flex-wrap gap-2 border-b border-[#E6EEE8] bg-[#F8FAF7] px-3 py-2.5">
                  {QUICK_PROMPTS.map((qp) => (
                    <button
                      key={qp.text}
                      onClick={() => void sendMessage(qp.text)}
                      className="flex items-center gap-1.5 rounded-full border border-[#D5E2D8] bg-white px-2.5 py-1 text-[11px] font-medium text-[#17231B] hover:bg-[#DCFCE7] hover:border-[#16A34A] transition-colors"
                    >
                      <span>{qp.icon}</span>
                      {qp.text}
                    </button>
                  ))}
                </div>
              )}

              {/* Messages */}
              <div ref={messagesScrollRef} className="flex-1 overflow-y-auto space-y-3 px-3 py-3">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      'flex flex-col gap-1 max-w-[90%] text-sm',
                      msg.role === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
                    )}
                  >
                    {msg.agent && (
                      <div className="flex items-center gap-1 text-[10px] font-semibold text-[#16A34A]">
                        <Sparkles className="h-3 w-3" />
                        {msg.agent}
                      </div>
                    )}
                    <div
                      className={cn(
                        'rounded-2xl px-3.5 py-2.5 leading-relaxed',
                        msg.role === 'user'
                          ? 'bg-[#14532D] text-white rounded-tr-sm'
                          : 'bg-[#F1F6F2] text-[#17231B] border border-[#E2EBE4] rounded-tl-sm'
                      )}
                    >
                      <p className="whitespace-pre-line text-[13px]">{msg.text}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-[#8AA091]">{msg.time}</span>
                      {msg.role === 'assistant' && (
                        <button
                          type="button"
                          onClick={() => {
                            primeAudioPlayback();
                            speakText(msg.text, language, {
                              onStart: () => setSpeaking(true),
                              onEnd: () => setSpeaking(false),
                              onError: () => setSpeaking(false),
                            });
                          }}
                          className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#16A34A] hover:underline"
                        >
                          <Volume2 className="h-3 w-3" /> Listen
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {listening && (
                  <div className="mr-auto flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                    <div className="flex gap-0.5">
                      {[0, 150, 300].map((delay) => (
                        <span
                          key={delay}
                          className="inline-block h-3 w-1 animate-bounce rounded-full bg-red-500"
                          style={{ animationDelay: `${delay}ms` }}
                        />
                      ))}
                    </div>
                    Listening in {SCHEDULED_LANGUAGES.find((l) => l.code === language)?.name || 'English'}...
                  </div>
                )}

                {loading && (
                  <div className="mr-auto flex items-center gap-2 rounded-2xl border border-[#E2EBE4] bg-[#F1F6F2] px-3.5 py-2.5 text-xs text-[#55695C]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#16A34A]" />
                    Agri Copilot is thinking...
                  </div>
                )}
              </div>

              {/* Controls & Input */}
              <div className="shrink-0 border-t border-[#E6EEE8] bg-[#F8FAF7] p-3 space-y-2 rounded-b-2xl">
                {/* Toolbar */}
                <div className="flex items-center gap-2">
                  {/* Mic Button */}
                  <button
                    onClick={handleVoiceToggle}
                    className={cn(
                      'flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-200',
                      listening
                        ? 'border-red-300 bg-red-500 text-white shadow-lg shadow-red-200 scale-110'
                        : speechRecognitionOk
                          ? 'border-[#D5E2D8] bg-white text-[#16A34A] hover:bg-[#DCFCE7]'
                          : 'border-[#E0E0E0] bg-[#F5F5F5] text-[#BDBDBD] cursor-not-allowed'
                    )}
                    title={
                      !speechRecognitionOk
                        ? 'Speech recognition not supported — type instead'
                        : listening
                          ? 'Stop listening'
                          : `Speak in ${SCHEDULED_LANGUAGES.find((l) => l.code === language)?.name || 'English'}`
                    }
                  >
                    {listening ? (
                      <MicOff className="h-5 w-5" />
                    ) : (
                      <Mic className="h-5 w-5" />
                    )}
                  </button>

                  {/* Text Input */}
                  <form onSubmit={handleSubmit} className="flex flex-1 items-center gap-2">
                    <input
                      ref={inputRef}
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder={
                        listening
                          ? 'Listening...'
                          : 'Ask anything about your farm, market or bids...'
                      }
                      disabled={listening}
                      className="flex-1 rounded-xl border border-[#D5E2D8] bg-white px-3.5 py-2 text-sm text-[#17231B] placeholder:text-[#8AA091] focus:border-[#16A34A] focus:outline-none focus:ring-2 focus:ring-[#16A34A]/20 disabled:bg-[#F5F5F5]"
                    />
                    <button
                      type="submit"
                      disabled={!input.trim() || loading}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#16A34A] text-white transition-all hover:bg-[#15803D] disabled:opacity-40"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </form>
                </div>

                {/* Audio toggle */}
                <div className="flex items-center gap-3 pl-1">
                  <button
                    onClick={handleSpeakLast}
                    disabled={messages.filter((m) => m.role === 'assistant').length === 0}
                    className="flex items-center gap-1.5 text-[11px] text-[#55695C] hover:text-[#14532D] disabled:opacity-40 transition-colors"
                  >
                    {speaking ? (
                      <VolumeX className="h-3.5 w-3.5 text-[#F59E0B]" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5 text-[#16A34A]" />
                    )}
                    {speaking ? 'Stop audio' : 'Speak last reply'}
                  </button>

                  <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-[#55695C]">
                    <div
                      onClick={() => setAutoSpeak(!autoSpeak)}
                      className={cn(
                        'relative inline-flex h-4 w-7 cursor-pointer rounded-full transition-colors',
                        autoSpeak ? 'bg-[#16A34A]' : 'bg-[#D5E2D8]'
                      )}
                    >
                      <span
                        className={cn(
                          'absolute top-0.5 h-3 w-3 rounded-full bg-white shadow transition-transform',
                          autoSpeak ? 'translate-x-3' : 'translate-x-0.5'
                        )}
                      />
                    </div>
                    Auto-speak replies
                  </label>

                  <span className="ml-auto text-[10px] text-[#8AA091]">
                    {speechRecognitionOk ? '🎤 Voice ready' : '⌨️ Type mode'}
                  </span>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
