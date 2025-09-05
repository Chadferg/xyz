import { SafetyIncident, SafetyHazard } from '../store/slices/safetySlice';

export interface VideoAnalysisResult {
  hazards: string[];
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  recommendations: string[];
  confidence: number;
  timestamp: string;
}

export interface RiskAssessment {
  overallRisk: 'low' | 'medium' | 'high' | 'critical';
  riskFactors: string[];
  mitigationSteps: string[];
  predictedIncidents: string[];
  confidence: number;
}

export interface PredictiveMaintenance {
  equipmentId: string;
  failureProbability: number;
  nextFailure: string;
  recommendedActions: {
    action: string;
    priority: 'immediate' | 'short_term' | 'long_term';
    confidence: number;
    estimatedCost: number;
    estimatedTime: string;
  }[];
  savings: {
    costSavings: number;
    downtimePrevention: number;
    safetyImprovement: number;
  };
  trends: {
    failureRate: number;
    maintenanceCost: number;
    uptimePercentage: number;
  };
}

export interface SafetyAnalytics {
  incidentTrends: {
    totalIncidents: number;
    trend: 'increasing' | 'decreasing' | 'stable';
    percentageChange: number;
  };
  riskHotspots: {
    location: string;
    riskLevel: number;
    incidentCount: number;
  }[];
  complianceScore: number;
  recommendations: string[];
}

export interface EmergencyResponse {
  incidentType: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  responseProtocol: string[];
  requiredResources: string[];
  estimatedResponseTime: string;
  contactList: {
    role: string;
    name: string;
    contact: string;
  }[];
}

class AIService {
  // Video Analysis - Analyze safety videos for hazards
  async analyzeVideo(videoUri: string): Promise<VideoAnalysisResult> {
    try {
      console.log('Analyzing video for safety hazards:', videoUri);

      // Simulate AI analysis (replace with actual AI/ML service)
      const mockResult: VideoAnalysisResult = {
        hazards: [
          'Unguarded machinery',
          'Improper PPE usage',
          'Blocked emergency exits'
        ],
        riskLevel: 'high',
        recommendations: [
          'Install machine guards immediately',
          'Provide proper PPE training',
          'Clear emergency exit pathways'
        ],
        confidence: 0.87,
        timestamp: new Date().toISOString()
      };

      return mockResult;
    } catch (error) {
      console.error('Video analysis failed:', error);
      throw new Error('Failed to analyze video');
    }
  }

  // Risk Assessment - Evaluate overall workplace safety
  async assessRisk(incidents: SafetyIncident[], hazards: SafetyHazard[]): Promise<RiskAssessment> {
    try {
      console.log('Performing risk assessment...');

      // Analyze incident patterns
      const criticalIncidents = incidents.filter(i => i.severity === 'critical').length;
      const highSeverityIncidents = incidents.filter(i => i.severity === 'high').length;
      const activeHazards = hazards.filter(h => h.status === 'active').length;

      // Calculate risk factors
      const riskFactors = [];
      if (criticalIncidents > 0) riskFactors.push('Multiple critical incidents');
      if (highSeverityIncidents > 2) riskFactors.push('High incident frequency');
      if (activeHazards > 5) riskFactors.push('Multiple unresolved hazards');

      // Determine overall risk
      let overallRisk: 'low' | 'medium' | 'high' | 'critical' = 'low';
      if (criticalIncidents > 0 || activeHazards > 10) overallRisk = 'critical';
      else if (highSeverityIncidents > 2 || activeHazards > 5) overallRisk = 'high';
      else if (incidents.length > 10 || activeHazards > 2) overallRisk = 'medium';

      const mockAssessment: RiskAssessment = {
        overallRisk,
        riskFactors,
        mitigationSteps: [
          'Implement additional safety training',
          'Increase equipment maintenance frequency',
          'Enhance hazard reporting procedures'
        ],
        predictedIncidents: [
          'Potential equipment failure in next 30 days',
          'Increased slip hazards during rainy season'
        ],
        confidence: 0.82
      };

      return mockAssessment;
    } catch (error) {
      console.error('Risk assessment failed:', error);
      throw new Error('Failed to assess risk');
    }
  }

