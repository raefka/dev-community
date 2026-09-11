import { z } from 'zod';

const StrengthSchema = z.object({
  title: z.string().describe('Short title of the strength'),
  description: z.string().describe('Detailed explanation of the strength'),
  evidence: z
    .string()
    .describe('Specific evidence from the CV supporting this strength'),
});

const WeaknessSchema = z.object({
  title: z.string().describe('Short title of the weakness'),
  description: z
    .string()
    .describe('Detailed explanation of the weakness or gap'),
  evidence: z.string().describe('Specific evidence or observation from the CV'),
});

const RecommendationSchema = z.object({
  priority: z
    .enum(['high', 'medium', 'low'])
    .describe('Priority level of the recommendation'),
  recommendation: z.string().describe('Actionable recommendation'),
});

export const CvAnalysisSchema = z.object({
  overallScore: z
    .number()
    .min(0)
    .max(100)
    .describe('Overall CV quality score from 0 to 100'),
  summary: z.string().describe('Brief professional summary of the CV'),
  strengths: z
    .array(StrengthSchema)
    .describe('List of CV strengths with evidence'),
  weaknesses: z
    .array(WeaknessSchema)
    .describe('List of weaknesses or gaps found in the CV'),
  technicalSkills: z
    .array(z.string())
    .describe('Technical skills mentioned in the CV'),
  softSkills: z.array(z.string()).describe('Soft skills mentioned in the CV'),
  missingSkills: z
    .array(z.string())
    .describe('Skills that appear to be missing or could strengthen the CV'),
  recommendations: z
    .array(RecommendationSchema)
    .describe('Actionable recommendations to improve the CV'),
});

export type CvAnalysis = z.infer<typeof CvAnalysisSchema>;
