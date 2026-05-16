import OpenAI from 'openai';
import { env } from '../config/env.js';
import { getMockSymptomAnalysis } from './mockAi.service.js';

const symptomAnalysisSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    recommendedDepartment: {
      type: 'string',
      description: 'Best hospital department for initial routing.'
    },
    severity: {
      type: 'string',
      enum: ['low', 'medium', 'high'],
      description: 'Initial triage severity based on the provided symptoms.'
    },
    emergencyFlag: {
      type: 'boolean',
      description: 'True if symptoms suggest urgent or emergency care may be needed.'
    },
    recommendation: {
      type: 'string',
      description: 'Brief patient-facing next step. Must not claim a diagnosis.'
    }
  },
  required: ['recommendedDepartment', 'severity', 'emergencyFlag', 'recommendation']
};

const getClient = () => {
  if (!env.openaiApiKey) {
    const error = new Error('OPENAI_API_KEY is required for symptom analysis');
    error.statusCode = 500;
    throw error;
  }

  return new OpenAI({ apiKey: env.openaiApiKey });
};

const shouldUseDevelopmentFallback = () => env.nodeEnv === 'development';

export const analyzeSymptoms = async ({ symptoms, duration, patientReportedSeverity }) => {
  try {
    const openai = getClient();

    const response = await openai.responses.create({
      model: 'gpt-4.1-mini',
      input: [
        {
          role: 'system',
          content:
            'You are a hospital triage assistant. Analyze symptoms for routing only. Do not diagnose. Return concise JSON that matches the schema.'
        },
        {
          role: 'user',
          content: JSON.stringify({
            symptoms,
            duration: duration || null,
            patientReportedSeverity: patientReportedSeverity || null
          })
        }
      ],
      text: {
        format: {
          type: 'json_schema',
          name: 'symptom_analysis',
          strict: true,
          schema: symptomAnalysisSchema
        }
      }
    });

    return {
      ...JSON.parse(response.output_text),
      source: 'openai'
    };
  } catch (error) {
    if (shouldUseDevelopmentFallback()) {
      console.warn(`OpenAI symptom analysis failed. Using development mock fallback: ${error.message}`);
      return {
        ...getMockSymptomAnalysis({ symptoms }),
        source: 'mock'
      };
    }

    error.statusCode = error.statusCode || 502;
    error.message = error.message || 'Unable to analyze symptoms';
    throw error;
  }
};