  // Predictive Maintenance - Predict equipment failures
  async predictMaintenance(equipmentId: string): Promise<PredictiveMaintenance> {
    try {
      console.log('Predicting maintenance for equipment:', equipmentId);

      const mockPrediction: PredictiveMaintenance = {
        equipmentId,
        failureProbability: 0.23,
        nextFailure: '2024-02-15',
        recommendedActions: [
          {
            action: 'Replace worn bearings',
            priority: 'short_term',
            confidence: 0.89,
            estimatedCost: 2500,
            estimatedTime: '4 hours'
          },
          {
            action: 'Lubricate moving parts',
            priority: 'immediate',
            confidence: 0.95,
            estimatedCost: 150,
            estimatedTime: '30 minutes'
          }
        ],
        savings: {
          costSavings: 15000,
          downtimePrevention: 48,
          safetyImprovement: 85
        },
        trends: {
          failureRate: 0.12,
          maintenanceCost: 3200,
          uptimePercentage: 94.5
        }
      };

      return mockPrediction;
    } catch (error) {
      console.error('Predictive maintenance failed:', error);
      throw new Error('Failed to predict maintenance');
    }
  }

  // Safety Analytics - Generate insights from data
  async generateAnalytics(incidents: SafetyIncident[], hazards: SafetyHazard[]): Promise<SafetyAnalytics> {
    try {
      console.log('Generating safety analytics...');

      const totalIncidents = incidents.length;
      const recentIncidents = incidents.filter(i =>
        new Date(i.reportedAt) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      ).length;

      // Calculate trend
      const trend = recentIncidents > totalIncidents * 0.3 ? 'increasing' :
                   recentIncidents < totalIncidents * 0.1 ? 'decreasing' : 'stable';

      const mockAnalytics: SafetyAnalytics = {
        incidentTrends: {
          totalIncidents,
          trend,
          percentageChange: trend === 'increasing' ? 15.2 : trend === 'decreasing' ? -8.7 : 2.1
        },
        riskHotspots: [
          {
            location: 'Warehouse A',
            riskLevel: 8.5,
            incidentCount: 12
          },
          {
            location: 'Production Line 2',
            riskLevel: 7.2,
            incidentCount: 8
          }
        ],
        complianceScore: 87.5,
        recommendations: [
          'Increase safety training frequency',
          'Implement equipment maintenance schedule',
          'Enhance hazard reporting procedures'
        ]
      };

      return mockAnalytics;
    } catch (error) {
      console.error('Analytics generation failed:', error);
      throw new Error('Failed to generate analytics');
    }
  }

  // Emergency Response - Generate response protocols
  async generateEmergencyResponse(incidentType: string, severity: string): Promise<EmergencyResponse> {
    try {
      console.log('Generating emergency response for:', incidentType, severity);

      const mockResponse: EmergencyResponse = {
        incidentType,
        priority: severity as 'low' | 'medium' | 'high' | 'critical',
        responseProtocol: [
          'Evacuate affected area immediately',
          'Contact emergency services',
          'Secure the incident site',
          'Notify safety officer'
        ],
        requiredResources: [
          'First aid kit',
          'Fire extinguisher',
          'Emergency contact list',
          'Safety equipment'
        ],
        estimatedResponseTime: '5-10 minutes',
        contactList: [
          {
            role: 'Safety Officer',
            name: 'John Smith',
            contact: '+1-555-0101'
          },
          {
            role: 'Emergency Services',
            name: 'Local Fire Department',
            contact: '911'
          },
          {
            role: 'Medical Emergency',
            name: 'Ambulance Service',
            contact: '+1-555-0111'
          }
        ]
      };

      return mockResponse;
    } catch (error) {
      console.error('Emergency response generation failed:', error);
      throw new Error('Failed to generate emergency response');
    }
  }

  // Incident Classification - Auto-classify incidents
  async classifyIncident(description: string): Promise<{
    category: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    keywords: string[];
    confidence: number;
  }> {
    try {
      console.log('Classifying incident:', description);

      // Simple keyword-based classification (replace with ML model)
      const lowerDesc = description.toLowerCase();

      let category = 'General';
      let severity: 'low' | 'medium' | 'high' | 'critical' = 'medium';
      const keywords: string[] = [];

      if (lowerDesc.includes('fall') || lowerDesc.includes('slip')) {
        category = 'Fall/Slip';
        severity = lowerDesc.includes('serious') ? 'high' : 'medium';
        keywords.push('fall', 'slip', 'trip');
      } else if (lowerDesc.includes('equipment') || lowerDesc.includes('machine')) {
        category = 'Equipment Failure';
        severity = 'high';
        keywords.push('equipment', 'machine', 'failure');
      } else if (lowerDesc.includes('chemical') || lowerDesc.includes('spill')) {
        category = 'Chemical Incident';
        severity = 'critical';
        keywords.push('chemical', 'spill', 'hazard');
      } else if (lowerDesc.includes('fire')) {
        category = 'Fire';
        severity = 'critical';
        keywords.push('fire', 'smoke', 'burn');
      }

      return {
        category,
        severity,
        keywords,
        confidence: 0.78
      };
    } catch (error) {
      console.error('Incident classification failed:', error);
      throw new Error('Failed to classify incident');
    }
  }

