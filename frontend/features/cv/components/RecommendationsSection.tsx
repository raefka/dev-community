"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Lightbulb } from "lucide-react";
import type { CvRecommendation } from "../types/cv.types";

interface RecommendationsSectionProps {
  recommendations: CvRecommendation[];
}

function getPriorityVariant(
  priority: string,
): "destructive" | "secondary" | "outline" {
  if (priority === "high") return "destructive";
  if (priority === "medium") return "secondary";
  return "outline";
}

export function RecommendationsSection({
  recommendations,
}: RecommendationsSectionProps) {
  if (recommendations.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Lightbulb className="size-4 text-amber-500" />
          Recommendations
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {recommendations.map((rec, i) => (
          <div key={i} className="flex items-start gap-3">
            <Badge
              variant={getPriorityVariant(rec.priority)}
              className="mt-0.5 shrink-0 text-xs"
            >
              {rec.priority}
            </Badge>
            <p className="text-sm text-muted-foreground">
              {rec.recommendation}
            </p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
