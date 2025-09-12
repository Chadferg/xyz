/**
 * Category Intelligence Panel Component
 * Displays comprehensive information about how category intelligence works
 */

import React, { useEffect, useState } from 'react';
import scopeOfWorkGenerationService from '../../../../services/scopeOfWorkGenerationService.js';

// Tab configuration helper function
const createTabConfiguration = (language) => {
  const isFrench = language === 'fr';

  return [
    { id: 'overview', label: isFrench ? 'Vue d\'ensemble' : 'Overview', icon: '🧠' },
    { id: 'rules', label: isFrench ? 'Règles appliquées' : 'Applied Rules', icon: '📋' },
    { id: 'deliverables', label: isFrench ? 'Livrables' : 'Deliverables', icon: '📦' },
    { id: 'logistics', label: isFrench ? 'Logistique' : 'Logistics', icon: '🚛' },
    { id: 'priorities', label: isFrench ? 'Priorités AI' : 'AI Priorities', icon: '🤖' }
  ];
};

// Helper component for logistics requirements
const LogisticsRequirements = ({ category, subcategory, language }) => {
  const isFrench = language === 'fr';
  let requirements = [];

  if (category === 'C' && subcategory?.startsWith('C06')) {
    requirements = [
      { icon: '🚗', text: isFrench ? 'Transport sécurisé avec véhicules adaptés aux produits chimiques' : 'Secure transport with vehicles adapted for chemical products' },
      { icon: '📦', text: isFrench ? 'Emballage spécifique selon les normes de danger' : 'Hazard-specific packaging according to danger norms' },
      { icon: '📋', text: isFrench ? 'Documentation MSDS complète' : 'Complete MSDS documentation' },
      { icon: '⚠️', text: isFrench ? 'Gestion des quantités par taille de chargement' : 'Quantity management by load size' },
      { icon: '🏭', text: isFrench ? 'Installation temporaire de stockage sur site' : 'Temporary on-site storage installation' }
    ];
  } else if (category === 'B') {
    requirements = [
      { icon: '🚚', text: isFrench ? 'Transporteurs spécialisés en équipements lourds' : 'Specialized heavy equipment carriers' },
      { icon: '🛟', text: isFrench ? 'Équipement de chargement/déchargement spécialisé' : 'Specialized loading/unloading equipment' },
      { icon: '📏', text: isFrench ? 'Considérations de dimensions et poids' : 'Dimensions and weight considerations' },
      { icon: '🔧', text: isFrench ? 'Assemblage/installation sur site' : 'On-site assembly/installation' },
      { icon: '⚡', text: isFrench ? 'Accès électrique temporaire pour les tests' : 'Temporary electrical access for testing' }
    ];
  } else if (category === 'A') {
    requirements = [
      { icon: '⛽', text: isFrench ? 'Transport avec classification ADR pour produits dangereux' : 'Transport with ADR classification for hazardous products' },
      { icon: '🕒', text: isFrench ? 'Planification selon les délais de livraison critiques' : 'Planning according to critical delivery deadlines' },
      { icon: '🌡️', text: isFrench ? 'Contrôle de température pendant le transport' : 'Temperature control during transport' },
      { icon: '🔍', text: isFrench ? 'Inspection avant expédition' : 'Pre-shipment inspection' },
      { icon: '📊', text: isFrench ? 'Suivi et traçabilité en temps réel' : 'Real-time tracking and traceability' }
    ];
  } else if (['J', 'K', 'L', 'M'].includes(category)) {
    requirements = [
      { icon: '👥', text: isFrench ? 'Transport et hébergement du personnel' : 'Personnel transport and accommodation' },
      { icon: '📦', text: isFrench ? 'Livraison d\'équipement et matériaux sur site' : 'Delivery of equipment and materials to site' },
      { icon: '🗂️', text: isFrench ? 'Gestion logistique des documents et permis' : 'Logistics management of documents and permits' },
      { icon: '🌐', text: isFrench ? 'Coordination internationale si applicable' : 'International coordination if applicable' },
      { icon: '📅', text: isFrench ? 'Programme d\'arrivée séquencé' : 'Sequenced arrival program' }
    ];
  } else {
    requirements = [
      { icon: '📍', text: isFrench ? 'Détermination des exigences de livraison' : 'Determination of delivery requirements' },
      { icon: '💰', text: isFrench ? 'Calcul des coûts logistiques' : 'Calculation of logistics costs' },
      { icon: '⏰', text: isFrench ? 'Établissement des délais de livraison' : 'Establishment of delivery deadlines' },
      { icon: '📋', text: isFrench ? 'Documentation de transport requise' : 'Required transport documentation' }
    ];
  }

  return (
    <div className="logistics-requirements">
      <h5>{language === 'fr' ? 'Exigences logistiques' : 'Logistics Requirements'}</h5>
      <div className="requirements-list">
        {requirements.map((req, index) => (
          <div key={index} className="requirement-item">
            <span className="req-icon">{req.icon}</span>
            <span className="req-text">{req.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// Transport Considerations Helper
const getTransportConsiderations = (category, subcategory, language) => {
  const isFrench = language === 'fr';

  if (category === 'C' && subcategory?.startsWith('C06')) {
    return (
      <ul>
        <li>⚠️ {isFrench ? 'Classification dangereuse et marquage ADR' : 'Hazard classification and ADR marking'}</li>
        <li>🚛 {isFrench ? 'Véhicules spécialisés pour matières dangereuses' : 'Specialized vehicles for hazardous materials'}</li>
        <li>📦 {isFrench ? 'Emballage à double paroi selon les normes' : 'Double-wall packaging according to standards'}</li>
        <li>🌡️ {isFrench ? 'Contrôle de température pendant le trajet' : 'Temperature control during journey'}</li>
        <li>🛑 {isFrench ? 'Arrêt et contrôle intermédiaire demandé' : 'Intermediate stop and control required'}</li>
      </ul>
    );
  }

  if (category === 'B') {
    return (
      <ul>
        <li>🏗️ {isFrench ? 'Équipement de levage lourd nécessaire' : 'Heavy lifting equipment required'}</li>
        <li>📏 {isFrench ? 'Largeurs de route et hauteurs de pont' : 'Road widths and bridge heights'}</li>
        <li>🕐 {isFrench ? 'Permis spéciaux pour convoyage exceptionnel' : 'Special permits for exceptional convoy'}</li>
        <li>🔒 {isFrench ? 'Équipement de sécurisation et d\'arrimage' : 'Securing and lashing equipment'}</li>
        <li>👷 {isFrench ? 'Personnels spécialisés pour chargement' : 'Specialized personnel for loading'}</li>
      </ul>
    );
  }

  if (category === 'A') {
    return (
      <ul>
        <li>🔥 {isFrench ? 'Classification et stockage selon le type de fluide' : 'Classification and storage according to fluid type'}</li>
        <li>🚩 {isFrench ? 'Signalisation de sécurité obligatoire' : 'Mandatory safety signage'}</li>
        <li>📞 {isFrench ? 'Contacts d\'urgence 24/7 pendant transport' : '24/7 emergency contacts during transport'}</li>
        <li>🛣️ {isFrench ? 'Routes spéciales pour éviter les zones sensibles' : 'Special routes to avoid sensitive areas'}</li>
        <li>📊 {isFrench ? 'Surveillance continue des conditions' : 'Continuous monitoring of conditions'}</li>
      </ul>
    );
  }

  return (
    <ul>
      <li>📍 {isFrench ? 'Détermination du mode de transport optimal' : 'Determination of optimal transport method'}</li>
      <li>💰 {isFrench ? 'Évaluation des coûts selon la distance et urgence' : 'Cost evaluation based on distance and urgency'}</li>
      <li>🕒 {isFrench ? 'Calcul des délais selon le mode choisi' : 'Calculation of deadlines according to chosen method'}</li>
      <li>📝 {isFrench ? 'Documentation appropriée selon le type de marchandise' : 'Appropriate documentation according to merchandise type'}</li>
    </ul>
  );
};

// Logistics Risks & Compliance Helper
const getLogisticsRisks = (category, subcategory, language) => {
  const isFrench = language === 'fr';

  if (category === 'C' && subcategory?.startsWith('C06')) {
    return (
      <ul>
        <li>🚨 {isFrench ? 'Risque de contamination ou déversement' : 'Risk of contamination or spillage'}</li>
        <li>📋 {isFrench ? 'Conformité aux réglementations environnementales' : 'Compliance with environmental regulations'}</li>
        <li>🏥 {isFrench ? 'Plan d\'urgence en cas d\'accident' : 'Emergency plan in case of accident'}</li>
        <li>💰 {isFrench ? 'Réassurance transport obligatoire' : 'Mandatory transport reinsurance'}</li>
        <li>👥 {isFrench ? 'Formation du personnel aux matières dangereuses' : 'Personnel training on hazardous materials'}</li>
      </ul>
    );
  }

  if (category === 'B') {
    return (
      <ul>
        <li>💥 {isFrench ? 'Risques lors du chargement/déchargement' : 'Risks during loading/unloading'}</li>
        <li>🏗️ {isFrench ? 'Assurance dommages aux infrastructures' : 'Damage insurance to infrastructure'}</li>
        <li>📅 {isFrench ? 'Retards causés par facteurs météorologiques' : 'Delays caused by weather factors'}</li>
        <li>🔧 {isFrench ? 'Dommages pendant le transport' : 'Damage during transport'}</li>
        <li>➕ {isFrench ? 'Assurance supplémentaire contre vol spécialisé' : 'Additional insurance against specialized theft'}</li>
      </ul>
    );
  }

  if (category === 'A') {
    return (
      <ul>
        <li>☢️ {isFrench ? 'Manipulation de produits dangereux hautement réglementée' : 'Highly regulated handling of dangerous products'}</li>
        <li>🌡️ {isFrench ? 'Risques liés aux variations de température' : 'Risks related to temperature variations'}</li>
        <li>💥 {isFrench ? 'Réglementation explosion et feu' : 'Explosion and fire regulation'}</li>
        <li>🚨 {isFrench ? 'Protocoles d\'urgence spécialisés' : 'Specialized emergency protocols'}</li>
        <li>💼 {isFrench ? 'Assurance spéciale produits dangereux' : 'Special insurance for hazardous products'}</li>
      </ul>
    );
  }

  return (
    <ul>
      <li>📦 {isFrench ? 'Risque de dommages/pertes pendant transport' : 'Risk of damage/loss during transport'}</li>
      <li>⏰ {isFrench ? 'Retards de livraison et pénalités associées' : 'Delivery delays and associated penalties'}</li>
      <li>📋 {isFrench ? 'Conformité aux normes de transport international' : 'Compliance with international transport standards'}</li>
      <li>🔒 {isFrench ? 'Sécurité et prévention du vol' : 'Security and theft prevention'}</li>
      <li>💼 {isFrench ? 'Couverture d\'assurance appropriée' : 'Appropriate insurance coverage'}</li>
    </ul>
  );
};

const CategoryIntelligencePanel = ({
  category,
  subcategory,
  language = 'en',
  isVisible = true,
  onClose
}) => {
  const [intelligence, setIntelligence] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (category && isVisible) {
      loadCategoryIntelligence();
    }
  }, [category, subcategory, language, isVisible]);

  const loadCategoryIntelligence = async () => {
    setIsLoading(true);
    try {
      const intelligenceData = await scopeOfWorkGenerationService.getCategoryIntelligence(
        category,
        subcategory,
        language
      );
      setIntelligence(intelligenceData);
    } catch (error) {
      console.error('Failed to load category intelligence:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isVisible) return null;

  const tabs = createTabConfiguration(language);

  return (
    <>
      <style jsx>{`
        .category-intelligence-panel {
          background: #f8f9fa;
          border: 1px solid #e9ecef;
          border-radius: 8px;
          padding: 20px;
          max-width: 800px;
          margin: 20px auto;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }

        .panel-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          border-bottom: 1px solid #dee2e6;
          padding-bottom: 15px;
        }

        .panel-title {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .brain-icon {
          font-size: 24px;
        }

        .panel-title h3 {
          margin: 0;
          color: #495057;
          font-size: 18px;
          font-weight: 600;
        }

        .rule-count {
          background: #007bff;
          color: white;
          padding: 4px 8px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 600;
        }

        .close-button {
          background: none;
          border: none;
          font-size: 18px;
          cursor: pointer;
          color: #6c757d;
          padding: 4px 8px;
          border-radius: 4px;
          transition: background-color 0.2s;
        }

        .close-button:hover {
          background: #e9ecef;
        }

        .intelligence-banner {
          background: linear-gradient(135deg, #007bff, #0056b3);
          color: white;
          padding: 15px;
          border-radius: 6px;
          margin-bottom: 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .category-info {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .category-label, .subcategory-label {
          font-size: 14px;
        }

        .category-label strong, .subcategory-label strong {
          font-size: 16px;
          margin-right: 8px;
        }

        .category-code, .subcategory-code {
          opacity: 0.8;
          font-size: 12px;
        }

        .complexity-badge {
          background: rgba(255,255,255,0.2);
          padding: 6px 12px;
          border-radius: 4px;
        }

        .complexity-level {
          font-weight: 600;
          text-transform: uppercase;
          font-size: 12px;
        }

        .intelligence-tabs {
          display: flex;
          border-bottom: 1px solid #dee2e6;
          margin-bottom: 20px;
        }

        .tab-button {
          background: none;
          border: none;
          border-bottom: 3px solid transparent;
          padding: 12px 16px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
          color: #495057;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s ease;
        }

        .tab-button:hover {
          background: #e9ecef;
          color: #007bff;
        }

        .tab-button.active {
          border-bottom-color: #007bff;
          color: #007bff;
          font-weight: 600;
        }

        .tab-content {
          min-height: 300px;
        }

        .explanation-section p {
          color: #495057;
          line-height: 1.6;
          margin-bottom: 15px;
        }

        .key-features h5, .intelligence-stats h5 {
          color: #495057;
          margin-bottom: 10px;
        }

        .key-features ul {
          padding-left: 20px;
        }

        .key-features li {
          color: #495057;
          margin-bottom: 5px;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
        }

        .stat-item {
          text-align: center;
          padding: 10px;
          background: white;
          border-radius: 6px;
          border: 1px solid #dee2e6;
        }

        .stat-number {
          display: block;
          font-size: 24px;
          font-weight: 700;
          color: #007bff;
        }

        .stat-label {
          display: block;
          font-size: 12px;
          color: #6c757d;
          text-transform: uppercase;
          font-weight: 600;
          letter-spacing: 0.5px;
        }

        .rule-group, .technical-requirements {
          background: white;
          border: 1px solid #dee2e6;
          border-radius: 6px;
          padding: 15px;
          margin-bottom: 10px;
        }

        .rule-group h5, .technical-requirements h5 {
          color: #495057;
          margin: 0 0 10px 0;
          font-size: 16px;
        }

        .rule-group ul {
          padding-left: 20px;
        }

        .rule-group li {
          color: #495057;
          margin-bottom: 8px;
          display: flex;
          align-items: flex-start;
          gap: 10px;
        }

        .rule-checkmark {
          color: #28a745;
          font-weight: bold;
          flex-shrink: 0;
        }

        .deliverables-list, .considerations-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .deliverable-item, .consideration-item {
          display: flex;
          align-items: center;
          gap: 12px;
          background: white;
          padding: 10px 15px;
          border-radius: 6px;
          border: 1px solid #dee2e6;
        }

        .deliverable-checkmark, .contract-icon {
          font-size: 18px;
          flex-shrink: 0;
        }

        .priority-item {
          display: flex;
          align-items: flex-start;
          gap: 15px;
          margin-bottom: 15px;
        }

        .priority-number {
          background: #007bff;
          color: white;
          width: 30px;
          height: 30px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          flex-shrink: 0;
        }

        .regulatory-item, .practice-item {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 8px;
          background: white;
          padding: 8px 12px;
          border-radius: 4px;
          border: 1px solid #dee2e6;
        }

        .technical-icon {
          color: #17a2b8;
        }

        .deliverable-checkmark {
          color: #28a745;
        }

        .contract-icon {
          color: #dc3545;
        }

        .regulatory-icon, .practice-icon {
          color: #ffc107;
        }

        .no-intelligence {
          text-align: center;
          color: #6c757d;
          font-style: italic;
        }

        .no-data-icon {
          display: block;
          font-size: 48px;
          margin: 20px auto;
          opacity: 0.5;
        }

        .loading-spinner {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          padding: 40px;
          color: #6c757d;
        }

        .spinner {
          width: 32px;
          height: 32px;
          border: 4px solid #f3f3f3;
          border-top: 4px solid #007bff;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .mt-4 {
          margin-top: 1.5rem !important;
        }

        .logistics-requirements h5 {
          color: #495057;
          margin-bottom: 12px;
          font-size: 16px;
        }

        .requirements-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .requirement-item {
          display: flex;
          align-items: center;
          gap: 12px;
          background: white;
          padding: 8px 12px;
          border-radius: 4px;
          border: 1px solid #dee2e6;
          font-size: 14px;
        }

        .req-icon {
          font-size: 18px;
          flex-shrink: 0;
        }

        .req-text {
          color: #495057;
        }

        .transport-considerations h5,
        .logistics-risks h5 {
          color: #495057;
          margin-bottom: 10px;
          font-size: 16px;
        }

        .transport-considerations ul,
        .logistics-risks ul {
          padding-left: 20px;
        }

        .transport-considerations li,
        .logistics-risks li {
          color: #495057;
          margin-bottom: 6px;
          display: flex;
          align-items: flex-start;
          gap: 8px;
        }

        @media (max-width: 768px) {
          .intelligence-tabs {
            flex-wrap: wrap;
          }

          .tab-button {
            padding: 8px 12px;
            font-size: 12px;
          }

          .tab-label {
            display: none;
          }

          .intelligence-banner {
            flex-direction: column;
            gap: 15px;
            align-items: flex-start;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .category-intelligence-panel {
            padding: 15px;
            margin: 10px;
          }
        }
      `}</style>

      <div className="category-intelligence-panel">
        <div className="panel-header">
          <div className="panel-title">
            <span className="brain-icon">🧠</span>
            <h3>
              {language === 'fr'
                ? 'Intelligence Catégorielle Active'
                : 'Category Intelligence Active'
              }
            </h3>
            <span className="rule-count">
              {intelligence?.ruleCount || 0} {language === 'fr' ? 'règles' : 'rules'}
            </span>
          </div>
          <button
            className="close-button"
            onClick={onClose}
            title={language === 'fr' ? 'Fermer' : 'Close'}
          >
            ✕
          </button>
        </div>

        {isLoading ? (
          <div className="loading-spinner">
            <div className="spinner"></div>
            <span>{language === 'fr' ? 'Analyse...' : 'Analyzing...'}</span>
          </div>
        ) : intelligence ? (
          <>
            {/* Category Summary Banner */}
            <div className="intelligence-banner">
              <div className="category-info">
                <div className="category-label">
                  {language === 'fr' ? 'Catégorie' : 'Category'}: <strong>{intelligence.categoryName}</strong>
                  {intelligence.categoryCode && (
                    <span className="category-code">({intelligence.categoryCode})</span>
                  )}
                </div>
                {intelligence.subcategoryName && (
                  <div className="subcategory-label">
                    {language === 'fr' ? 'Sous-catégorie' : 'Subcategory'}: <strong>{intelligence.subcategoryName}</strong>
                    {intelligence.subcategoryCode && (
                      <span className="subcategory-code">({intelligence.subcategoryCode})</span>
                    )}
                  </div>
                )}
              </div>
              <div className="complexity-badge">
                <span className={`complexity-level ${intelligence.complexity?.toLowerCase()}`}>
                  {intelligence.complexity} {language === 'fr' ? 'Complexité' : 'Complexity'}
                </span>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="intelligence-tabs">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <span className="tab-icon">{tab.icon}</span>
                  <span className="tab-label">{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="tab-content">
              {/* Overview Tab */}
              {activeTab === 'overview' && (
                <div className="overview-tab">
                  <h4>{language === 'fr' ? 'Comment ça marche' : 'How It Works'}</h4>
                  <div className="explanation-section">
                    <p>
                      {language === 'fr'
                        ? 'Cette catégorie déclenche automatiquement des règles spécialisées qui s\'adaptent aux spécificités de votre domaine. L\'IA applique des directives précises sur les standards de l\'industrie.'
                        : 'This category automatically triggers specialized rules that adapt to your domain specifics. The AI applies precise guidelines on industry standards.'
                      }
                    </p>
                  </div>

                  <div className="key-features">
                    <h5>{language === 'fr' ? 'Fonctionnalités clés' : 'Key Features'}</h5>
                    <ul>
                      <li>✅ {language === 'fr' ? 'Directives spécialisées par secteur' : 'Industry-specific guidelines'}</li>
                      <li>✅ {language === 'fr' ? 'Standards de conformité adaptés' : 'Adapted compliance standards'}</li>
                      <li>✅ {language === 'fr' ? 'Exigences contractuelles optimisées' : 'Optimized contractual requirements'}</li>
                    </ul>
                  </div>

                  <div className="intelligence-stats">
                    <h5>{language === 'fr' ? 'Statistiques d\'intelligence' : 'Intelligence Stats'}</h5>
                    <div className="stats-grid">
                      <div className="stat-item">
                        <span className="stat-number">{intelligence.ruleCount || 0}</span>
                        <span className="stat-label">
                          {language === 'fr' ? 'Règles activées' : 'Rules activated'}
                        </span>
                      </div>
                      <div className="stat-item">
                        <span className="stat-number">{intelligence.complexity || 'Standard'}</span>
                        <span className="stat-label">
                          {language === 'fr' ? 'Niveau de complexité' : 'Complexity level'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Applied Rules Tab */}
              {activeTab === 'rules' && (
                <div className="rules-tab">
                  <h4>{language === 'fr' ? 'Règles appliquées à votre SOW' : 'Rules Applied To Your SOW'}</h4>

                  {intelligence.appliedRules && intelligence.appliedRules.map((ruleGroup, groupIndex) => (
                    <div key={groupIndex} className="rule-group">
                      <h5>{ruleGroup.title}</h5>
                      <ul>
                        {ruleGroup.items && ruleGroup.items.map((item, itemIndex) => (
                          <li key={itemIndex}>
                            <span className="rule-checkmark">✓</span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}

                  {intelligence.technicalRequirements && intelligence.technicalRequirements.length > 0 && (
                    <div className="technical-requirements">
                      <h5>{language === 'fr' ? 'Exigences techniques' : 'Technical Requirements'}</h5>
                      <ul>
                        {intelligence.technicalRequirements.map((req, index) => (
                          <li key={index}>
                            <span className="technical-icon">⚙️</span>
                            {req}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Deliverables Tab */}
              {activeTab === 'deliverables' && (
                <div className="deliverables-tab">
                  <h4>{language === 'fr' ? 'Livrables attendus pour cette catégorie' : 'Expected Deliverables For This Category'}</h4>

                  {intelligence.expectedDeliverables && intelligence.expectedDeliverables.length > 0 ? (
                    <div className="deliverables-list">
                      {intelligence.expectedDeliverables.map((deliverable, index) => (
                        <div key={index} className="deliverable-item">
                          <span className="deliverable-checkmark">📦</span>
                          <span className="deliverable-text">{deliverable}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="no-deliverables">
                      {language === 'fr'
                        ? 'Information sur les livrables pas encore disponible'
                        : 'Deliverables information not yet available'
                      }
                    </p>
                  )}

                  {intelligence.contractualConsiderations && intelligence.contractualConsiderations.length > 0 && (
                    <div className="contractual-considerations">
                      <h5>{language === 'fr' ? 'Considérations contractuelles' : 'Contractual Considerations'}</h5>
                      <div className="considerations-list">
                        {intelligence.contractualConsiderations.map((consideration, index) => (
                          <div key={index} className="consideration-item">
                            <span className="contract-icon">📋</span>
                            <span className="consideration-text">{consideration}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Logistics Tab */}
              {activeTab === 'logistics' && (
                <div className="logistics-tab">
                  <h4>{language === 'fr' ? 'Intégration logistique' : 'Logistics Integration'}</h4>

                  <div className="logistics-explanation">
                    <p>
                      {language === 'fr'
                        ? 'Les exigences logistiques doivent être intégrées dans vos contrats pour garantir la livraison efficace et sécurisée.'
                        : 'Logistics requirements must be integrated into your contracts to ensure efficient and safe delivery.'
                      }
                    </p>
                  </div>

                  {/* Logistics Requirements Based on Category */}
                  <LogisticsRequirements category={category} subcategory={subcategory} language={language} />

                  {/* Transport Considerations */}
                  <div className="transport-considerations mt-4">
                    <h5>{language === 'fr' ? 'Considérations de transport' : 'Transport Considerations'}</h5>
                    {getTransportConsiderations(category, subcategory, language)}
                  </div>

                  {/* Risk and Compliance */}
                  <div className="logistics-risks mt-4">
                    <h5>{language === 'fr' ? 'Risques logistiques & conformité' : 'Logistics Risks & Compliance'}</h5>
                    {getLogisticsRisks(category, subcategory, language)}
                  </div>
                </div>
              )}

              {/* AI Priorities Tab */}
              {activeTab === 'priorities' && (
                <div className="priorities-tab">
                  <h4>{language === 'fr' ? 'Priorités de génération IA' : 'AI Generation Priorities'}</h4>

                  <div className="priorities-explanation">
                    <p>
                      {language === 'fr'
                        ? 'Basé sur votre catégorie, l\'IA se concentre sur ces aspects clés lors de la génération du SOW:'
                        : 'Based on your category, the AI focuses on these key aspects when generating the SOW:'
                      }
                    </p>
                  </div>

                  {intelligence.aiPriorities && intelligence.aiPriorities.map((priority, index) => (
                    <div key={index} className="priority-item">
                      <div className="priority-number">{index + 1}</div>
                      <div className="priority-content">
                        <span className="priority-text">{priority}</span>
                      </div>
                    </div>
                  ))}

                  {intelligence.regulatoryFocus && intelligence.regulatoryFocus.length > 0 && (
                    <div className="regulatory-focus">
                      <h5>{language === 'fr' ? 'Focus réglementaire' : 'Regulatory Focus'}</h5>
                      {intelligence.regulatoryFocus.map((focus, index) => (
                        <div key={index} className="regulatory-item">
                          <span className="regulatory-icon">⚖️</span>
                          <span className="regulatory-text">{focus}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {intelligence.industryBestPractices && intelligence.industryBestPractices.length > 0 && (
                    <div className="best-practices">
                      <h5>{language === 'fr' ? 'Meilleures pratiques de l\'industrie' : 'Industry Best Practices'}</h5>
                      {intelligence.industryBestPractices.map((practice, index) => (
                        <div key={index} className="practice-item">
                          <span className="practice-icon">⭐</span>
                          <span className="practice-text">{practice}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="no-intelligence">
            <span className="no-data-icon">📊</span>
            <p>
              {language === 'fr'
                ? 'Sélectionnez une catégorie pour voir l\'intelligence appliquée'
                : 'Select a category to see applied intelligence'
              }
            </p>
          </div>
        )}
      </div>
    </>
  );
};

export default CategoryIntelligencePanel;