  // Safety Training Recommendations
  async generateTrainingRecommendations(incidents: SafetyIncident[]): Promise<{
    required: string[];
    priority: 'low' | 'medium' | 'high';
    estimatedTime: string;
    expectedImprovement: number;
  }> {
    try {
      console.log('Generating training recommendations...');

      const recommendations = [];
      const fallIncidents = incidents.filter(i => i.description.toLowerCase().includes('fall')).length;
      const equipmentIncidents = incidents.filter(i => i.description.toLowerCase().includes('equipment')).length;

      if (fallIncidents > 0) {
        recommendations.push('Slip and Fall Prevention Training');
      }

      if (equipmentIncidents > 0) {
        recommendations.push('Equipment Safety Training');
        recommendations.push('Lockout/Tagout Procedures');
      }

      if (incidents.length > 5) {
        recommendations.push('General Safety Awareness');
      }

      return {
        required: recommendations,
        priority: incidents.length > 10 ? 'high' : incidents.length > 5 ? 'medium' : 'low',
        estimatedTime: recommendations.length > 2 ? '8 hours' : '4 hours',
        expectedImprovement: Math.min(30, incidents.length * 2)
      };
    } catch (error) {
      console.error('Training recommendations failed:', error);
      throw new Error('Failed to generate training recommendations');
    }
  }

  // Compliance Monitoring
  async checkCompliance(incidents: SafetyIncident[], policies: string[]): Promise<{
    score: number;
    violations: string[];
    recommendations: string[];
  }> {
    try {
      console.log('Checking compliance...');

      const violations = [];
      let score = 100;

      // Check for repeated incidents
      const incidentTypes = incidents.map(i => i.incidentType);
      const duplicates = incidentTypes.filter((type, index) => incidentTypes.indexOf(type) !== index);

      if (duplicates.length > 0) {
        violations.push('Repeated incident types indicate training gaps');
        score -= 15;
      }

      // Check reporting timeliness
      const recentIncidents = incidents.filter(i =>
        new Date(i.reportedAt) > new Date(Date.now() - 24 * 60 * 60 * 1000)
      );

      if (recentIncidents.length > 3) {
        violations.push('High frequency of recent incidents');
        score -= 10;
      }

      return {
        score: Math.max(0, score),
        violations,
        recommendations: [
          'Implement regular safety audits',
          'Enhance incident reporting training',
          'Review and update safety procedures'
        ]
      };
    } catch (error) {
      console.error('Compliance check failed:', error);
      throw new Error('Failed to check compliance');
    }
  }

  // ===== ADVANCED AI DOCUMENT TOOLS =====

  // Document Translator - Multi-language document translation
  async translateDocument(content: string, targetLanguage: string, sourceLanguage?: string): Promise<{
    translatedContent: string;
    detectedLanguage: string;
    confidence: number;
    wordCount: number;
  }> {
    try {
      console.log('Translating document to:', targetLanguage);

      // Mock translation service (replace with actual translation API)
      const mockTranslation = {
        translatedContent: `[Translated to ${targetLanguage}]: ${content}`,
        detectedLanguage: sourceLanguage || 'en',
        confidence: 0.92,
        wordCount: content.split(' ').length
      };

      return mockTranslation;
    } catch (error) {
      console.error('Document translation failed:', error);
      throw new Error('Failed to translate document');
    }
  }

