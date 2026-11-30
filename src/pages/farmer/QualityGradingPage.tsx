import React, { useState } from 'react';
import { ScanSearch, Upload, Trash2, AlertCircle } from 'lucide-react';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SelectInput } from '@/components/ui/input';
import { useApp } from '@/store/AppContext';
import { useToast } from '@/components/ui/toast';
import { runQualityGrading } from '@/services/aiClient';
import type { QualityAssessment } from '@/types/domain';

export function QualityGradingPage() {
  const { language, qualityAssessments, saveQualityAssessment } = useApp();
  const { toast } = useToast();

  const [cropName, setCropName] = useState('Paddy (Sona Masoori)');
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState('image/jpeg');
  const [loading, setLoading] = useState(false);
  const [latest, setLatest] = useState<QualityAssessment | null>(qualityAssessments[0] ?? null);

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
        title: 'Produce Photo Required',
        description: 'Upload a photograph of your harvested grain, vegetable, or fruit lot.',
        variant: 'warning',
      });
      return;
    }
    setLoading(true);
    try {
      const res = await runQualityGrading({
        cropName,
        language,
        imageBase64,
        mimeType,
      });
      const saved = saveQualityAssessment({
        cropName,
        imageUrl: imageBase64,
        colour: res.colour,
        size: res.size,
        uniformity: res.uniformity,
        visibleDamage: res.visibleDamage,
        defects: res.defects || [],
        provisionalGrade: res.provisionalGrade,
        explanation: res.explanation,
        disclaimer: res.disclaimer,
        aiProvider: res.aiProvider,
      });
      setLatest(saved);
      toast({ title: 'Provisional Quality Grade Generated', variant: 'success' });
    } catch {
      toast({ title: 'Quality analysis failed', variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <PortalLayout allowedRole="farmer">
      <div className="space-y-6">
        <div>
          <Badge variant="amber">AI Visual Estimate — Not Official Certification</Badge>
          <h1 className="mt-1.5 font-display text-2xl font-bold text-[#17231B]">
            AI Crop Quality Grading
          </h1>
          <p className="text-xs text-[#55695C]">
            Assess colour, size, uniformity, visible damage, and defects before posting to buyers.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ScanSearch className="h-4 w-4 text-[#16A34A]" />
                Upload Harvest Sample Photo
              </CardTitle>
              <CardDescription>
                Use clear daylight across a flat tray or sack top.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAnalyze} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Crop / Produce *</label>
                  <SelectInput value={cropName} onChange={(e) => setCropName(e.target.value)}>
                    <option value="Paddy (Sona Masoori)">Paddy (Sona Masoori)</option>
                    <option value="Sharbati Wheat">Sharbati Wheat</option>
                    <option value="Tomato (Hybrid)">Tomato (Hybrid)</option>
                    <option value="Red Onion">Red Onion</option>
                    <option value="Cotton (Long Staple)">Cotton (Long Staple)</option>
                  </SelectInput>
                </div>

                {!imageBase64 ? (
                  <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#B7D5BF] bg-[#F8FAF7] p-6 text-center hover:bg-[#DCFCE7]/30">
                    <Upload className="h-7 w-7 text-[#16A34A]" />
                    <span className="text-xs font-semibold text-[#14532D]">
                      Upload produce lot photograph
                    </span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
                  </label>
                ) : (
                  <div className="relative overflow-hidden rounded-xl border border-[#DCE6DF]">
                    <img src={imageBase64} alt="Produce preview" className="h-48 w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setImageBase64(null)}
                      className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-lg bg-white/95 px-2.5 py-1 text-xs font-semibold text-red-700 shadow"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  </div>
                )}

                <Button type="submit" className="w-full" size="lg" disabled={loading}>
                  {loading ? 'Evaluating Quality Characteristics...' : 'Run Provisional Quality Grade'}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="lg:col-span-7 space-y-4">
            {latest && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-lg">{latest.cropName} — Visual Evaluation</CardTitle>
                    <Badge variant="default" className="text-xs font-bold">
                      {latest.provisionalGrade}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 text-xs">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border border-[#E2EBE4] bg-[#F8FAF7] p-3">
                      <p className="text-[#55695C]">Colour</p>
                      <p className="mt-0.5 font-semibold text-[#17231B]">{latest.colour}</p>
                    </div>
                    <div className="rounded-lg border border-[#E2EBE4] bg-[#F8FAF7] p-3">
                      <p className="text-[#55695C]">Size</p>
                      <p className="mt-0.5 font-semibold text-[#17231B]">{latest.size}</p>
                    </div>
                    <div className="rounded-lg border border-[#E2EBE4] bg-[#F8FAF7] p-3">
                      <p className="text-[#55695C]">Uniformity</p>
                      <p className="mt-0.5 font-semibold text-[#17231B]">{latest.uniformity}</p>
                    </div>
                    <div className="rounded-lg border border-[#E2EBE4] bg-[#F8FAF7] p-3">
                      <p className="text-[#55695C]">Visible Damage</p>
                      <p className="mt-0.5 font-semibold text-[#17231B]">{latest.visibleDamage}</p>
                    </div>
                  </div>

                  <div>
                    <p className="font-semibold text-[#14532D]">Observed Defects</p>
                    <ul className="mt-1 list-disc pl-4 text-[#3D5245]">
                      {latest.defects.map((d, i) => (
                        <li key={i}>{d}</li>
                      ))}
                    </ul>
                  </div>

                  <p className="text-[#3D5245] leading-relaxed">
                    <strong>Explanation:</strong> {latest.explanation}
                  </p>

                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 flex items-start gap-2 text-amber-950">
                    <AlertCircle className="h-4 w-4 text-[#F59E0B] shrink-0 mt-0.5" />
                    <span>{latest.disclaimer}</span>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
