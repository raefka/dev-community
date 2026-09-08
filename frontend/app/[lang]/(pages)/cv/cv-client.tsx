"use client";

import { useState, useCallback } from "react";
import { CvUploader } from "@/features/cv/components/CvUploader";
import { CvAnalysisView } from "@/features/cv/components/CvAnalysisView";
import { cvService } from "@/features/cv/services/cv.service";
import type { CvAnalysis } from "@/features/cv/types/cv.types";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2, AlertCircle } from "lucide-react";

export default function CvClient() {
  const [file, setFile] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<CvAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = useCallback(async () => {
    if (!file) return;

    setLoading(true);
    setError(null);

    try {
      const result = await cvService.analyzeCv(file);
      setAnalysis(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Analysis failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [file]);

  const handleReset = useCallback(() => {
    setFile(null);
    setAnalysis(null);
    setError(null);
  }, []);

  if (analysis) {
    return (
      <div className="min-h-screen bg-zinc-50">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={handleReset}>
              <ArrowLeft className="size-4" />
            </Button>
            <div>
              <h1 className="text-xl font-semibold">CV Analysis</h1>
              <p className="text-sm text-muted-foreground">
                {file?.name}
              </p>
            </div>
          </div>
          <CvAnalysisView analysis={analysis} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold">CV Analyzer</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Upload your CV to get AI-powered feedback and improvement
            recommendations.
          </p>
        </div>

        <CvUploader onFileSelect={setFile} disabled={loading} />

        {file && !analysis && (
          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between rounded-lg border bg-card p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-md bg-muted p-2">
                  <span className="text-xs font-medium uppercase">PDF</span>
                </div>
                <div>
                  <p className="text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setFile(null)}
              >
                &times;
              </Button>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/5 p-4">
                <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}

            <Button
              onClick={handleAnalyze}
              disabled={loading}
              className="w-full"
              size="lg"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Analyzing CV...
                </>
              ) : (
                "Analyze CV"
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
