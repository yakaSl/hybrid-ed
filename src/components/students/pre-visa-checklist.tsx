'use client';

import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Circle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface PreVisaChecklistStatus {
    bankAccountOpened: boolean;
    bankConfirmationReceived: boolean;
    healthInsuranceApplied: boolean;
    healthInsuranceConfirmed: boolean;
    allDocumentsCollected: boolean;
}

interface PreVisaChecklistProps {
  status: PreVisaChecklistStatus;
}

const checklistItems = [
    { id: "bankAccountOpened", label: "Bank account opened" },
    { id: "bankConfirmationReceived", label: "Bank confirmation received" },
    { id: "healthInsuranceApplied", label: "Health insurance applied" },
    { id: "healthInsuranceConfirmed", label: "Health insurance confirmed" },
    { id: "allDocumentsCollected", label: "All required university documents collected" },
];

export function PreVisaChecklist({ status }: PreVisaChecklistProps) {
  const allComplete = Object.values(status).every(Boolean);

  return (
    <Card className="bg-muted/30">
        <CardContent className="p-6 space-y-4">
        {checklistItems.map(item => {
            const isComplete = status[item.id as keyof PreVisaChecklistStatus];
            return (
            <div key={item.id} className="flex items-center gap-3">
                {isComplete ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                ) : (
                    <Clock className="h-5 w-5 text-yellow-500" />
                )}
                <span className={cn("text-sm", isComplete ? "text-muted-foreground" : "font-medium")}>
                    {item.label}
                </span>
            </div>
            );
        })}
         </CardContent>
    </Card>
  );
}
