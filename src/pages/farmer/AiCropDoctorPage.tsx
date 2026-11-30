import React, { useState } from 'react';
import {
  Stethoscope,
  Upload,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Download,
  ShieldAlert,
} from 'lucide-react';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SelectInput, Textarea } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { SCHEDULED_LANGUAGES } from '@/i18n/languages';
import { useApp } from '@/store/AppContext';
import { useToast } from '@/components/ui/toast';
import { runCropDoctorDiagnosis } from '@/services/aiClient';
import { downloadTextFile, formatDateTime } from '@/lib/utils';
import { SpeakButton } from '@/components/shared/VoiceControls';
import type { CropDiagnosis } from '@/types/domain';

const CROPS = ['Tomato', 'Potato', 'Paddy (Rice)', 'Wheat', 'Onion', 'Cotton', 'Chilli', 'Arecanut'];

export function AiCropDoctorPage() {
  const { language, diagnoses, saveDiagnosis } = useApp();
  const { toast } = useToast();

  const [cropName, setCropName] = useState('Tomato');
  const [diagLang, setDiagLang] = useState(language);
  const [notes, setNotes] = useState('');
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState('image/jpeg');
  const [loading, setLoading] = useState(false);
  const [activeReport, setActiveReport] = useState<CropDiagnosis | null>(diagnoses[0] ?? null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMimeType(file.type || 'image/jpeg');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageBase64(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageBase64) {
      toast({
        title: 'Leaf/Crop Photo Required',
        description: 'Please upload a clear crop or leaf image before running AI screening.',
        variant: 'warning',
      });
      return;
    }

    setLoading(true);
    try {
      const res = await runCropDoctorDiagnosis({
        cropName,
        language: diagLang,
        imageBase64,
        mimeType,
        notes,
      });

      const saved = saveDiagnosis({
        cropName: res.cropName || cropName,
        language: diagLang,
        imageUrl: imageBase64,
        possibleIssue: res.possibleIssue,
        confidence: res.confidence,
        uncertaintyNote: res.uncertaintyNote,
        visibleSymptoms: res.visibleSymptoms || [],
        recommendedActions: res.recommendedActions || [],
        prevention: res.prevention || [],
        whenToContactExpert: res.whenToContactExpert,
        aiProvider: res.aiProvider,
      });

      setActiveReport(saved);
      toast({
        title: 'AI Visual Screening Saved',
        description: 'Review symptoms, safe actions, and expert consultation guidance.',
        variant: 'success',
      });
    } catch (err) {
      toast({
        title: 'Analysis Error',
        description: err instanceof Error ? err.message : 'Unable to complete screening.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const exportReport = (r: CropDiagnosis) => {
    const txt = [
      'AgriConnect AI — Crop Doctor Visual Screening Report',
      `Date: ${formatDateTime(r.createdAt)}`,
      `1. Crop Name: ${r.cropName}`,
      `2. Possible Issue: ${r.possibleIssue}`,
      `3. Confidence / Uncertainty: ${r.confidence} — ${r.uncertaintyNote}`,
      `4. Visible Symptoms:\n- ${r.visibleSymptoms.join('\n- ')}`,
      `5. Recommended Safe Actions:\n- ${r.recommendedActions.join('\n- ')}`,
      `6. Prevention:\n- ${r.prevention.join('\n- ')}`,
      `7. When to Contact an Agricultural Expert: ${r.whenToContactExpert}`,
      '\nDISCLAIMER: AI visual screening is not a confirmed diagnosis. Consult a certified KVK agronomist before chemical intervention.',
    ].join('\n\n');
    downloadTextFile(`crop-doctor-${r.cropName.toLowerCase().replace(/\s+/g, '-')}.txt`, txt);
  };

  return (
    <PortalLayout allowedRole="farmer">
      <div className="space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Badge variant="default">Vision-Capable AI Triage</Badge>
            <h1 className="mt-1.5 font-display text-2xl font-bold text-[#17231B]">
              AI Crop Doctor
            </h1>
            <p className="text-xs text-[#55695C]">
              Upload crop or leaf photographs for safe preliminary screening, symptom breakdown, and prevention advice.
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Upload & Form */}
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Stethoscope className="h-4 w-4 text-[#16A34A]" />
                Submit Leaf / Crop Photograph
              </CardTitle>
              <CardDescription>
                Images are processed via our secure server endpoint—no API keys in browser.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAnalyze} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Crop Type *</label>
                    <SelectInput value={cropName} onChange={(e) => setCropName(e.target.value)}>
                      {CROPS.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </SelectInput>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Report Language</label>
                    <SelectInput value={diagLang} onChange={(e) => setDiagLang(e.target.value)}>
                      {SCHEDULED_LANGUAGES.map((l) => (
                        <option key={l.code} value={l.code}>
                          {l.name} ({l.nativeName})
                        </option>
                      ))}
                    </SelectInput>
                  </div>
                </div>

                {!imageBase64 ? (
                  <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#B7D5BF] bg-[#F8FAF7] p-6 text-center hover:bg-[#DCFCE7]/30">
                    <Upload className="h-7 w-7 text-[#16A34A]" />
                    <span className="text-xs font-semibold text-[#14532D]">
                      Click to upload leaf or crop photo
                    </span>
                    <span className="text-[11px] text-[#55695C]">
                      JPG, PNG or WEBP in daylight focus
                    </span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
                  </label>
                ) : (
                  <div className="relative overflow-hidden rounded-xl border border-[#DCE6DF]">
                    <img
                      src={imageBase64}
                      alt="Uploaded leaf preview"
                      className="h-48 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setImageBase64(null)}
                      className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-lg bg-white/95 px-2.5 py-1 text-xs font-semibold text-red-700 shadow"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-xs font-semibold">Field Observations (Optional)</label>
                  <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g., Yellowing started on lower leaves after 3 days of rain..."
                    rows={2}
                  />
                </div>

                <Button type="submit" className="w-full" size="lg" disabled={loading}>
                  {loading ? 'Analyzing Photograph...' : 'Run AI Crop Screening'}
                </Button>

                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-[11px] text-amber-950 flex items-start gap-2">
                  <ShieldAlert className="h-4 w-4 text-[#F59E0B] shrink-0 mt-0.5" />
                  <span>
                    Safety Policy: AI visual screening never replaces certified agronomists and never
                    recommends hazardous pesticides or unverified chemical dosages.
                  </span>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Structured 7-Section Report */}
          <div className="lg:col-span-7 space-y-5">
            {loading ? (
              <Card>
                <CardContent className="p-6 space-y-3">
                  <Skeleton className="h-6 w-2/3" />
                  <Skeleton className="h-24 w-full" />
                  <Skeleton className="h-24 w-full" />
                </CardContent>
              </Card>
            ) : activeReport ? (
              <Card>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <Badge variant="amber">{activeReport.confidence}</Badge>
                      <CardTitle className="mt-1.5 text-lg">
                        1. {activeReport.cropName} — Visual Screening Report
                      </CardTitle>
                    </div>
                    <div className="flex items-center gap-2">
                      <SpeakButton
                        text={`${activeReport.cropName}. ${activeReport.possibleIssue}. ${activeReport.recommendedActions.join('. ')}`}
                      />
                      <Button size="sm" variant="outline" onClick={() => exportReport(activeReport)}>
                        <Download className="h-3.5 w-3.5" />
                        Download
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 text-xs">
                  {activeReport.imageUrl && (
                    <img
                      src={activeReport.imageUrl}
                      alt={activeReport.cropName}
                      className="h-40 w-full rounded-xl object-cover border border-[#E2EBE4]"
                    />
                  )}

                  <div className="rounded-xl border border-[#DCE8DF] bg-[#F8FAF7] p-3.5 space-y-1">
                    <p className="font-semibold text-[#14532D]">2. Possible Disease or Issue</p>
                    <p className="text-sm font-bold text-[#17231B]">{activeReport.possibleIssue}</p>
                    <p className="text-[11px] text-[#55695C] pt-1">
                      <strong>3. Uncertainty Note:</strong> {activeReport.uncertaintyNote}
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#E2EBE4] p-3.5">
                      <p className="font-semibold text-[#14532D] mb-1.5">4. Visible Symptoms</p>
                      <ul className="space-y-1 text-[#3D5245] list-disc pl-4">
                        {activeReport.visibleSymptoms.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-[#E2EBE4] p-3.5">
                      <p className="font-semibold text-[#14532D] mb-1.5">5. Recommended Safe Actions</p>
                      <ul className="space-y-1 text-[#3D5245]">
                        {activeReport.recommendedActions.map((a, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A] shrink-0 mt-0.5" />
                            <span>{a}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#E2EBE4] p-3.5">
                    <p className="font-semibold text-[#14532D] mb-1.5">6. Prevention Guidance</p>
                    <ul className="space-y-1 text-[#3D5245] list-disc pl-4">
                      {activeReport.prevention.map((p, i) => (
                        <li key={i}>{p}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 flex items-start gap-2.5 text-amber-950">
                    <AlertTriangle className="h-4 w-4 text-[#F59E0B] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">7. When to Contact an Agricultural Expert</p>
                      <p className="mt-0.5">{activeReport.whenToContactExpert}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-10 text-center text-sm text-[#55695C]">
                  Upload a photograph to view your structured AI Crop Doctor screening report.
                </CardContent>
              </Card>
            )}

            {/* Saved History */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Saved Diagnosis History ({diagnoses.length})</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {diagnoses.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setActiveReport(d)}
                    className={`w-full flex items-center justify-between rounded-lg border p-3 text-left text-xs transition-colors ${
                      activeReport?.id === d.id
                        ? 'border-[#16A34A] bg-[#DCFCE7]/40'
                        : 'border-[#E6EFE8] hover:bg-[#F8FAF7]'
                    }`}
                  >
                    <div>
                      <p className="font-semibold text-[#17231B]">
                        {d.cropName} — {d.possibleIssue}
                      </p>
                      <p className="text-[11px] text-[#55695C]">
                        {formatDateTime(d.createdAt)} • {d.confidence}
                      </p>
                    </div>
                    <Badge variant="outline">View</Badge>
                  </button>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