  // Version Comparator - Compare document versions
  async compareDocumentVersions(originalContent: string, newContent: string): Promise<{
    changes: {
      type: 'addition' | 'deletion' | 'modification';
      lineNumber: number;
      originalText?: string;
      newText?: string;
      severity: 'minor' | 'moderate' | 'major';
    }[];
    summary: {
      totalChanges: number;
      additions: number;
      deletions: number;
      modifications: number;
      similarityScore: number;
    };
    recommendations: string[];
  }> {
    try {
      console.log('Comparing document versions...');

      // Simple diff algorithm (replace with advanced diff library)
      const originalLines = originalContent.split('\n');
      const newLines = newContent.split('\n');

      const changes = [];
      const maxLines = Math.max(originalLines.length, newLines.length);

      for (let i = 0; i < maxLines; i++) {
        const originalLine = originalLines[i] || '';
        const newLine = newLines[i] || '';

        if (originalLine !== newLine) {
          if (!originalLine && newLine) {
            changes.push({
              type: 'addition' as const,
              lineNumber: i + 1,
              newText: newLine,
              severity: 'moderate' as const
            });
          } else if (originalLine && !newLine) {
            changes.push({
              type: 'deletion' as const,
              lineNumber: i + 1,
              originalText: originalLine,
              severity: 'moderate' as const
            });
          } else {
            changes.push({
              type: 'modification' as const,
              lineNumber: i + 1,
              originalText: originalLine,
              newText: newLine,
              severity: 'minor' as const
            });
          }
        }
      }

      const summary = {
        totalChanges: changes.length,
        additions: changes.filter(c => c.type === 'addition').length,
        deletions: changes.filter(c => c.type === 'deletion').length,
        modifications: changes.filter(c => c.type === 'modification').length,
        similarityScore: Math.max(0, 100 - (changes.length * 5))
      };

      const recommendations = [];
      if (summary.totalChanges > 10) {
        recommendations.push('Major revision detected - consider impact assessment');
      }
      if (summary.deletions > summary.additions) {
        recommendations.push('Significant content removal - verify completeness');
      }

      return {
        changes,
        summary,
        recommendations
      };
    } catch (error) {
      console.error('Document comparison failed:', error);
      throw new Error('Failed to compare documents');
    }
  }

  // Compliance Checker - Automated regulatory compliance
  async checkDocumentCompliance(content: string, regulations: string[]): Promise<{
    complianceScore: number;
    violations: {
      regulation: string;
      severity: 'low' | 'medium' | 'high' | 'critical';
      description: string;
      recommendation: string;
    }[];
    recommendations: string[];
    overallAssessment: 'compliant' | 'minor_issues' | 'needs_attention' | 'non_compliant';
  }> {
    try {
      console.log('Checking document compliance...');

      const violations = [];
      let complianceScore = 100;

      // Check for common compliance issues
      const lowerContent = content.toLowerCase();

      regulations.forEach(regulation => {
        const regLower = regulation.toLowerCase();

        if (regLower.includes('safety') && !lowerContent.includes('safety')) {
          violations.push({
            regulation,
            severity: 'high' as const,
            description: 'Missing safety references',
            recommendation: 'Add safety compliance section'
          });
          complianceScore -= 20;
        }

        if (regLower.includes('training') && !lowerContent.includes('training')) {
          violations.push({
            regulation,
            severity: 'medium' as const,
            description: 'No training requirements mentioned',
            recommendation: 'Include training compliance details'
          });
          complianceScore -= 10;
        }
      });

      let overallAssessment: 'compliant' | 'minor_issues' | 'needs_attention' | 'non_compliant' = 'compliant';
      if (complianceScore < 70) overallAssessment = 'non_compliant';
      else if (complianceScore < 85) overallAssessment = 'needs_attention';
      else if (complianceScore < 95) overallAssessment = 'minor_issues';

      return {
        complianceScore: Math.max(0, complianceScore),
        violations,
        recommendations: [
          'Review and update compliance sections',
          'Add regulatory references',
          'Implement compliance monitoring'
        ],
        overallAssessment
      };
    } catch (error) {
      console.error('Compliance check failed:', error);
      throw new Error('Failed to check document compliance');
    }
  }

  // Smart Document Summarizer - AI-generated summaries
  async summarizeDocument(content: string, summaryType: 'executive' | 'detailed' | 'bullet_points' = 'executive'): Promise<{
    summary: string;
    keyPoints: string[];
    wordCount: number;
    readingTime: string;
    confidence: number;
  }> {
    try {
      console.log('Generating document summary...');

      const wordCount = content.split(' ').length;
      const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);

      // Extract key sentences (simple algorithm - replace with ML model)
      const keyPoints = sentences
        .filter(sentence => sentence.length > 20)
        .slice(0, 5)
        .map(sentence => sentence.trim());

      let summary = '';
      switch (summaryType) {
        case 'executive':
          summary = `This ${wordCount}-word document covers key aspects including ${keyPoints.slice(0, 3).join(', ').toLowerCase()}.`;
          break;
        case 'detailed':
          summary = `The document contains ${sentences.length} sentences and ${wordCount} words. Key topics include: ${keyPoints.join('. ')}`;
          break;
        case 'bullet_points':
          summary = keyPoints.map(point => `• ${point}`).join('\n');
          break;
      }

      const readingTime = `${Math.ceil(wordCount / 200)} min read`;

      return {
        summary,
        keyPoints,
        wordCount,
        readingTime,
        confidence: 0.85
      };
    } catch (error) {
      console.error('Document summarization failed:', error);
      throw new Error('Failed to summarize document');
    }
  }
}

// Export singleton instance
export const aiService = new AIService();
export default aiService;
