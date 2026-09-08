"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScoreCard } from "./ScoreCard";
import { StrengthsCard } from "./StrengthsCard";
import { WeaknessesCard } from "./WeaknessesCard";
import { SkillsSection } from "./SkillsSection";
import { RecommendationsSection } from "./RecommendationsSection";
import type { CvAnalysis } from "../types/cv.types";

interface CvAnalysisViewProps {
  analysis: CvAnalysis;
}

export function CvAnalysisView({ analysis }: CvAnalysisViewProps) {
  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-[auto_1fr]">
        <Card className="flex items-center justify-center px-8">
          <CardContent className="pt-6">
            <ScoreCard score={analysis.overallScore} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {analysis.summary}
            </p>
          </CardContent>
        </Card>
      </div>

      <StrengthsCard strengths={analysis.strengths} />
      <WeaknessesCard weaknesses={analysis.weaknesses} />
      <SkillsSection
        technicalSkills={analysis.technicalSkills}
        softSkills={analysis.softSkills}
        missingSkills={analysis.missingSkills}
      />
      <RecommendationsSection recommendations={analysis.recommendations} />
    </div>
  );
}
