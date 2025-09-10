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

// Available AI models for the mobile app
export interface AIModel {
  id: string;
  name: string;
  provider: string;
  version: string;
  capabilities: string[];
  maxTokens: number;
  defaultTemperature: number;
  description: string;
}

// Current hardcoded AI model configurations for mobile app
const AVAILABLE_MODELS: AIModel[] = [
  {
    id: 'gpt4',
    name: 'GPT-4',
    provider: 'OpenAI',
    version: 'gpt-4',
    capabilities: ['text-analysis', 'video-analysis', 'risk-assessment'],
    maxTokens: 2000,
    defaultTemperature: 0.7,
    description: 'Most advanced model for comprehensive safety analysis'
  },
  {
    id: 'gpt35',
    name: 'GPT-3.5 Turbo',
    provider: 'OpenAI',
    version: 'gpt-3.5-turbo',
    capabilities: ['text-analysis', 'basic-video-analysis'],
    maxTokens: 1500,
    defaultTemperature: 0.6,
    description: 'Faster, cost-effective model for routine safety tasks'
  }
];

class AIService {
  private apiKey: string;
  private baseUrl: string = 'https://api.openai.com/v1';
  private currentModel: AIModel = AVAILABLE_MODELS[0]; // Default to GPT-4

  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY || '';
    if (!this.apiKey) {
      console.warn('OPENAI_API_KEY not found in environment variables');
    }

