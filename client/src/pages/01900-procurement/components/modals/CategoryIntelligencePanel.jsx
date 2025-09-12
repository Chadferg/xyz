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

  const styles = {
    panel: {
      background: '#f8f9fa',
      border: '1px solid #e9ecef',
      borderRadius: '8px',
      padding: '20px',
      maxWidth: '800px',
      margin: '20px auto',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '20px',
      borderBottom: '1px solid #dee2e6',
      paddingBottom: '15px'
    },
    title: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    },
    brainIcon: {
      fontSize: '24px'
    },
    panelTitle: {
      margin: 0,
      color: '#495057',
      fontSize: '18px',
      fontWeight: 600
    },
    ruleCount: {
      background: '#007bff',
      color: 'white',
      padding: '4px 8px',
      borderRadius: '12px',
      fontSize: '12px',
      fontWeight: 600
    },
    closeButton: {
      background: 'none',
      border: 'none',
      fontSize: '18px',
      cursor: 'pointer',
      color: '#6c757d',
      padding: '4px 8px',
      borderRadius: '4px',
      transition: 'background-color 0.2s'
    },
    banner: {
      background: 'linear-gradient(135deg, #007bff, #0056b3)',
      color: 'white',
      padding: '15px',
      borderRadius: '6px',
      marginBottom: '20px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    tabContent: {
      minHeight: '300px'
    }
  };

  return (
    <div style={styles.panel}>
      <div style={styles.header}>
        <div style={styles.title}>
          <span style={styles.brainIcon}>🧠</span>
          <h3 style={styles.panelTitle}>
            {language === 'fr'
              ? 'Intelligence Catégorielle Active'
              : 'Category Intelligence Active'
            }
          </h3>
          <span style={styles.ruleCount}>
            {intelligence?.ruleCount || 0} {language === 'fr' ? 'règles' : 'rules'}
          </span>
        </div>
        <button
          style={styles.closeButton}
          onClick={onClose}
          title={language === 'fr' ? 'Fermer' : 'Close'}
          onMouseOver={(e) => e.target.style.background = '#e9ecef'}
          onMouseOut={(e) => e.target.style.background = 'none'}
        >
          ✕
        </button>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#6c757d' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              border: '4px solid #f3f3f3',
              borderTop: '4px solid #007bff',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }}
          >
          </div>
          <span>{language === 'fr' ? 'Analyse...' : 'Analyzing...'}</span>
          <style dangerouslySetInnerHTML={{
            __html: `
              @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
            `
          }} />
        </div>
      ) : intelligence ? (
        <>
          {/* Category Summary Banner */}
          <div style={styles.banner}>
            <div>
              <div style={{ fontSize: '14px', marginBottom: '5px' }}>
                {language === 'fr' ? 'Catégorie' : 'Category'}: <strong>{intelligence.categoryName}</strong>
                {intelligence.categoryCode && (
                  <span style={{ opacity: 0.8, fontSize: '12px' }}>
                    ({intelligence.categoryCode})
                  </span>
                )}
              </div>
              {intelligence.subcategoryName && (
                <div style={{ fontSize: '14px' }}>
                  {language === 'fr' ? 'Sous-catégorie' : 'Subcategory'}: <strong>{intelligence.subcategoryName}</strong>
                  {intelligence.subcategoryCode && (
                    <span style={{ opacity: 0.8, fontSize: '12px' }}>
                      ({intelligence.subcategoryCode})
                    </span>
                  )}
                </div>
              )}
            </div>
            <div style={{
              background: 'rgba(255,255,255,0.2)',
              padding: '6px 12px',
              borderRadius: '4px'
            }}>
              <span style={{ fontWeight: 600, textTransform: 'uppercase', fontSize: '12px' }}>
                {intelligence.complexity} {language === 'fr' ? 'Complexité' : 'Complexity'}
              </span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div style={{
            display: 'flex',
            borderBottom: '1px solid #dee2e6',
            marginBottom: '20px'
          }}>
            {tabs.map(tab => (
              <button
                key={tab.id}
                style={{
                  background: 'none',
                  border: 'none',
                  borderBottom: activeTab === tab.id ? '3px solid #007bff' : '3px solid transparent',
                  padding: '12px 16px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: activeTab === tab.id ? 600 : 500,
                  color: activeTab === tab.id ? '#007bff' : '#495057',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'all 0.2s ease'
                }}
                onClick={() => setActiveTab(tab.id)}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div style={styles.tabContent}>
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div>
                <h4>{language === 'fr' ? 'Comment ça marche' : 'How It Works'}</h4>
                <p style={{ color: '#495057', lineHeight: 1.6, marginBottom: '15px' }}>
                  {language === 'fr'
                    ? 'Cette catégorie déclenche automatiquement des règles spécialisées qui s\'adaptent aux spécificités de votre domaine. L\'IA applique des directives précises sur les standards de l\'industrie.'
                    : 'This category automatically triggers specialized rules that adapt to your domain specifics. The AI applies precise guidelines on industry standards.'
                  }
                </p>

                <h5 style={{ color: '#495057', marginBottom: '10px' }}>
                  {language === 'fr' ? 'Fonctionnalités clés' : 'Key Features'}
                </h5>
                <ul style={{ paddingLeft: '20px' }}>
                  <li style={{ color: '#495057', marginBottom: '5px' }}>
                    ✅ {language === 'fr' ? 'Directives spécialisées par secteur' : 'Industry-specific guidelines'}
                  </li>
                  <li style={{ color: '#495057', marginBottom: '5px' }}>
                    ✅ {language === 'fr' ? 'Standards de conformité adaptés' : 'Adapted compliance standards'}
                  </li>
                  <li style={{ color: '#495057', marginBottom: '5px' }}>
                    ✅ {language === 'fr' ? 'Exigences contractuelles optimisées' : 'Optimized contractual requirements'}
                  </li>
                </ul>

                <h5 style={{ color: '#495057', marginBottom: '10px' }}>
                  {language === 'fr' ? 'Statistiques d\'intelligence' : 'Intelligence Stats'}
                </h5>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '15px'
                }}>
                  <div style={{
                    textAlign: 'center',
                    padding: '10px',
                    background: 'white',
                    borderRadius: '6px',
                    border: '1px solid #dee2e6'
                  }}>
                    <span style={{
                      display: 'block',
                      fontSize: '24px',
                      fontWeight: 700,
                      color: '#007bff'
                    }}>
                      {intelligence.ruleCount || 0}
                    </span>
                    <span style={{
                      display: 'block',
                      fontSize: '12px',
                      color: '#6c757d',
                      textTransform: 'uppercase',
                      fontWeight: 600,
                      letterSpacing: '0.5px'
                    }}>
                      {language === 'fr' ? 'Règles activées' : 'Rules activated'}
                    </span>
                  </div>
                  <div style={{
                    textAlign: 'center',
                    padding: '10px',
                    background: 'white',
                    borderRadius: '6px',
                    border: '1px solid #dee2e6'
                  }}>
                    <span style={{
                      display: 'block',
                      fontSize: '24px',
                      fontWeight: 700,
                      color: '#007bff'
                    }}>
                      {intelligence.complexity || 'Standard'}
                    </span>
                    <span style={{
                      display: 'block',
                      fontSize: '12px',
                      color: '#6c757d',
                      textTransform: 'uppercase',
                      fontWeight: 600,
                      letterSpacing: '0.5px'
                    }}>
                      {language === 'fr' ? 'Niveau de complexité' : 'Complexity level'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Applied Rules Tab */}
            {activeTab === 'rules' && (
              <div>
                <h4>{language === 'fr' ? 'Règles appliquées à votre SOW' : 'Rules Applied To Your SOW'}</h4>
                {intelligence.appliedRules && intelligence.appliedRules.length > 0 ? (
                  intelligence.appliedRules.map((ruleGroup, groupIndex) => (
                    <div key={groupIndex} style={{
                      background: 'white',
                      border: '1px solid #dee2e6',
                      borderRadius: '6px',
                      padding: '15px',
                      marginBottom: '10px'
                    }}>
                      <h5 style={{
                        color: '#495057',
                        margin: '0 0 10px 0',
                        fontSize: '16px'
                      }}>
                        {ruleGroup.title}
                      </h5>
                      <ul style={{ paddingLeft: '20px' }}>
                        {ruleGroup.items && ruleGroup.items.map((item, itemIndex) => (
                          <li key={itemIndex} style={{
                            color: '#495057',
                            marginBottom: '8px',
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '10px'
                          }}>
                            <span style={{
                              color: '#28a745',
                              fontWeight: 'bold',
                              flexShrink: 0
                            }}>
                              ✓
                            </span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))
                ) : (
                  <p style={{ color: '#6c757d', textAlign: 'center', padding: '40px' }}>
                    {language === 'fr'
                      ? 'Aucune règle spécialisée disponible pour cette catégorie'
                      : 'No specialized rules available for this category'
                    }
                  </p>
                )}
              </div>
            )}

            {/* Deliverables Tab */}
            {activeTab === 'deliverables' && (
              <div>
                <h4>{language === 'fr' ? 'Livrables attendus' : 'Expected Deliverables'}</h4>
                {intelligence.expectedDeliverables && intelligence.expectedDeliverables.length > 0 ? (
                  intelligence.expectedDeliverables.map((deliverable, index) => (
                    <div key={index} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      background: 'white',
                      padding: '10px 15px',
                      borderRadius: '6px',
                      border: '1px solid #dee2e6',
                      marginBottom: '10px'
                    }}>
                      <span style={{ fontSize: '18px', flexShrink: 0 }}>📦</span>
                      <span>{deliverable}</span>
                    </div>
                  ))
                ) : (
                  <p style={{ color: '#6c757d', textAlign: 'center', padding: '40px' }}>
                    {language === 'fr'
                      ? 'Information sur les livrables pas encore disponible'
                      : 'Deliverables information not yet available'
                    }
                  </p>
                )}
              </div>
            )}

            {/* Logistics Tab */}
            {activeTab === 'logistics' && (
              <div>
                <h4>{language === 'fr' ? 'Intégration logistique' : 'Logistics Integration'}</h4>
                <p style={{
                  color: '#495057',
                  lineHeight: 1.6,
                  marginBottom: '20px'
                }}>
                  {language === 'fr'
                    ? 'Les exigences logistiques doivent être intégrées dans vos contrats pour garantir la livraison efficace et sécurisée.'
                    : 'Logistics requirements must be integrated into your contracts to ensure efficient and safe delivery.'
                  }
                </p>

                {/* Basic logistics requirements */}
                <div style={{
                  background: 'white',
                  border: '1px solid #dee2e6',
                  borderRadius: '6px',
                  padding: '15px',
                  marginBottom: '15px'
                }}>
                  <h5 style={{ color: '#495057', marginBottom: '12px', fontSize: '16px' }}>
                    {language === 'fr' ? 'Exigences logistiques' : 'Logistics Requirements'}
                  </h5>
                  <ul style={{ paddingLeft: '20px' }}>
                    <li style={{ color: '#495057', marginBottom: '8px' }}>
                      ⚠️ {language === 'fr' ? 'Évaluation des risques et conformité' : 'Risk assessment and compliance'}
                    </li>
                    <li style={{ color: '#495057', marginBottom: '8px' }}>
                      🚛 {language === 'fr' ? 'Transporteurs qualifiés' : 'Qualified carriers'}
                    </li>
                    <li style={{ color: '#495057', marginBottom: '8px' }}>
                      📋 {language === 'fr' ? 'Documentation complète' : 'Complete documentation'}
                    </li>
                  </ul>
                </div>
              </div>
            )}

            {/* AI Priorities Tab */}
            {activeTab === 'priorities' && (
              <div>
                <h4>{language === 'fr' ? 'Priorités de génération IA' : 'AI Generation Priorities'}</h4>
                <p style={{
                  color: '#495057',
                  lineHeight: 1.6,
                  marginBottom: '15px'
                }}>
                  {language === 'fr'
                    ? 'Basé sur votre catégorie, l\'IA se concentre sur ces aspects clés:'
                    : 'Based on your category, the AI focuses on these key aspects:'
                  }
                </p>

                {intelligence.aiPriorities && intelligence.aiPriorities.length > 0 ? (
                  intelligence.aiPriorities.map((priority, index) => (
                    <div key={index} style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '15px',
                      marginBottom: '15px'
                    }}>
                      <div style={{
                        background: '#007bff',
                        color: 'white',
                        width: '30px',
                        height: '30px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 'bold',
                        flexShrink: 0
                      }}>
                        {index + 1}
                      </div>
                      <div style={{ flex: 1 }}>
                        <span>{priority}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={{ textAlign: 'center', color: '#6c757d', padding: '40px' }}>
                    {language === 'fr'
                      ? 'Informations sur les priorités IA bientôt disponibles'
                      : 'AI priorities information coming soon'
                    }
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      ) : (
        <div style={{
          textAlign: 'center',
          color: '#6c757d',
          fontStyle: 'italic',
          padding: '40px'
        }}>
          <span style={{
            display: 'block',
            fontSize: '48px',
            margin: '20px auto',
            opacity: 0.5
          }}>
            📊
          </span>
          <p style={{ margin: 0 }}>
            {language === 'fr'
              ? 'Sélectionnez une catégorie pour voir l\'intelligence appliquée'
              : 'Select a category to see applied intelligence'
            }
          </p>
        </div>
      )}
    </div>
  );
};

export default CategoryIntelligencePanel;
