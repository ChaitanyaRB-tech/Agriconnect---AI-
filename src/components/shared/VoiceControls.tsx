import { useState } from 'react';
import { Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  isSpeechRecognitionSupported,
  primeAudioPlayback,
  speakText,
  startVoiceRecognition,
  stopSpeaking,
} from '@/lib/speech';
import { useApp } from '@/store/AppContext';
import { useToast } from '@/components/ui/toast';

export function VoiceMicButton({
  onTranscript,
  disabled,
}: {
  onTranscript: (text: string) => void;
  disabled?: boolean;
}) {
  const { language, t } = useApp();
  const { toast } = useToast();
  const [listening, setListening] = useState(false);
  const [stopFn, setStopFn] = useState<(() => void) | null>(null);
  const supported = isSpeechRecognitionSupported();

  const toggle = () => {
    primeAudioPlayback();
    if (listening && stopFn) {
      stopFn();
      setListening(false);
      setStopFn(null);
      return;
    }
    if (!supported) {
      toast({
        title: 'Voice input unavailable in this browser',
        description: 'Web Speech API works best in Chrome/Edge. You can type your query anytime.',
        variant: 'warning',
      });
      return;
    }
    setListening(true);
    const stop = startVoiceRecognition({
      languageCode: language,
      onResult: (text) => {
        onTranscript(text);
        setListening(false);
      },
      onError: (msg) => {
        toast({ title: 'Voice Input Notice', description: msg, variant: 'warning' });
        setListening(false);
      },
      onEnd: () => setListening(false),
    });
    if (stop) setStopFn(() => stop);
  };

  return (
    <Button
      type="button"
      size="sm"
      variant={listening ? 'amber' : 'outline'}
      onClick={toggle}
      disabled={disabled}
      title={supported ? t.speakQuery : 'Browser Speech Recognition unavailable — type instead'}
    >
      {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4 text-[#16A34A]" />}
      <span className="hidden sm:inline">{listening ? 'Listening...' : t.speakQuery}</span>
    </Button>
  );
}

export function SpeakButton({ text }: { text: string }) {
  const { language, t } = useApp();
  const [speaking, setSpeaking] = useState(false);

  const handleSpeak = () => {
    primeAudioPlayback();
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    speakText(text, language, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  };

  return (
    <button
      type="button"
      onClick={handleSpeak}
      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-[#14532D] hover:bg-[#DCFCE7] transition-colors"
    >
      {speaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
      {speaking ? 'Stop' : t.listenResponse}
    </button>
  );
}