    // Initialize with default model
    this.loadModelConfiguration();
  }

  private loadModelConfiguration() {
    try {
      // Load model preference from environment or use defaults
      const defaultModelId = process.env.DEFAULT_AI_MODEL || 'gpt4';
      const model = AVAILABLE_MODELS.find(m => m.id === defaultModelId);
      if (model) {
        this.currentModel = model;
        console.log(`Using AI model: ${model.name}`);
      }
    } catch (error) {
      console.warn('Failed to load model configuration:', error);
      // Keep default GPT-4
    }
  }

  // Model management methods
  getAvailableModels(): AIModel[] {
    return [...AVAILABLE_MODELS];
  }

  getCurrentModel(): AIModel {
    return this.currentModel;
  }

  switchModel(modelId: string): boolean {
    const model = AVAILABLE_MODELS.find(m => m.id === modelId);
    if (model) {
      this.currentModel = model;
      console.log(`Switched to AI model: ${model.name}`);
      return true;
    }
    return false;
  }

  // Language support for AI interactions and UI
  private currentLanguage: string = 'en';
  private languageChangeListeners: Array<() => void> = [];

  setLanguage(languageCode: string): void {
    this.currentLanguage = languageCode;
    console.log(`Language set to: ${languageCode}`);
    // Notify all listeners of language change
    this.languageChangeListeners.forEach(listener => listener());
  }

  // Subscribe to language changes
  onLanguageChange(listener: () => void): () => void {
    this.languageChangeListeners.push(listener);
    return () => {
      const index = this.languageChangeListeners.indexOf(listener);
      if (index > -1) {
        this.languageChangeListeners.splice(index, 1);
      }
    };
  }

  getLanguage(): string {
    return this.currentLanguage;
  }

  // Translation system for UI text
  private translations: Record<string, Record<string, string>> = {
    'en': {
      // Main Dashboard
      'title': '🏗️ ConstructAI',
      // Safety Dashboard
      'safetyDashboardTitle': 'ConstructAI Safety',
      'safetyDashboardSubtitle': 'Keep your workplace safe',
      'totalIncidents': 'Total Incidents',
      'totalHazards': 'Total Hazards', 
      'syncStatus': 'Sync Status',
      'reportIncident': 'Report Incident',
      'reportHazard': 'Report Hazard',
      'syncData': 'Sync Data',
      'settings': 'Settings',
      'recentIncidents': 'Recent Incidents',
      'noIncidentsReported': 'No incidents reported yet',
      'reportFirstIncident': 'Report First Incident',
      // Main Dashboard
      'subtitle': 'AI-Powered Construction Management Platform',
      'version': 'Version 2.0 • Fully Operational',
      'welcomeTitle': 'Welcome to Your AI Construction Assistant',
      'welcomeText': 'Monitor equipment, manage inventory, ensure safety compliance, and leverage artificial intelligence to optimize your construction operations.',
      'mainModules': '🎯 Main Modules',
      'stockManagement': '📦 Stock Management',
      'stockDescription': 'AI-powered inventory tracking & optimization',
      'safetyManagement': '🛡️ Safety Management',
      'safetyDescription': 'Incident reporting & hazard detection',
      'equipmentManagement': '🔧 Equipment Management',
      'equipmentDescription': 'Predictive maintenance & monitoring',
      'logisticsManagement': '🚛 Logistics Management',
      'logisticsDescription': 'GPS tracking & fleet optimization',
      'inspectionManagement': '🔍 Inspection Management',
      'inspectionDescription': 'AI-powered quality control & inspections',
      'aiTools': '🚀 AI Tools',
      'aiToolsDescription': 'Document processing & analytics',
      'aiSettings': '⚙️ AI Settings',
      'aiSettingsDescription': 'Language & AI model configuration',
      'customizeAI': 'Customize AI experience',

      // Navigation
      'stock': 'Stock',
      'safety': 'Safety',
      'equipment': 'Equipment',
      'logistics': 'Logistics',
      'inspection': 'Inspection',
      'languageSelect': '🌍 Choose Your Language',
      'languageDescription': 'Select your preferred language for AI interactions and safety reports',

      // Settings
      'chooseLanguage': 'Choose Your Language',
      'languagePrompt': 'Select your preferred language for AI interactions and safety reports. This will be used immediately for all AI functions.',
      'currentModel': 'Current AI Model',
      'availableModels': 'Available Models',
      'temperatureSetting': 'Temperature Setting',
      'creativityLevel': 'Creativity Level:',
      'predictableTip': 'Lower values = More predictable responses',
      'creativeTip': 'Higher values = More creative responses',
      'saveSettings': 'Save Settings',
      'resetChanges': 'Reset Changes',

      // Quick Actions
      'quickActions': '⚡ Quick Actions',
      'viewAnalytics': '📊 View Analytics',
      'analyticsDescription': 'Overall project insights',
      'reportIssue': '🚨 Report Issue',
      'issueDescription': 'Quick incident reporting',
      'viewReports': '📋 View Reports',
      'reportsDescription': 'Access all reports',

      // System Status
      'systemStatus': '📊 System Status',
      'allSystemsOnline': 'All Systems Online',
      'cloudSyncActive': 'Cloud Sync Active',
      'securityVerified': 'Security Verified',
      'aiProcessing': 'AI Processing',

      // Getting Started
      'gettingStarted': '🚀 Getting Started',
      'tip1': '1. Click on any module above to explore its features',
      'tip2': '2. Use the bottom navigation to quickly switch between modules',
      'tip3': '3. All data is synchronized across devices in real-time',
      'tip4': '4. AI insights help you make better construction decisions'
    },
    'es': {
      // Safety Dashboard
      'safetyDashboardTitle': 'ConstructAI Seguridad',
      'safetyDashboardSubtitle': 'Mantenga su lugar de trabajo seguro',
      'totalIncidents': 'Incidentes totales',
      'totalHazards': 'Peligros totales',
      'syncStatus': 'Estado de sincronización',
      'reportIncident': 'Reportar incidente',
      'reportHazard': 'Reportar peligro',
      'syncData': 'Sincronizar datos',
      'settings': 'Configuración',
      'aiTools': 'Herramientas IA',
      'recentIncidents': 'Incidentes recientes',
      'noIncidentsReported': 'No hay incidentes reportados aún',
      'reportFirstIncident': 'Reportar primer incidente',
      // Main Dashboard
      'title': '🏗️ ConstructAI',
      'subtitle': 'Plataforma de Gestión de Construcción con IA',
      'version': 'Versión 2.0 • Totalmente Operativa',
      'welcomeTitle': 'Bienvenido a tu Asistente de Construcción AI',
      'welcomeText': 'Monitorea equipos, gestiona inventarios, asegura cumplimiento de seguridad y aprovecha la inteligencia artificial para optimizar tus operaciones de construcción.',
      'mainModules': '🎯 Módulos Principales',
      'stockManagement': '📦 Gestión de Inventario',
      'stockDescription': 'Seguimiento y optimización de inventario con IA',
      'safetyManagement': '🛡️ Gestión de Seguridad',
      'safetyDescription': 'Reportes de incidentes y detección de peligros',
      'equipmentManagement': '🔧 Gestión de Equipos',
      'equipmentDescription': 'Mantenimiento predictivo y monitoreo',
      'logisticsManagement': '🚛 Gestión de Logística',
      'logisticsDescription': 'Seguimiento GPS y optimización de flota',
      'inspectionManagement': '🔍 Gestión de Inspecciones',
      'inspectionDescription': 'Control de calidad e inspecciones con IA',
      'aiTools': '🚀 Herramientas IA',
      'aiToolsDescription': 'Procesamiento de documentos y análisis',
      'aiSettings': '⚙️ Configuración IA',
      'aiSettingsDescription': 'Configuración de idioma y modelo IA',
      'customizeAI': 'Personalizar experiencia IA',

      'stock': 'Inventario',
      'safety': 'Seguridad',
      'equipment': 'Equipos',
      'logistics': 'Logística',
      'inspection': 'Inspección',
      'languageSelect': '🌍 Elige tu Idioma',
      'languageDescription': 'Selecciona tu idioma preferido para interacciones con IA y reportes de seguridad',

      'chooseLanguage': 'Elige tu Idioma',
      'languagePrompt': 'Selecciona tu idioma preferido para interacciones con IA y reportes de seguridad. Se aplicará inmediatamente para todas las funciones de IA.',
      'currentModel': 'Modelo AI Actual',
      'availableModels': 'Modelos Disponibles',
      'temperatureSetting': 'Configuración de Temperatura',
      'creativityLevel': 'Nivel de Creatividad:',
      'predictableTip': 'Valores más bajos = Respuestas más predecibles',
      'creativeTip': 'Valores más altos = Respuestas más creativas',
      'saveSettings': 'Guardar Configuración',
      'resetChanges': 'Restablecer Cambios'
    },
    'fr': {
      // Safety Dashboard
      'safetyDashboardTitle': 'ConstructAI Sécurité',
      'safetyDashboardSubtitle': 'Gardez votre lieu de travail en sécurité',
      'totalIncidents': 'Incidents totaux',
      'totalHazards': 'Dangers totaux',
      'syncStatus': 'Statut de synchronisation',
      'reportIncident': 'Signaler un incident',
      'reportHazard': 'Signaler un danger',
      'syncData': 'Synchroniser les données',
      'settings': 'Paramètres',
      'aiTools': 'Outils IA',
      'recentIncidents': 'Incidents récents',
      'noIncidentsReported': 'Aucun incident signalé',
      'reportFirstIncident': 'Signaler le premier incident',
      // Main Dashboard
      'title': '🏗️ ConstructAI',
      'subtitle': 'Plateforme de Gestion de Construction IA',
      'version': 'Version 2.0 • Totalement Opérationnelle',
      'welcomeTitle': 'Bienvenue dans votre Assistant de Construction IA',
      'welcomeText': 'Surveillez les équipements, gérez les inventaires, assurez la conformité à la sécurité et exploitez l\'intelligence artificielle pour optimiser vos opérations de construction.',
      'mainModules': '🎯 Modules Principaux',
      'stockManagement': '📦 Gestion des Stocks',
      'stockDescription': 'Suivi et optimisation des inventaires IA',
      'safetyManagement': '🛡️ Gestion de la Sécurité',
      'safetyDescription': 'Rapports d\'incidents et détection des dangers',
      'equipmentManagement': '🔧 Gestion des Équipements',
      'equipmentDescription': 'Maintenance prédictive et surveillance',
      'logisticsManagement': '🚛 Gestion Logistique',
      'logisticsDescription': 'Suivi GPS et optimisation de flotte',
      'inspectionManagement': '🔍 Gestion des Inspections',
      'inspectionDescription': 'Contrôle qualité et inspections IA',
      'aiTools': '🚀 Outils IA',
      'aiToolsDescription': 'Traitement de documents et analyse',
      'aiSettings': '⚙️ Paramètres IA',
      'aiSettingsDescription': 'Configuration langue et modèle IA',
      'customizeAI': 'Personnaliser l\'expérience IA',

      'stock': 'Stock',
      'safety': 'Sécurité',
      'equipment': 'Équipement',
      'logistics': 'Logistique',
      'inspection': 'Inspection',
      'languageSelect': '🌍 Choisissez votre Langue',
      'languageDescription': 'Sélectionnez votre langue préférée pour les interactions IA et les rapports de sécurité',

      'chooseLanguage': 'Choisissez votre Langue',
      'languagePrompt': 'Sélectionnez votre langue préférée pour les interactions IA et les rapports de sécurité. Sera appliqué immédiatement pour toutes les fonctions IA.',
      'currentModel': 'Modèle AI Actuel',
      'availableModels': 'Modèles Disponibles',
      'temperatureSetting': 'Paramètre de Température',
      'creativityLevel': 'Niveau de Créativité:',
      'predictableTip': 'Valeurs plus basses = Réponses plus prévisibles',
      'creativeTip': 'Valeurs plus élevées = Réponses plus créatives',
      'saveSettings': 'Enregistrer les Paramètres',
      'resetChanges': 'Réinitialiser les Modifications'
    },
    'de': {
      // Safety Dashboard
      'safetyDashboardTitle': 'ConstructAI Sicherheit',
      'safetyDashboardSubtitle': 'Halten Sie Ihren Arbeitsplatz sicher',
      'totalIncidents': 'Gesamtvorfälle',
      'totalHazards': 'Gesamtgefahren',
      'syncStatus': 'Synchronisationsstatus',
      'reportIncident': 'Vorfall melden',
      'reportHazard': 'Gefahr melden',
      'syncData': 'Daten synchronisieren',
      'settings': 'Einstellungen',
      'aiTools': 'KI-Tools',
      'recentIncidents': 'Aktuelle Vorfälle',
      'noIncidentsReported': 'Keine Vorfälle gemeldet',
      'reportFirstIncident': 'Ersten Vorfall melden',
      // Main Dashboard
      'title': '🏗️ ConstructAI',
      'subtitle': 'KI-gestützte Bauprojekt-Management-Plattform',
      'version': 'Version 2.0 • Vollständig Operationell',
      'welcomeTitle': 'Willkommen zu Ihrer KI-Bauassistentin',
      'welcomeText': 'Überwachen Sie Geräte, verwalten Sie Lagerbestände, sorgen Sie für Sicherheitscompliance und nutzen Sie künstliche Intelligenz, um Ihre Baubetriebe zu optimieren.',
      'mainModules': '🎯 Hauptmodule',
      'stockManagement': '📦 Lagerverwaltung',
      'stockDescription': 'KI-gestützte Lagerbestandsverfolgung & Optimierung',
      'safetyManagement': '🛡️ Sicherheitsmanagement',
      'safetyDescription': 'Vorfallsbereichterstattung & Gefahrenermittlung',
      'equipmentManagement': '🔧 Ausrüstungsmanagement',
      'equipmentDescription': 'Prädiktive Wartung & Überwachung',
      'logisticsManagement': '🚛 Logistik-Management',
      'logisticsDescription': 'GPS-Verfolgung & Flottenoptimierung',
      'inspectionManagement': '🔍 Inspektionsmanagement',
      'inspectionDescription': 'KI-gestützte Qualitätskontrolle & Inspektionen',
      'aiTools': '🚀 KI-Tools',
      'aiToolsDescription': 'Dokumentenverarbeitung & Analyse',
      'aiSettings': '⚙️ KI-Einstellungen',
      'aiSettingsDescription': 'Sprach- & KI-Modell-Konfiguration',
      'customizeAI': 'KI-Erfahrung anpassen',

      'stock': 'Lager',
      'safety': 'Sicherheit',
      'equipment': 'Ausrüstung',
      'logistics': 'Logistik',
      'inspection': 'Inspektion',
      'languageSelect': '🌍 Wählen Sie Ihre Sprache',
      'languageDescription': 'Wählen Sie Ihre bevorzugte Sprache für KI-Interaktionen und Sicherheitsberichte',

      'chooseLanguage': 'Wählen Sie Ihre Sprache',
      'languagePrompt': 'Wählen Sie Ihre bevorzugte Sprache für KI-Interaktionen und Sicherheitsberichte. Wird sofort für alle KI-Funktionen verwendet.',
      'currentModel': 'Aktuelles KI-Modell',
      'availableModels': 'Verfügbare Modelle',
      'temperatureSetting': 'Temperatur-Einstellung',
      'creativityLevel': 'Kreativitätsgrad:',
      'predictableTip': 'Niedrigere Werte = vorhersehbare Antworten',
      'creativeTip': 'Höhere Werte = kreativere Antworten',
      'saveSettings': 'Einstellungen Speichern',
      'resetChanges': 'Änderungen Zurücksetzen'
    },
    'pt': {
      // Safety Dashboard
      'safetyDashboardTitle': 'ConstructAI Segurança',
      'safetyDashboardSubtitle': 'Mantenha seu local de trabalho seguro',
      'totalIncidents': 'Total de Incidentes',
      'totalHazards': 'Total de Riscos',
      'syncStatus': 'Status de Sincronização',
      'reportIncident': 'Relatar Incidente',
      'reportHazard': 'Relatar Risco',
      'syncData': 'Sincronizar Dados',
      'settings': 'Configurações',
      'aiTools': 'Ferramentas IA',
      'recentIncidents': 'Incidentes Recentes',
      'noIncidentsReported': 'Nenhum incidente relatado ainda',
      'reportFirstIncident': 'Relatar Primeiro Incidente',
      // Main Dashboard
      'title': '🏗️ ConstructAI',
      'subtitle': 'Plataforma de Gestão de Construção com IA',
      'version': 'Versão 2.0 • Totalmente Operacional',
      'welcomeTitle': 'Bem-vindo ao seu Assistente de Construção IA',
      'welcomeText': 'Monitore equipamentos, gerencie inventários, garanta conformidade de segurança e aproveite inteligência artificial para otimizar suas operações de construção.',
      'mainModules': '🎯 Módulos Principais',
      'stockManagement': '📦 Gestão de Estoque',
      'stockDescription': 'Rastreamento e otimização de inventário com IA',
      'safetyManagement': '🛡️ Gestão de Segurança',
      'safetyDescription': 'Relatórios de incidentes e detecção de perigos',
      'equipmentManagement': '🔧 Gestão de Equipamentos',
      'equipmentDescription': 'Manutenção preditiva e monitoramento',
      'logisticsManagement': '🚛 Gestão Logística',
      'logisticsDescription': 'Rastreamento GPS e otimização de frota',
      'inspectionManagement': '🔍 Gestão de Inspeções',
      'inspectionDescription': 'Controle de qualidade e inspeções com IA',
      'aiTools': '🚀 Ferramentas IA',
      'aiToolsDescription': 'Processamento de documentos e análise',
      'aiSettings': '⚙️ Configurações IA',
      'aiSettingsDescription': 'Configuração de idioma e modelo IA',
      'customizeAI': 'Personalizar experiência IA',

      'stock': 'Estoque',
      'safety': 'Segurança',
      'equipment': 'Equipgem',
      'logistics': 'Logística',
      'inspection': 'Inspeção',
      'languageSelect': '🌍 Escolha seu Idioma',
      'languageDescription': 'Selecione seu idioma preferido para interações com IA e relatórios de segurança',

      'chooseLanguage': 'Escolha seu Idioma',
      'languagePrompt': 'Selecione seu idioma preferido para interações com IA e relatórios de segurança. Será usado imediatamente para todas as funções de IA.',
      'currentModel': 'Modelo AI Atual',
      'availableModels': 'Modelos Disponíveis',
      'temperatureSetting': 'Configuração de Temperatura',
      'creativityLevel': 'Nível de Criatividade:',
      'predictableTip': 'Valores mais baixos = Respostas mais previsíveis',
      'creativeTip': 'Valores mais altos = Respostas mais criativas',
      'saveSettings': 'Salvar Configurações',
      'resetChanges': 'Redefinir Alterações'
    },
    'ar': {
      // Safety Dashboard
      'safetyDashboardTitle': 'ConstructAI السلامة',
      'safetyDashboardSubtitle': 'حافظ على مكان عملك آمنًا',
      'totalIncidents': 'إجمالي الحوادث',
      'totalHazards': 'إجمالي المخاطر',
      'syncStatus': 'حالة المزامنة',
      'reportIncident': 'الإبلاغ عن حادث',
      'reportHazard': 'الإبلاغ عن خطر',
      'syncData': 'مزامنة البيانات',
      'settings': 'الإعدادات',
      'aiTools': 'أدوات الذكاء الاصطناعي',
      'recentIncidents': 'الحوادث الأخيرة',
      'noIncidentsReported': 'لا توجد حوادث تم الإبلاغ عنها بعد',
      'reportFirstIncident': 'الإبلاغ عن أول حادث',
      // Main Dashboard
      'title': '🏗️ ConstructAI',
      'subtitle': 'منصة إدارة إنشاءات مدعومة بالذكاء الاصطناعي',
      'version': 'الإصدار 2.0 • تعمل بالكامل',
      'welcomeTitle': 'مرحباً بك في مساعد البناء الذي يعمل بالذكاء الاصطناعي',
      'welcomeText': 'راقب المعدات، أدر المخزون، ضمن الامتثال الأمني، واستفد من الذكاء الاصطناعي لتحسين عمليات البناء الخاصة بك.',
      'mainModules': '🎯 الوحدات الرئيسية',
      'stockManagement': '📦 إدارة المخزون',
      'stockDescription': 'تتبع وتحسين المخزون بواسطة الذكاء الاصطناعي',
      'safetyManagement': '🛡️ إدارة السلامة',
      'safetyDescription': 'تقارير الحوادث واكتشاف المخاطر',
      'equipmentManagement': '🔧 إدارة المعدات',
      'equipmentDescription': 'الصيانة التنبؤية والمراقبة',
      'logisticsManagement': '🚛 إدارة اللوجستيات',
      'logisticsDescription': 'تتبع GPS وتحسين الأسطول',
      'inspectionManagement': '🔍 إدارة الفحص',
      'inspectionDescription': 'السيطرة على الجودة والفحوصات بواسطة الذكاء الاصطناعي',
      'aiTools': '🚀 أدوات الذكاء الاصطناعي',
      'aiToolsDescription': 'معالجة المستندات وتحليل البيانات',
      'aiSettings': '⚙️ إعدادات الذكاء الاصطناعي',
      'aiSettingsDescription': 'تكوين اللغة ونموذج الذكاء الاصطناعي',
      'customizeAI': 'تخصيص تجربة الذكاء الاصطناعي',

      'stock': 'المخزون',
      'safety': 'السلامة',
      'equipment': 'المعدات',
      'logistics': 'اللوجستيات',
      'inspection': 'الفحص',
      'languageSelect': '🌍 اختر لغتك',
      'languageDescription': 'اختر لغتك المفضلة للتفاعلات مع الذكاء الاصطناعي وتقارير السلامة',

      'chooseLanguage': 'اختر لغتك',
      'languagePrompt': 'اختر لغتك المفضلة للتفاعلات مع الذكاء الاصطناعي وتقارير السلامة. سيتم استخدامه فوراً لجميع وظائف الذكاء الاصطناعي.',
      'currentModel': 'نموذج الذكاء الاصطناعي الحالي',
      'availableModels': 'النماذج المتاحة',
      'temperatureSetting': 'إعداد درجة الحرارة',
      'creativityLevel': 'مستوى الإبداع:',
      'predictableTip': 'القيم الأقل = ردود أكثر قابلية للتنبؤ',
      'creativeTip': 'القيم الأعلى = ردود أكثر إبداعاً',
      'saveSettings': 'حفظ الإعدادات',
      'resetChanges': 'إعادة تعيين التغييرات'
    },
    'xh': {
      // Safety Dashboard
      'safetyDashboardTitle': 'IConstructAI UKhuseleko',
      'safetyDashboardSubtitle': 'Gcina indawo yakho yokusebenza iphephile',
      'totalIncidents': 'Isamba seengozi',
      'totalHazards': 'Isamba seengozi ezinobungozi',
      'syncStatus': 'Isimo sokuvumelanisa',
      'reportIncident': 'Xela ingozi',
      'reportHazard': 'Xela ingozi ezinobungozi',
      'syncData': 'Vumelanisa idatha',
      'settings': 'Izicwangciso',
      'aiTools': 'Izixhobo ze-AI',
      'recentIncidents': 'Iingozi zakutshanje',
      'noIncidentsReported': 'Akukho ngozi ezixeliweyo okwangoku',
      'reportFirstIncident': 'Xela ingozi yokuqala',
      // Main Dashboard
      'title': '🏗️ IConstructAI',
      'subtitle': 'IQonga lokuLawula uKwakhiwa ngeAI',
      'version': 'I-Version 2.0 • Isebenza ngokuPheleleyo',
      'welcomeTitle': 'Wamkelekile kuMncedisi wakho we-AI woKwakha',
      'welcomeText': 'Jonga izixhobo, lawula uluhlu lokugcina impahla, qiniseka ukuthobela ukhuseleko, futhi usebenzise i-ob灰ce kubukhulu ukukhulisa ukusebenza kwakho kokwakha.',
      'mainModules': '🎯 IModyuli eziNgundoqo',
      'stockManagement': '📦 Ulawulo lwempahla',
      'stockDescription': 'Ukulukwa nokulungiswa kohlolo lweempahla nge-AI',
      'safetyManagement': '🛡️ Ulawulo lokuKhuseleka',
      'safetyDescription': 'Izingxoxo zeengozi nokufunyanwa kwengozi',
      'equipmentManagement': '🔧 Ulawulo lweeZixhobo',
      'equipmentDescription': 'Isondlo esiqinisekiswayo nokuqapha',
      'logisticsManagement': '🚛 Ulawulo lweeLogistics',
      'logisticsDescription': 'Ukulukwa kweGPS nokuphuculwa kweefloti',
      'inspectionManagement': '🔍 Ulawulo loHlolo',
      'inspectionDescription': 'Ulawulo lomgangatho kunye nohlolo nge-AI',
      'aiTools': '🚀 Izixhobo zeAI',
      'aiToolsDescription': 'Ukwenziwa bofakelelo nobalo',
      'aiSettings': '⚙️ Imimiselo yeAI',
      'aiSettingsDescription': 'Ulungiso lolwimi kunye nemodel yeAI',
      'customizeAI': 'Yenza amava eAI ibe yakho',

      'stock': 'Empahla',
      'safety': 'Ukhuseleko',
      'equipment': 'Izixhobo',
      'logistics': 'EeLogistics',
      'inspection': 'Uhlolo',
      'languageSelect': '🌍 Khetha uLwimi lwakho',
      'languageDescription': 'Khetha ulwimi oluthandayo kunxibelelwano neAI neempendulo zikhuseleko',

      'chooseLanguage': 'Khetha uLwimi lwakho',
      'languagePrompt': 'Khetha ulwimi oluthandayo kunxibelelwano neAI neempendulo zikhuseleko. Kuza kusetyenziswa kwangoko kuqaphelo zonke izinqubo zeAI.',
      'currentModel': 'Imodel yeAI eyenziwayo',
      'availableModels': 'Iimodel ezikhoyo',
      'temperatureSetting': 'Umiselo lwesiphepho',
      'creativityLevel': 'Inqanaba lokuQamba:',
      'predictableTip': 'Amaxabiso aphantsi = Iimpendulo eziqikelelwayo ngakumbi',
      'creativeTip': 'Amaxabiso aphezulu = Iimpendulo ezinebubanzi obunene',
      'saveSettings': 'Gcina Imimiselo',
      'resetChanges': 'Buyisela OkuHanjisiweyo'
    },
    'zu': {
      // Safety Dashboard
      'safetyDashboardTitle': 'IConstructAI Ukuphepha',
      'safetyDashboardSubtitle': 'Gcina indawo yakho yokusebenza iphephile',
      'totalIncidents': 'Isamba sezigameko',
      'totalHazards': 'Isamba sezingozi ezinobungozi',
      'syncStatus': 'Isimo sokuvumelanisa',
      'reportIncident': 'Bika isigameko',
      'reportHazard': 'Bika ingozi ezinobungozi',
      'syncData': 'Vumelanisa idatha',
      'settings': 'Izilungiselelo',
      'aiTools': 'Amathuluzi e-AI',
      'recentIncidents': 'Izigameko zakamuva',
      'noIncidentsReported': 'Azikho izingozi ezibikiwe okwamanje',
      'reportFirstIncident': 'Bika isigameko sokuqala',
      // Main Dashboard
      'title': '🏗️ IConstructAI',
      'subtitle': 'Inkambo Yokulawula Ukwakha NgeAI',
      'version': 'Inguqulo 2.0 • Isebenza Ngokugcwele',
      'welcomeTitle': 'Siyabingelela KuMsizi wakho We-AI Wokwakha',
      'welcomeText': 'Qapha okokusebenza wempahla, lawula amabhuku, qiniseka ukuthobela kokulondeka, futhi sebenzisa intacted intelligence ukuze ukhulise ukusebenza kwakho kokwakha.',
      'mainModules': '🎯 Amamodyuli Ayihloko',
      'stockManagement': '📦 Ukulawulwa Okulahlekayo',
      'stockDescription': 'Ukula okuhlelenziswe ngeAI ukulawulwa komkhiqizo',
      'safetyManagement': '🛡️ Ukulawulwa Kokulondeka',
      'safetyDescription': 'Imibiko yezigameko nokutholakala kwezingozi',
      'equipmentManagement': '🔧 Ukulawulwa Kwempahla',
      'equipmentDescription': 'Ukugcinwa okuhlumanayo nokubheka',
      'logisticsManagement': '🚛 Ukulawulwa Kwezokuthutha',
      'logisticsDescription': 'Ukula kwe-GPS nokuthuthukiswa kwesikwele',
      'inspectionManagement': '🔍 Ukulawulwa Kwokuhlola',
      'inspectionDescription': 'Isibalo sekhwalithi nokuhlola nge-AI',
      'aiTools': '🚀 Amathuluzi eAI',
      'aiToolsDescription': 'Ukucutshungulwa kwemibhalo nokuhlazga',
      'aiSettings': '⚙️ Izilungiselelo ZeAI',
      'aiSettingsDescription': 'Ukucushwa cholwimi nemunki yeAI',
      'customizeAI': 'Yenza umlando weAI ube wewakho',

      'stock': 'Okulahlekayo',
      'safety': 'Kulondeka',
      'equipment': 'Empahla',
      'logistics': 'Ukulondoloza',
      'inspection': 'Ukubheka',
      'languageSelect': '🌍 Khetha Ulimi lwakho',
      'languageDescription': 'Khetha ulimi olukhethile lakho lokuxhumana neAI nemibiko yokulondeka',

      'chooseLanguage': 'Khetha Ulimi lwakho',
      'languagePrompt': 'Khetha ulimi olukhethile lakho lokuxhumana neAI nemibiko yokulondeka. Kuza kubuyiselwa ngokushesha kuqaphelo zonke izinto zeAI.',
      'currentModel': 'Imunki yeAI Yamanje',
      'availableModels': 'Amamanki Atholakalayo',
      'temperatureSetting': 'Isilungiselelo Sokushisa',
      'creativityLevel': 'Izinga Lokucabanga:',
      'predictableTip': 'Amanani aphansi = Izimpendulo eziqashelwe ukukhanyeza',
      'creativeTip': 'Amanani aphezulu = Izimpendulo ezishelelayo',
      'saveSettings': 'Londa Izilungiselelo',
      'resetChanges': 'Buyisela Oshintshilegile'
    }
  };

  // Get translated text
  getText(key: string): string {
    return this.translations[this.currentLanguage]?.[key] ||
           this.translations['en']?.[key] ||
           key;
  }

  // Get localized prompts based on current language
  private getLocalizedPrompts(): { systemPrompt: string; userPrefix: string } {
    const prompts: Record<string, { systemPrompt: string; userPrefix: string }> = {
      'en': {
        systemPrompt: 'You are a safety analysis AI. Analyze the provided content for safety hazards...',
        userPrefix: 'Please analyze: '
      },
      'es': {
        systemPrompt: 'Eres una IA de análisis de seguridad. Analiza el contenido proporcionado...',
        userPrefix: 'Por favor analiza: '
      },
      'fr': {
        systemPrompt: 'Vous êtes une IA d\'analyse de sécurité. Analysez le contenu fourni...',
        userPrefix: 'Veuillez analyser: '
      },
      'de': {
        systemPrompt: 'Sie sind eine Sicherheitsanalyse-KI. Analysieren Sie den bereitgestellten Inhalt...',
        userPrefix: 'Bitte analysieren: '
      },
      'pt': {
        systemPrompt: 'Você é uma IA de análise de segurança. Analise o conteúdo fornecido...',
        userPrefix: 'Por favor analise: '
      },
      'ar': {
        systemPrompt: 'أنت ذكاء اصطناعي لتحليل السلامة. حلل المحتوى المقدم...',
        userPrefix: 'يرجى تحليل: '
      },
      'xh': {
        systemPrompt: 'Ungu AI yokuhlaluseka. Hlala uphando kwimigaqo yokhuseleko...',
        userPrefix: 'Nceda uhlaluseke: '
      },
      'zu': {
        systemPrompt: 'Ungu AI yokuhlaluseka. Hlola okuhlinzekiwe ukuthola ubungozi...',
        userPrefix: 'Sicela uhlaluseke: '
      }
    };

    return prompts[this.currentLanguage] || prompts['en'];
  }

  private async makeApiCall(endpoint: string, messages: any[], temperature?: number): Promise<any> {
    if (!this.apiKey) {
      throw new Error('OpenAI API key not configured');
    }

    // Use the current model's temperature setting or override
    const modelTemperature = temperature !== undefined ? temperature : this.currentModel.defaultTemperature;

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model: this.currentModel.version,
        messages,
        temperature: modelTemperature,
        max_tokens: this.currentModel.maxTokens
      })
    });

    if (!response.ok) {
      throw new Error(`API call failed: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  // Video Analysis - Analyze safety videos for hazards
  async analyzeVideo(videoUri: string): Promise<VideoAnalysisResult> {
    try {
      console.log('Analyzing video for safety hazards:', videoUri);

      const messages = [
        {
          role: 'system',
          content: 'You are a safety analysis AI. Analyze the provided video for safety hazards and return a JSON response with hazards, risk level, recommendations, confidence, and timestamp.'
        },
        {
          role: 'user',
          content: `Analyze this video for safety hazards: ${videoUri}. Return JSON with: hazards (array of strings), riskLevel (low/medium/high/critical), recommendations (array of strings), confidence (0-1), timestamp (ISO string).`
        }
      ];

      const response = await this.makeApiCall('/chat/completions', messages);
      const content = response.choices[0].message.content;
      
      // Parse the JSON response from the AI
      const result = JSON.parse(content);
      return {
        hazards: result.hazards || [],
        riskLevel: result.riskLevel || 'medium',
        recommendations: result.recommendations || [],
        confidence: result.confidence || 0.8,
        timestamp: result.timestamp || new Date().toISOString()
      };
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

  // Document Analysis - Analyze documents for safety content
  async analyzeDocument(content: string, documentType: string): Promise<{
    safetyScore: number;
    hazards: string[];
    recommendations: string[];
    compliance: {
      score: number;
      issues: string[];
    };
  }> {
    try {
      console.log('Analyzing document for safety content...');

      const messages = [
        {
          role: 'system',
          content: 'You are a safety analysis AI. Analyze the provided document content for safety hazards, compliance issues, and provide recommendations. Return a JSON response with safetyScore, hazards, recommendations, and compliance details.'
        },
        {
          role: 'user',
          content: `Analyze this ${documentType} document for safety content: ${content}. Return JSON with: safetyScore (0-100), hazards (array of strings), recommendations (array of strings), compliance (object with score and issues array).`
        }
      ];

      const response = await this.makeApiCall('/chat/completions', messages);
      const aiContent = response.choices[0].message.content;
      
      // Parse the JSON response from the AI
      const result = JSON.parse(aiContent);
      return {
        safetyScore: result.safetyScore || 75,
        hazards: result.hazards || [],
        recommendations: result.recommendations || [],
        compliance: result.compliance || {
          score: 80,
          issues: []
        }
      };
    } catch (error) {
      console.error('Document analysis failed:', error);
      // Return mock data if API fails
      return {
        safetyScore: 75,
        hazards: ['General safety concerns'],
        recommendations: ['Review safety procedures'],
        compliance: {
          score: 80,
          issues: ['Needs safety review']
        }
      };
    }
  }

  // Generate Safety Recommendations - AI-powered safety recommendations
  async generateSafetyRecommendations(context: {
    incidents: SafetyIncident[];
    hazards: SafetyHazard[];
    location?: string;
    equipment?: string[];
  }): Promise<{
    immediate: string[];
    shortTerm: string[];
    longTerm: string[];
    priority: 'low' | 'medium' | 'high' | 'critical';
    estimatedImpact: number;
  }> {
    try {
      console.log('Generating safety recommendations...');

      const messages = [
        {
          role: 'system',
          content: 'You are a safety expert AI. Analyze the provided safety context and generate specific, actionable safety recommendations categorized by urgency and timeline. Return a JSON response with immediate, shortTerm, and longTerm recommendations.'
        },
        {
          role: 'user',
          content: `Generate safety recommendations for context: ${JSON.stringify(context)}. Return JSON with: immediate (array of urgent actions), shortTerm (array of actions for next 30 days), longTerm (array of strategic actions), priority (low/medium/high/critical), estimatedImpact (0-100).`
        }
      ];

      const response = await this.makeApiCall('/chat/completions', messages);
      const aiContent = response.choices[0].message.content;
      
      // Parse the JSON response from the AI
      const result = JSON.parse(aiContent);
      return {
        immediate: result.immediate || ['Conduct immediate safety inspection'],
        shortTerm: result.shortTerm || ['Review safety procedures'],
        longTerm: result.longTerm || ['Implement safety training program'],
        priority: result.priority || 'medium',
        estimatedImpact: result.estimatedImpact || 75
      };
    } catch (error) {
      console.error('Safety recommendations generation failed:', error);
      // Return mock data if API fails
      return {
        immediate: ['Conduct immediate safety inspection'],
        shortTerm: ['Review safety procedures'],
        longTerm: ['Implement safety training program'],
        priority: 'medium',
        estimatedImpact: 75
      };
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

      const violations: Array<{
        regulation: string;
        severity: 'low' | 'medium' | 'high' | 'critical';
        description: string;
        recommendation: string;
      }> = [];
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
