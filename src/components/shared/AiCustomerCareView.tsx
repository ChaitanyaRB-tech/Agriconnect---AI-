import { useState, useRef, useCallback, useEffect } from 'react';
import {
  Phone,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Bot,
  Globe,
  ChevronDown,
  Sparkles,
  PhoneCall,
  PhoneOff,
  Loader2,
  CheckCircle2,
  HelpCircle,
  MessageSquare,
  Headphones,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/store/AppContext';
import { CUSTOMER_CARE_GREETINGS, SCHEDULED_LANGUAGES } from '@/i18n/languages';
import {
  isSpeechRecognitionSupported,
  primeAudioPlayback,
  startVoiceRecognition,
  speakText,
  stopSpeaking,
} from '@/lib/speech';
import { queryAiCopilot } from '@/services/aiClient';
import { cn } from '@/lib/utils';

const CUSTOMER_CARE_NUMBER = '1800-AGRI-AI';
const REAL_NUMBER = '1800-247-4224';

interface CallMessage {
  id: string;
  role: 'system' | 'user' | 'ai';
  text: string;
  time: string;
}

const FAQ_TOPICS = [
  { icon: '🌾', q: 'How do I list my crop for live bidding?' },
  { icon: '💰', q: 'How does the buyer prepaid wallet work?' },
  { icon: '🩺', q: 'How to use AI Crop Doctor for leaf diseases?' },
  { icon: '🏆', q: 'How do I earn and redeem loyalty reward points?' },
  { icon: '📦', q: 'How do I track and book agricultural logistics?' },
  { icon: '🤝', q: 'How do I accept or reject a competing buyer bid?' },
];

function nowTime() {
  return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

export function AiCustomerCareView() {
  const { currentUser, language, setLanguage, listings, bids, wallets, marketPrices, transactions, rewards } = useApp();

  const [callActive, setCallActive] = useState(false);
  const [messages, setMessages] = useState<CallMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [showLangPicker, setShowLangPicker] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [stopListenFn, setStopListenFn] = useState<(() => void) | null>(null);
  const [micBlockedReason, setMicBlockedReason] = useState<string | null>(null);

  const messagesScrollRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const inFlightRef = useRef(false);
  const micOk = isSpeechRecognitionSupported();

  // Scroll strictly inside the chat panel without scrolling the outer window
  useEffect(() => {
    const el = messagesScrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, loading, listening]);

  useEffect(() => {
    if (callActive) {
      timerRef.current = setInterval(() => setCallDuration((d) => d + 1), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setCallDuration(0);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [callActive]);

  const formatDuration = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const getGreetingFor = useCallback(
    (langCode: string) => CUSTOMER_CARE_GREETINGS[langCode] ?? CUSTOMER_CARE_GREETINGS.en,
    []
  );

  const startCall = useCallback(
    (suppressGreetingAudio = false) => {
      primeAudioPlayback();
      const greet = getGreetingFor(language);
      setCallActive(true);
      setMessages([
        {
          id: 'greet',
          role: 'ai',
          text: greet,
          time: nowTime(),
        },
      ]);
      if (autoSpeak && !suppressGreetingAudio) {
        speakText(greet, language, {
          onStart: () => setSpeaking(true),
          onEnd: () => setSpeaking(false),
          onError: () => setSpeaking(false),
        });
      }
    },
    [getGreetingFor, language, autoSpeak]
  );

  const endCall = useCallback(() => {
    stopSpeaking();
    if (stopListenFn) {
      stopListenFn();
      setStopListenFn(null);
    }
    setListening(false);
    setSpeaking(false);
    setCallActive(false);
    setMessages([]);
  }, [stopListenFn]);

  const buildContext = useCallback(() => {
    const wallet = wallets.find((w) => w.buyerId === currentUser?.id);
    const myListings = listings.filter((l) => l.farmerId === currentUser?.id).slice(0, 4);
    const myBids = bids.filter((b) => b.buyerId === currentUser?.id).slice(0, 4);
    const myTx = transactions.filter(
      (t) => t.farmerId === currentUser?.id || t.buyerId === currentUser?.id
    );
    const userRewards = rewards.filter((r) => r.farmerId === currentUser?.id);
    return {
      userName: currentUser?.businessName || currentUser?.fullName,
      role: currentUser?.role,
      location: currentUser?.location,
      rewardPoints: userRewards.reduce((acc, r) => acc + r.points, 0),
      walletBalance: wallet?.balance,
      listings: myListings.map((l) => ({
        id: l.id,
        cropName: l.cropName,
        status: l.status as string,
        highestBid: l.highestBid,
        bidCount: l.bidCount,
        minAcceptablePrice: l.minAcceptablePrice,
        qualityGrade: l.qualityGrade as string,
        quantityQuintals: l.quantityQuintals,
      })),
      activeBids: myBids.map((b) => ({
        listingCrop: listings.find((l) => l.id === b.listingId)?.cropName || 'Crop',
        buyerName: b.buyerName,
        pricePerQuintal: b.pricePerQuintal,
        totalAmount: b.totalAmount,
        deliveryTerms: b.deliveryTerms,
        status: b.status,
      })),
      transactionsCount: myTx.length,
      referencePrices: marketPrices.slice(0, 5).map((m) => ({
        cropName: m.cropName,
        marketName: m.marketName,
        modalPrice: m.modalPrice,
        source: m.dataSource,
      })),
    };
  }, [currentUser, listings, bids, wallets, transactions, rewards, marketPrices]);

  const sendMessage = useCallback(
    async (text: string, forceActive = false, overrideLanguage?: string) => {
      const clean = text.trim();
      const targetLang = overrideLanguage || language;
      if (!clean || inFlightRef.current || (!callActive && !forceActive)) return;

      inFlightRef.current = true;
      primeAudioPlayback();
      setMessages((prev) => [
        ...prev,
        { id: `u-${Date.now()}`, role: 'user', text: clean, time: nowTime() },
      ]);
      setInput('');
      setLoading(true);

      try {
        const res = await queryAiCopilot({
          message: clean,
          language: targetLang,
          context: buildContext(),
        });
        const aiMsg: CallMessage = {
          id: `a-${Date.now()}`,
          role: 'ai',
          text: res.reply,
          time: nowTime(),
        };
        setMessages((prev) => [...prev, aiMsg]);
        if (autoSpeak) {
          speakText(res.reply, targetLang, {
            onStart: () => setSpeaking(true),
            onEnd: () => setSpeaking(false),
            onError: () => setSpeaking(false),
          });
        }
      } catch {
        const fb = `Sorry, I could not connect to the AI server. Please check your connection or try again. For urgent help, call us at ${REAL_NUMBER}.`;
        setMessages((prev) => [
          ...prev,
          { id: `f-${Date.now()}`, role: 'ai', text: fb, time: nowTime() },
        ]);
      } finally {
        inFlightRef.current = false;
        setLoading(false);
      }
    },
    [callActive, language, buildContext, autoSpeak]
  );

  const handleLanguageSelect = useCallback(
    (code: string) => {
      primeAudioPlayback();
      setLanguage(code);
      setShowLangPicker(false);
      setMicBlockedReason(null);
      if (callActive) {
        const greet = getGreetingFor(code);
        setMessages((prev) => [
          ...prev,
          { id: `lang-${Date.now()}`, role: 'ai', text: greet, time: nowTime() },
        ]);
        if (autoSpeak) {
          speakText(greet, code, {
            onStart: () => setSpeaking(true),
            onEnd: () => setSpeaking(false),
            onError: () => setSpeaking(false),
          });
        }
      }
    },
    [setLanguage, callActive, getGreetingFor, autoSpeak]
  );

  const handleMic = useCallback(() => {
    primeAudioPlayback();
    if (listening && stopListenFn) {
      stopListenFn();
      setListening(false);
      setStopListenFn(null);
      return;
    }
    if (!micOk) {
      setMicBlockedReason('Browser Speech Recognition unavailable');
      setMessages((prev) => [
        ...prev,
        {
          id: `s-${Date.now()}`,
          role: 'system',
          text: '🎤 Microphone speech-to-text requires Google Chrome or Microsoft Edge. Please type your question below!',
          time: nowTime(),
        },
      ]);
      return;
    }
    setMicBlockedReason(null);
    setListening(true);
    const stop = startVoiceRecognition({
      languageCode: language,
      onResult: (t) => {
        setListening(false);
        setStopListenFn(null);
        void sendMessage(t, true);
      },
      onError: (msg) => {
        setListening(false);
        setStopListenFn(null);
        setMicBlockedReason('Speech recognition unavailable in this preview');
        setMessages((prev) => [
          ...prev,
          { id: `e-${Date.now()}`, role: 'system', text: `🎤 ${msg}`, time: nowTime() },
        ]);
      },
      onEnd: () => setListening(false),
    });
    if (stop) setStopListenFn(() => stop);
  }, [listening, stopListenFn, micOk, language, sendMessage]);

  const currentLangMeta = SCHEDULED_LANGUAGES.find((l) => l.code === language);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#14532D] shadow-md text-white">
          <Headphones className="h-6 w-6 text-[#DCFCE7]" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-[#17231B]">
            AI Customer Care Helpline
          </h1>
          <p className="text-sm text-[#55695C]">
            24/7 Voice &amp; Text Assistance in 22 Native Indian Languages
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* LEFT — Phone Card */}
        <div className="lg:col-span-1 space-y-4">
          <Card className="border-2 border-[#16A34A] bg-gradient-to-br from-[#14532D] to-[#166534] text-white overflow-hidden shadow-lg">
            <CardContent className="p-6 text-center space-y-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/15 mx-auto">
                <Phone className="h-7 w-7 text-[#DCFCE7]" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#DCFCE7]/80 uppercase tracking-widest">
                  Toll-Free Helpline
                </p>
                <p className="font-display text-3xl font-bold tracking-wider mt-1">
                  {CUSTOMER_CARE_NUMBER}
                </p>
                <p className="text-sm text-[#DCFCE7]/80 mt-1">({REAL_NUMBER})</p>
              </div>
              <Badge className="bg-[#F59E0B] text-white border-0 mx-auto">
                <Sparkles className="h-3 w-3 mr-1" /> AI-Powered • Free • 24/7
              </Badge>
              <p className="text-xs text-[#DCFCE7]/80">
                Fluent voice support in all 22 Indian regional languages
              </p>
            </CardContent>
          </Card>

          {/* Language Selector */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-[#17231B] flex items-center gap-2">
                <Globe className="h-4 w-4 text-[#16A34A]" /> Select Native Language
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowLangPicker(!showLangPicker)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#D5E2D8] bg-[#F8FAF7] px-3.5 py-2.5 text-sm font-medium text-[#17231B] hover:bg-[#DCFCE7] transition-colors"
                >
                  <span className="font-semibold">
                    {currentLangMeta?.nativeName} — {currentLangMeta?.name}
                  </span>
                  <ChevronDown className="h-4 w-4 text-[#55695C]" />
                </button>
                {showLangPicker && (
                  <div className="absolute left-0 right-0 top-12 z-50 max-h-64 overflow-y-auto rounded-xl border border-[#D5E2D8] bg-white shadow-xl">
                    {SCHEDULED_LANGUAGES.map((lang) => (
                      <button
                        type="button"
                        key={lang.code}
                        onClick={() => handleLanguageSelect(lang.code)}
                        className={cn(
                          'flex w-full items-center justify-between gap-2 px-3 py-2.5 text-xs hover:bg-[#F1F6F2] transition-colors',
                          language === lang.code && 'bg-[#DCFCE7] font-semibold text-[#14532D]'
                        )}
                      >
                        <span className="text-[#17231B]">{lang.name}</span>
                        <span className="text-[#5A6E60] font-medium">
                          {lang.code === 'sat' ? 'संताली' : lang.nativeName}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <p className="mt-2 text-[11px] text-[#8AA091] text-center">
                AI speaks natively in{' '}
                <span className="font-medium text-[#16A34A]">
                  {currentLangMeta?.name || 'English'}
                </span>
              </p>
            </CardContent>
          </Card>

          {/* How it works */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-[#17231B] flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-[#16A34A]" /> How To Use
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-2.5">
              {[
                { step: '1', text: 'Select your preferred Indian language above' },
                { step: '2', text: 'Click "Start AI Call" to connect' },
                { step: '3', text: 'Ask about market prices, live bids, invoices, or crop care' },
                { step: '4', text: 'Listen to the natural spoken response in your language' },
              ].map(({ step, text }) => (
                <div key={step} className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#14532D] text-[10px] font-bold text-white">
                    {step}
                  </span>
                  <p className="text-xs text-[#55695C]">{text}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* RIGHT — Call Interface */}
        <div className="lg:col-span-2 space-y-4">
          {!callActive ? (
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-[#17231B]">
                  <MessageSquare className="h-5 w-5 text-[#16A34A]" />
                  Common Questions — Tap to Call in {currentLangMeta?.name}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  {FAQ_TOPICS.map((faq) => (
                    <button
                      type="button"
                      key={faq.q}
                      className="flex items-center gap-3 rounded-xl border border-[#E2EBE4] bg-[#F8FAF7] p-3 text-left text-sm text-[#17231B] cursor-pointer hover:bg-[#DCFCE7] hover:border-[#16A34A] transition-colors"
                      onClick={() => {
                        startCall(true);
                        void sendMessage(faq.q, true);
                      }}
                    >
                      <span className="text-xl shrink-0">{faq.icon}</span>
                      <span className="text-xs font-medium">{faq.q}</span>
                    </button>
                  ))}
                </div>

                <div className="rounded-2xl border border-dashed border-[#16A34A]/50 bg-[#F0FDF4] p-6 text-center space-y-3">
                  <Bot className="h-12 w-12 text-[#16A34A] mx-auto" />
                  <p className="text-base font-bold text-[#17231B]">
                    Ready in{' '}
                    <span className="text-[#16A34A]">
                      {currentLangMeta?.nativeName} ({currentLangMeta?.name})
                    </span>
                  </p>
                  <p className="text-xs text-[#55695C] max-w-md mx-auto">
                    Click below to start an interactive helpline call. Speak or type in your
                    language, and our agentic AI will reply with authentic native voice.
                  </p>
                  <Button
                    size="lg"
                    className="bg-[#16A34A] hover:bg-[#15803D] text-white gap-2 px-8 shadow-md"
                    onClick={() => startCall(false)}
                  >
                    <PhoneCall className="h-5 w-5" /> Start AI Call in{' '}
                    {currentLangMeta?.code === 'sat'
                      ? 'Santali'
                      : currentLangMeta?.nativeName}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="flex flex-col overflow-hidden">
              {/* Active Call Header */}
              <div className="flex shrink-0 items-center gap-3 rounded-t-xl bg-[#14532D] px-4 py-3 text-white">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
                  <Bot className="h-5 w-5 text-[#DCFCE7]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm truncate">
                    AgriConnect AI — {CUSTOMER_CARE_NUMBER}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="inline-flex h-2 w-2 rounded-full bg-[#4ADE80] animate-pulse" />
                    <span className="text-[11px] text-[#DCFCE7]/80">
                      Live Call • {formatDuration(callDuration)} • {currentLangMeta?.name}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <label className="flex items-center gap-1.5 text-[11px] text-[#DCFCE7]/80 cursor-pointer">
                    <button
                      type="button"
                      aria-label="Toggle Auto-speak"
                      onClick={() => setAutoSpeak(!autoSpeak)}
                      className={cn(
                        'relative inline-flex h-4 w-7 cursor-pointer rounded-full transition-colors',
                        autoSpeak ? 'bg-[#4ADE80]' : 'bg-white/20'
                      )}
                    >
                      <span
                        className={cn(
                          'absolute top-0.5 h-3 w-3 rounded-full bg-white shadow transition-transform',
                          autoSpeak ? 'translate-x-3' : 'translate-x-0.5'
                        )}
                      />
                    </button>
                    Auto-speak
                  </label>
                  <button
                    type="button"
                    onClick={endCall}
                    className="flex items-center gap-1.5 rounded-lg bg-red-500/90 px-3.5 py-1.5 text-xs font-semibold hover:bg-red-600 transition-colors shadow-sm"
                  >
                    <PhoneOff className="h-3.5 w-3.5" /> End Call
                  </button>
                </div>
              </div>

              {/* Bounded Messages Body (prevents full-window jump behind top header) */}
              <div
                ref={messagesScrollRef}
                className="h-[380px] sm:h-[420px] overflow-y-auto space-y-4 p-4 bg-[#F8FAF7]"
              >
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      'flex gap-3 max-w-[88%]',
                      msg.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
                    )}
                  >
                    {msg.role === 'ai' && (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#14532D] text-white mt-1 shadow-sm">
                        <Bot className="h-4 w-4" />
                      </div>
                    )}
                    {msg.role === 'system' && (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 mt-1">
                        <Sparkles className="h-4 w-4 text-amber-600" />
                      </div>
                    )}
                    <div className="space-y-1">
                      <div
                        className={cn(
                          'rounded-2xl px-4 py-2.5 text-[13px] leading-relaxed whitespace-pre-line',
                          msg.role === 'user'
                            ? 'bg-[#14532D] text-white rounded-tr-sm'
                            : msg.role === 'system'
                              ? 'bg-amber-50 border border-amber-200 text-amber-800 rounded-tl-sm'
                              : 'bg-white border border-[#E2EBE4] text-[#17231B] rounded-tl-sm shadow-sm'
                        )}
                      >
                        {msg.text}
                      </div>
                      <div className="flex items-center gap-2 px-1">
                        <span className="text-[10px] text-[#8AA091]">{msg.time}</span>
                        {msg.role === 'ai' && (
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
                            className="text-[11px] font-medium text-[#16A34A] hover:text-[#14532D] hover:underline flex items-center gap-1 transition-colors"
                            title="Listen to this response"
                          >
                            <Volume2 className="h-3 w-3" /> Listen
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {listening && (
                  <div className="mr-auto flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs text-red-700">
                    <div className="flex gap-0.5">
                      {[0, 150, 300].map((d) => (
                        <span
                          key={d}
                          className="inline-block h-3 w-1 animate-bounce rounded-full bg-red-500"
                          style={{ animationDelay: `${d}ms` }}
                        />
                      ))}
                    </div>
                    Listening in {currentLangMeta?.name}... Speak now
                  </div>
                )}

                {loading && (
                  <div className="mr-auto flex items-center gap-2 rounded-2xl border border-[#E2EBE4] bg-white px-4 py-3 text-xs text-[#55695C] shadow-sm">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#16A34A]" />
                    AI Customer Care is answering in {currentLangMeta?.name}...
                  </div>
                )}

                {speaking && (
                  <div className="mr-auto flex items-center gap-2 rounded-2xl border border-[#DCFCE7] bg-[#F0FDF4] px-4 py-2.5 text-xs text-[#16A34A]">
                    <Volume2 className="h-4 w-4 animate-pulse" />
                    Speaking in {currentLangMeta?.name}...
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeaking();
                        setSpeaking(false);
                      }}
                      className="underline font-semibold ml-1"
                    >
                      Stop
                    </button>
                  </div>
                )}
              </div>

              {/* Input Footer */}
              <div className="shrink-0 border-t border-[#E6EEE8] bg-white p-3 rounded-b-xl">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleMic}
                    className={cn(
                      'flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200',
                      listening
                        ? 'border-red-400 bg-red-500 text-white scale-110 shadow-lg shadow-red-200'
                        : micOk && !micBlockedReason
                          ? 'border-[#D5E2D8] bg-[#F8FAF7] text-[#16A34A] hover:bg-[#DCFCE7]'
                          : 'border-amber-200 bg-amber-50 text-amber-600'
                    )}
                    title={listening ? 'Stop' : `Speak in ${currentLangMeta?.name}`}
                  >
                    {listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                  </button>

                  <form
                    className="flex flex-1 items-center gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      void sendMessage(input);
                    }}
                  >
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      disabled={listening || loading}
                      placeholder={
                        listening
                          ? 'Listening...'
                          : `Ask anything in ${currentLangMeta?.name || 'your language'}...`
                      }
                      className="flex-1 rounded-xl border border-[#D5E2D8] bg-[#F8FAF7] px-4 py-2.5 text-sm text-[#17231B] placeholder:text-[#8AA091] focus:border-[#16A34A] focus:outline-none focus:ring-2 focus:ring-[#16A34A]/20 disabled:opacity-60"
                    />
                    <button
                      type="submit"
                      disabled={!input.trim() || loading}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#16A34A] text-white hover:bg-[#15803D] disabled:opacity-40 transition-all shadow-sm"
                    >
                      {loading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4" />
                      )}
                    </button>
                  </form>

                  <button
                    type="button"
                    disabled={messages.filter((m) => m.role === 'ai').length === 0}
                    onClick={() => {
                      primeAudioPlayback();
                      const last = [...messages].reverse().find((m) => m.role === 'ai');
                      if (!last) return;
                      if (speaking) {
                        stopSpeaking();
                        setSpeaking(false);
                        return;
                      }
                      speakText(last.text, language, {
                        onStart: () => setSpeaking(true),
                        onEnd: () => setSpeaking(false),
                        onError: () => setSpeaking(false),
                      });
                    }}
                    className={cn(
                      'flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 transition-all disabled:opacity-40',
                      speaking
                        ? 'border-[#F59E0B] bg-amber-50 text-[#F59E0B] animate-pulse'
                        : 'border-[#D5E2D8] bg-[#F8FAF7] text-[#55695C] hover:text-[#14532D]'
                    )}
                    title={speaking ? 'Stop audio' : 'Replay last AI response'}
                  >
                    {speaking ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                  </button>
                </div>
                <p className="mt-1.5 text-center text-[10px] text-[#8AA091]">
                  Voice Output:{' '}
                  <span className="font-medium text-[#16A34A]">Neural Audio Active</span> •{' '}
                  Mic:{' '}
                  <span className={micOk && !micBlockedReason ? 'text-[#16A34A]' : 'text-amber-700'}>
                    {micBlockedReason
                      ? 'Use Chrome/Edge or Type'
                      : micOk
                        ? 'Ready'
                        : 'Type Mode'}
                  </span>{' '}
                  • Dialect:{' '}
                  <span className="font-semibold text-[#14532D]">{currentLangMeta?.name}</span>
                </p>
              </div>
            </Card>
          )}

          {/* Supported Languages Pills */}
          <Card>
            <CardContent className="p-4">
              <p className="text-xs font-semibold text-[#55695C] mb-2 flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 text-[#16A34A]" /> Switch Dialect Instantly (All 22 Scheduled Indian Languages)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SCHEDULED_LANGUAGES.map((l) => (
                  <button
                    type="button"
                    key={l.code}
                    onClick={() => handleLanguageSelect(l.code)}
                    title={`${l.name} (${l.nativeName})`}
                    className={cn(
                      'rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors',
                      language === l.code
                        ? 'border-[#16A34A] bg-[#DCFCE7] text-[#14532D] font-bold'
                        : 'border-[#E2EBE4] text-[#55695C] hover:border-[#16A34A] hover:bg-[#F0FDF4]'
                    )}
                  >
                    {l.code === 'sat' ? 'संताली' : l.nativeName}
                    {l.code !== 'en' && (
                      <span className="ml-1 text-[10px] opacity-75">({l.name})</span>
                    )}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
