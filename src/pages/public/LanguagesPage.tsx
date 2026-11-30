import { useEffect, useState } from 'react';
import { Globe, CheckCircle2, Mic, Volume2 } from 'lucide-react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CUSTOMER_CARE_GREETINGS, SCHEDULED_LANGUAGES } from '@/i18n/languages';
import { useApp } from '@/store/AppContext';
import { getBhashiniStatus } from '@/services/aiClient';
import { VoiceMicButton, SpeakButton } from '@/components/shared/VoiceControls';

export function LanguagesPage() {
  const { language, setLanguage } = useApp();
  const [sampleText, setSampleText] = useState(
    CUSTOMER_CARE_GREETINGS[language] ?? CUSTOMER_CARE_GREETINGS.en
  );
  const [bhashiniInfo, setBhashiniInfo] = useState<{
    bhashiniConfigured: boolean;
    mode: string;
  } | null>(null);

  useEffect(() => {
    setSampleText(CUSTOMER_CARE_GREETINGS[language] ?? CUSTOMER_CARE_GREETINGS.en);
  }, [language]);

  useEffect(() => {
    void getBhashiniStatus().then((res) => {
      if (res) setBhashiniInfo(res);
    });
  }, []);

  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Badge variant="default">8th Schedule Inclusivity</Badge>
            <h1 className="mt-2 font-display text-3xl font-extrabold text-[#17231B]">
              Multilingual Farmer Mode (22 Scheduled Languages)
            </h1>
            <p className="mt-1 text-sm text-[#55695C] max-w-2xl">
              Full localized UI and voice interactions are prioritized for English, Kannada, and
              Hindi, with all 22 Constitutionally Scheduled Indian Languages selectable and backed
              by a server-side Bhashini ULCA integration hook.
            </p>
          </div>
          <div className="rounded-lg border border-[#D5E2D8] bg-white px-3 py-2 text-xs">
            <span className="font-semibold text-[#14532D]">Speech Pipeline:</span>{' '}
            {bhashiniInfo?.bhashiniConfigured
              ? 'Bhashini Live ULCA'
              : 'Web Speech API (en/hi/kn) + Bhashini Hook'}
          </div>
        </div>

        <Card className="border-[#BBF7D0] bg-[#F4FBF6]">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Volume2 className="h-4 w-4 text-[#16A34A]" />
              Interactive Voice & Translation Preview
            </CardTitle>
            <CardDescription>
              Select English, Kannada, or Hindi below to test instant UI switching, microphone voice capture, and spoken output.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="rounded-lg border border-[#D5E2D8] bg-white p-4 text-sm font-medium text-[#17231B]">
              {sampleText}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <VoiceMicButton onTranscript={(txt) => setSampleText(txt)} />
              <SpeakButton text={sampleText} />
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {SCHEDULED_LANGUAGES.map((lang) => {
            const active = language === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => setLanguage(lang.code)}
                className={`rounded-xl border p-4 text-left transition-all ${
                  active
                    ? 'border-[#16A34A] bg-[#DCFCE7]/60 ring-1 ring-[#16A34A]'
                    : 'border-[#E2EBE4] bg-white hover:border-[#86EFAC]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-sm text-[#17231B]">
                    {lang.name}
                  </span>
                  {active && <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />}
                </div>
                <p className="mt-1 text-base font-semibold text-[#14532D]">
                  {lang.code === 'sat' ? 'संताली / Santali' : lang.nativeName}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  <Badge variant={lang.uiLevel === 'full' ? 'default' : 'muted'} className="text-[10px]">
                    <Globe className="h-2.5 w-2.5" />
                    {lang.uiLevel === 'full' ? 'Full UI + AI' : 'Selectable + AI Prompt'}
                  </Badge>
                  <Badge variant={lang.speechLevel === 'browser-supported' ? 'amber' : 'outline'} className="text-[10px]">
                    <Mic className="h-2.5 w-2.5" />
                    {lang.speechLevel === 'browser-supported' ? 'Browser Speech' : 'Bhashini Hook'}
                  </Badge>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </PublicLayout>
  );
}
