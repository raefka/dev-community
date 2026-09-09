"use client";

import { useEffect, useState } from "react";
import { cvService } from "../services/cv.service";
import type { CvAnalysisListEntry } from "../types/cv.types";
import { useLocale } from "@/lib/i18n/locale-provider";
import { Button } from "@/components/ui/button";
import { Loader2, FileText, Calendar, ArrowRight } from "lucide-react";

interface CvHistoryProps {
  onSelectAnalysis: (id: number) => void;
  onAnalyzeNew: () => void;
}

function getScoreColor(score: number): string {
  if (score >= 80) return "bg-emerald-100 text-emerald-700";
  if (score >= 60) return "bg-amber-100 text-amber-700";
  return "bg-red-100 text-red-700";
}

export function CvHistory({ onSelectAnalysis, onAnalyzeNew }: CvHistoryProps) {
  const { t } = useLocale();
  const [analyses, setAnalyses] = useState<CvAnalysisListEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAnalyses() {
      try {
        setLoading(true);
        const data = await cvService.getAnalyses();
        setAnalyses(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : t.cvHistory.failedLoad
        );
      } finally {
        setLoading(false);
      }
    }
    fetchAnalyses();
  }, [t.cvHistory.failedLoad]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Loader2 className="size-8 animate-spin text-muted-foreground" />
        <p className="mt-4 text-sm text-muted-foreground">
          {t.cvHistory.loading}
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-center">
        <p className="text-sm text-destructive">{error}</p>
      </div>
    );
  }

  if (analyses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="rounded-full bg-muted p-4">
          <FileText className="size-8 text-muted-foreground" />
        </div>
        <h3 className="mt-4 text-lg font-medium">{t.cvHistory.noAnalyses}</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {t.cvHistory.noAnalysesDescription}
        </p>
        <Button onClick={onAnalyzeNew} className="mt-6" size="lg">
          {t.cvHistory.analyzeNew}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">{t.cvHistory.title}</h2>
          <p className="text-sm text-muted-foreground">
            {t.cvHistory.subtitle}
          </p>
        </div>
        <Button onClick={onAnalyzeNew} size="sm">
          {t.cvHistory.analyzeNew}
        </Button>
      </div>

      <div className="space-y-3">
        {analyses.map((entry) => (
          <div
            key={entry.id}
            className="group flex items-center justify-between rounded-lg border bg-card p-4 transition-colors hover:bg-accent/50"
          >
            <div className="flex items-center gap-4">
              <div
                className={`flex size-12 mr-2 items-center justify-center rounded-full font-bold ${getScoreColor(entry.overallScore)}`}
              >
                {entry.overallScore}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {entry.cv.originalFileName}
                </p>
                <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                  <Calendar className="size-3" />
                  <span>
                    {t.cvHistory.analyzedOn}{" "}
                    {new Date(entry.createdAt).toLocaleDateString()}
                  </span>
                </div>
                {entry.summary && (
                  <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                    {entry.summary}
                  </p>
                )}
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onSelectAnalysis(entry.id)}
              className="shrink-0"
            >
              {t.cvHistory.viewDetails}
              <ArrowRight className="ml-2 size-4" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}