"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";
import type { CvWeakness } from "../types/cv.types";

interface WeaknessesCardProps {
  weaknesses: CvWeakness[];
}

export function WeaknessesCard({ weaknesses }: WeaknessesCardProps) {
  if (weaknesses.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <AlertTriangle className="size-4 text-amber-500" />
          Areas for Improvement
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {weaknesses.map((weakness, i) => (
          <div key={i} className="space-y-1">
            <h4 className="text-sm font-medium">{weakness.title}</h4>
            <p className="text-sm text-muted-foreground">
              {weakness.description}
            </p>
            <p className="text-xs italic text-muted-foreground/70">
              Observation: {weakness.evidence}
            </p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
