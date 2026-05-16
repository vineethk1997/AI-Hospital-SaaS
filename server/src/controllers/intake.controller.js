import SymptomIntake from '../models/symptomIntake.model.js';
import { analyzeSymptoms } from '../services/openai.service.js';

export const createIntake = async (req, res, next) => {
  try {
    const { symptoms, duration, severity } = req.body;

    if (!symptoms?.trim()) {
      return res.status(400).json({ message: 'Symptoms are required' });
    }

    const analysis = await analyzeSymptoms({
      symptoms,
      duration,
      patientReportedSeverity: severity
    });

    const intake = await SymptomIntake.create({
      tenantId: req.tenantId || req.user?.tenantId || null,
      patientId: req.user?._id || null,
      symptoms,
      duration,
      severity: analysis.severity,
      recommendedDepartment: analysis.recommendedDepartment,
      emergencyFlag: analysis.emergencyFlag,
      recommendation: analysis.recommendation,
      aiSummary: analysis.recommendation
    });

    res.status(201).json({ intake, analysis });
  } catch (error) {
    next(error);
  }
};

export const listIntakes = async (req, res, next) => {
  try {
    const query = req.tenantId ? { tenantId: req.tenantId } : {};
    const intakes = await SymptomIntake.find(query)
      .populate('patientId', 'name email')
      .sort({ createdAt: -1 });

    res.json({ intakes });
  } catch (error) {
    next(error);
  }
};
