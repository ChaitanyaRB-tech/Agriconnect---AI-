import { Download, FileText, ScanSearch, Stethoscope } from 'lucide-react';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useApp } from '@/store/AppContext';
import { downloadTextFile, formatDateTime } from '@/lib/utils';

export function MyAiReportsPage() {
  const { diagnoses, qualityAssessments } = useApp();

  return (
    <PortalLayout allowedRole="farmer">
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#17231B]">My AI Reports</h1>
          <p className="text-xs text-[#55695C]">
            Archive of your AI Crop Doctor screenings and Provisional Quality Grading evaluations.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Stethoscope className="h-4 w-4 text-[#16A34A]" />
                Crop Doctor Screening Reports ({diagnoses.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {diagnoses.length === 0 ? (
                <p className="text-xs text-[#55695C]">No saved Crop Doctor reports yet.</p>
              ) : (
                diagnoses.map((d) => (
                  <div
                    key={d.id}
                    className="rounded-xl border border-[#E2EBE4] p-3.5 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#17231B]">{d.cropName}</span>
                      <Badge variant="amber">{d.confidence}</Badge>
                    </div>
                    <p className="font-medium text-[#14532D]">{d.possibleIssue}</p>
                    <p className="text-[11px] text-[#55695C]">{formatDateTime(d.createdAt)}</p>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        downloadTextFile(
                          `crop-doctor-${d.id}.txt`,
                          `Crop: ${d.cropName}\nPossible Issue: ${d.possibleIssue}\nConfidence: ${d.confidence}\nActions: ${d.recommendedActions.join('; ')}\n`
                        )
                      }
                    >
                      <Download className="h-3.5 w-3.5" />
                      Export Report
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ScanSearch className="h-4 w-4 text-[#16A34A]" />
                Provisional Quality Reports ({qualityAssessments.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {qualityAssessments.length === 0 ? (
                <p className="text-xs text-[#55695C]">No quality assessments saved yet.</p>
              ) : (
                qualityAssessments.map((q) => (
                  <div
                    key={q.id}
                    className="rounded-xl border border-[#E2EBE4] p-3.5 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#17231B]">{q.cropName}</span>
                      <Badge variant="default">{q.provisionalGrade}</Badge>
                    </div>
                    <p className="text-[#3D5245]">{q.explanation}</p>
                    <p className="text-[11px] text-[#55695C]">{formatDateTime(q.createdAt)}</p>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        downloadTextFile(
                          `quality-grade-${q.id}.txt`,
                          `Crop: ${q.cropName}\nGrade: ${q.provisionalGrade}\nColour: ${q.colour}\nDisclaimer: ${q.disclaimer}\n`
                        )
                      }
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Export Quality Note
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </PortalLayout>
  );
}
