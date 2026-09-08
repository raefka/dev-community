export interface CvStrength {
  title: string;
  description: string;
  evidence: string;
}

export interface CvWeakness {
  title: string;
  description: string;
  evidence: string;
}

export interface CvRecommendation {
  priority: "high" | "medium" | "low";
  recommendation: string;
}

export interface CvAnalysis {
  id: number;
  overallScore: number;
  summary: string;
  strengths: CvStrength[];
  weaknesses: CvWeakness[];
  technicalSkills: string[];
  softSkills: string[];
  missingSkills: string[];
  recommendations: CvRecommendation[];
  createdAt: string;
}

export interface CvAnalysisListEntry {
  id: number;
  cv: {
    id: number;
    originalFileName: string;
    createdAt: string;
  };
  overallScore: number;
  summary: string;
  createdAt: string;
}
