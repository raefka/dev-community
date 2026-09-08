"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CheckCircle } from "lucide-react";
import type { CvStrength } from "../types/cv.types";

interface StrengthsCardProps {
  strengths: CvStrength[];
}

export function StrengthsCard({ strengths }: StrengthsCardProps) {
  if (strengths.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <CheckCircle className="size-4 text-emerald-500" />
          Strengths
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {strengths.map((strength, i) => (
          <div key={i} className="space-y-1">
            <h4 className="text-sm font-medium">{strength.title}</h4>
            <p className="text-sm text-muted-foreground">
              {strength.description}
            </p>
            <p className="text-xs italic text-muted-foreground/70">
              Evidence: {strength.evidence}
            </p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
