import { CvAnalysisSchema } from './cv-analysis.schema';

describe('CvAnalysisSchema', () => {
  it('should validate a complete valid analysis', () => {
    const validAnalysis = {
      overallScore: 82,
      summary: 'Experienced software developer with 5 years of experience.',
      strengths: [
        {
          title: 'Strong technical skills',
          description: 'Proficient in TypeScript and React.',
          evidence: 'Listed TypeScript, React, and Node.js as technologies.',
        },
      ],
      weaknesses: [
        {
          title: 'Missing link to portfolio',
          description: 'No portfolio or GitHub link provided.',
          evidence: 'No links section found in the CV.',
        },
      ],
      technicalSkills: ['TypeScript', 'React', 'Node.js'],
      softSkills: ['Communication', 'Teamwork'],
      missingSkills: ['Docker', 'Kubernetes'],
      recommendations: [
        {
          priority: 'high' as const,
          recommendation: 'Add a portfolio link.',
        },
      ],
    };

    const result = CvAnalysisSchema.safeParse(validAnalysis);
    expect(result.success).toBe(true);
  });

  it('should reject score below 0', () => {
    const invalidAnalysis = {
      overallScore: -5,
      summary: 'Test',
      strengths: [],
      weaknesses: [],
      technicalSkills: [],
      softSkills: [],
      missingSkills: [],
      recommendations: [],
    };

    const result = CvAnalysisSchema.safeParse(invalidAnalysis);
    expect(result.success).toBe(false);
  });

  it('should reject score above 100', () => {
    const invalidAnalysis = {
      overallScore: 150,
      summary: 'Test',
      strengths: [],
      weaknesses: [],
      technicalSkills: [],
      softSkills: [],
      missingSkills: [],
      recommendations: [],
    };

    const result = CvAnalysisSchema.safeParse(invalidAnalysis);
    expect(result.success).toBe(false);
  });

  it('should reject invalid priority level', () => {
    const invalidAnalysis = {
      overallScore: 50,
      summary: 'Test',
      strengths: [],
      weaknesses: [],
      technicalSkills: [],
      softSkills: [],
      missingSkills: [],
      recommendations: [
        {
          priority: 'urgent',
          recommendation: 'Test',
        },
      ],
    };

    const result = CvAnalysisSchema.safeParse(invalidAnalysis);
    expect(result.success).toBe(false);
  });

  it('should reject missing required fields', () => {
    const incompleteAnalysis = {
      overallScore: 50,
    };

    const result = CvAnalysisSchema.safeParse(incompleteAnalysis);
    expect(result.success).toBe(false);
  });

  it('should accept score of 0', () => {
    const analysis = {
      overallScore: 0,
      summary: 'Test',
      strengths: [],
      weaknesses: [],
      technicalSkills: [],
      softSkills: [],
      missingSkills: [],
      recommendations: [],
    };

    const result = CvAnalysisSchema.safeParse(analysis);
    expect(result.success).toBe(true);
  });

  it('should accept score of 100', () => {
    const analysis = {
      overallScore: 100,
      summary: 'Test',
      strengths: [],
      weaknesses: [],
      technicalSkills: [],
      softSkills: [],
      missingSkills: [],
      recommendations: [],
    };

    const result = CvAnalysisSchema.safeParse(analysis);
    expect(result.success).toBe(true);
  });
});
