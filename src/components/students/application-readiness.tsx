'use client';

import { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { CountryDocumentChecklist } from "@/lib/document-templates";
import type { DocumentState, DocumentStatus } from "@/app/students/[studentId]/page";
import { CheckCircle, Clock, XCircle, AlertCircle } from "lucide-react";

interface ApplicationReadinessProps {
  checklist: CountryDocumentChecklist;
  documentStates: Record<string, DocumentState>;
}

export function ApplicationReadiness({ checklist, documentStates }: ApplicationReadinessProps) {
  const readinessStats = useMemo(() => {
    const totalDocs = checklist.items.length;
    if (totalDocs === 0) {
        return {
            percentage: 100,
            verifiedCount: 0,
            pendingCount: 0,
            notUploadedCount: 0,
            rejectedOrExpiredCount: 0,
            totalDocs: 0
        };
    }

    let verifiedCount = 0;
    let pendingCount = 0;
    let notUploadedCount = 0;
    let rejectedOrExpiredCount = 0;

    for (const item of checklist.items) {
      const state = documentStates[item.id];
      const latestVersion = state?.versions[state.versions.length - 1];
      const status: DocumentStatus = latestVersion?.status || "Not Uploaded";

      switch (status) {
        case "Verified":
          verifiedCount++;
          break;
        case "Uploaded - Pending Verification":
          pendingCount++;
          break;
        case "Not Uploaded":
          notUploadedCount++;
          break;
        case "Rejected":
        case "Expired":
          rejectedOrExpiredCount++;
          break;
      }
    }

    const percentage = totalDocs > 0 ? Math.round((verifiedCount / totalDocs) * 100) : 0;
    
    return { percentage, verifiedCount, pendingCount, notUploadedCount, rejectedOrExpiredCount, totalDocs };
  }, [checklist, documentStates]);

  return (
    <Card className="mb-4">
      <CardHeader>
        <CardTitle>Application Readiness</CardTitle>
        <CardDescription>
            {readinessStats.percentage < 100 
                ? "Some documents require attention before applications can be submitted."
                : "All documents are verified and ready for submission."
            }
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4">
          <span className="text-2xl font-bold">{readinessStats.percentage}%</span>
          <Progress value={readinessStats.percentage} className="w-full" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <div>
                    <p className="font-bold text-lg text-foreground">{readinessStats.verifiedCount}</p>
                    <p>Verified</p>
                </div>
            </div>
            <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-yellow-500" />
                <div>
                    <p className="font-bold text-lg text-foreground">{readinessStats.pendingCount}</p>
                    <p>Pending</p>
                </div>
            </div>
            <div className="flex items-center gap-2">
                <XCircle className="h-5 w-5 text-gray-400" />
                 <div>
                    <p className="font-bold text-lg text-foreground">{readinessStats.notUploadedCount}</p>
                    <p>Not Uploaded</p>
                </div>
            </div>
            <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-red-500" />
                 <div>
                    <p className="font-bold text-lg text-foreground">{readinessStats.rejectedOrExpiredCount}</p>
                    <p>Issues Found</p>
                </div>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
