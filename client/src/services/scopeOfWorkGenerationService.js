/**
 * AI Scope of Work Generation Service
 * Uses OpenAI/Anthropic to generate comprehensive Scope of Work documents
 * Integrates with procurement categories and user templates
 */

// Use shared Supabase client instance
import supabase from '../lib/supabaseClient.js';

class ScopeOfWorkGenerationService {
  constructor() {
    this.maxRetries = 2;
    this.generationTimeout = 30000; // 30 seconds
  }

  /**
   * Generate comprehensive Scope of Work using AI
   * @param {Object} params - Generation parameters
   * @param {string} params.title - SOW title
   * @param {string} params.description - User requirements/descriptions
   * @param {string} params.category - Selected procurement category code
   * @param {string} params.categoryName - Category display name
   * @param {string} params.subcategory - Selected subcategory code
   * @param {string} params.subcategoryName - Subcategory display name
   * @param {string} params.scopeType - Type of SOW (purchase_order, work_order, service_order)
   * @param {string} params.targetCompletionDate - Target completion date
   * @param {string} params.template - Selected template name
   * @param {string} params.language - Generation language ('en' or 'fr')
   * @param {Array} params.referenceUrls - Reference URLs for additional context
   * @param {string} params.projectSpecifications - Technical specifications and requirements
   * @param {string} params.complianceRequirements - Regulatory and compliance requirements
   * @param {string} params.additionalContext - Additional context and background information
   * @returns {Promise<Object>} Generated SOW with sections and metadata
   */
  async generateScopeOfWork(params) {
    console.log('🚀 [AI GENERATION] Starting SOW generation - checking API configuration...');
    const startTime = Date.now();
    console.log('🎯 Starting SOW generation with params:', {
      title: params.title,
      description: params.description?.substring(0, 100) + '...',
      category: params.category,
      categoryName: params.categoryName,
      subcategory: params.subcategory,
      scopeType: params.scopeType,
      language: params.language,
      hasReferenceUrls: params.referenceUrls?.length > 0,
      hasProjectSpecs: !!params.projectSpecifications,
      hasComplianceReqs: !!params.complianceRequirements,
      hasAdditionalContext: !!params.additionalContext
    });

    // Validate required parameters
    console.log('🔍 Step 1: Validating input parameters');
    if (!params.title || !params.description) {
      console.error('❌ Validation failed: Missing required parameters', {
        hasTitle: !!params.title,
        hasDescription: !!params.description,
        errorTimestamp: new Date().toISOString()
      });
      throw new Error('Title and description are required for SOW generation');
    }
    console.log('✅ Validation passed: All required parameters present');

    const {
      title,
      description,
      category,
      categoryName,
      subcategory,
      subcategoryName,
      scopeType,
      targetCompletionDate,
      template,
      language = 'en',
      referenceUrls = [],
      projectSpecifications = '',
      complianceRequirements = '',
      additionalContext = ''
    } = params;

    // 1. Load category-specific context
    console.log('🔍 Step 2: Loading category-specific context');
    const categoryContextStart = Date.now();
    const categoryContext = await this._loadCategoryContext(category, subcategory, language);
    const categoryContextTime = Date.now() - categoryContextStart;
    console.log('📋 Category context loaded in', categoryContextTime, 'ms:', {
      hasDetails: !!categoryContext.details,
      hasRequirements: !!categoryContext.requirements,
      hasBestPractices: !!categoryContext.bestPractices,
      keywordsCount: categoryContext.keywords?.length || 0
    });

    // 2. Get AI configuration
    console.log('🔍 Step 3: Loading AI configuration');
    const aiConfigStart = Date.now();
    const aiConfig = await this._loadAIConfiguration();
    const aiConfigTime = Date.now() - aiConfigStart;
    console.log('🤖 AI configuration loaded in', aiConfigTime, 'ms:', {
      provider: aiConfig.provider,
      model: aiConfig.model,
      hasApiKey: !!aiConfig.apiKey,
      temperature: aiConfig.temperature
    });

    // 3. Generate the comprehensive prompt
    console.log('🔍 Step 4: Building comprehensive AI prompt');
    const promptStart = Date.now();
    const prompt = this._buildGenerationPrompt({
      ...params,
      categoryContext
    });
    const promptTime = Date.now() - promptStart;
    console.log('📝 Generated comprehensive prompt in', promptTime, 'ms:', {
      promptLength: prompt.length,
      promptPreview: prompt.substring(0, 200) + '...',
      hasCategoryContext: !!categoryContext,
      language: language,
      categoryName: params.category
    });

    // 4. Generate SOW with retry logic
    console.log('🔍 Step 5: Generating SOW with AI (retry logic enabled)');
    let attempt = 0;
    let generatedContent = null;
    let error = null;
    let totalGenerationTime = 0;

    while (attempt <= this.maxRetries) {
      const attemptStart = Date.now();
      try {
        console.log(`🔄 Step 5a: Generation attempt ${attempt + 1}/${this.maxRetries + 1}`, {
          attempt: attempt + 1,
          maxRetries: this.maxRetries,
          provider: aiConfig.provider,
          model: aiConfig.model,
          timeout: this.generationTimeout
        });

        generatedContent = await this._generateWithAI(prompt, aiConfig, language);
        const attemptTime = Date.now() - attemptStart;
        totalGenerationTime += attemptTime;

        console.log(`✅ Generation attempt ${attempt + 1} successful in`, attemptTime, 'ms:', {
          contentLength: generatedContent?.length || 0,
          hasContent: !!generatedContent,
          provider: aiConfig.provider
        });
        break;
      } catch (genError) {
        const attemptTime = Date.now() - attemptStart;
        totalGenerationTime += attemptTime;

        console.error(`❌ Generation attempt ${attempt + 1} failed in ${attemptTime} ms:`, {
          error: genError.message,
          errorType: genError.constructor.name,
          attempt: attempt + 1,
          maxRetries: this.maxRetries,
          retryDelay: attempt * 1000,
          errorCode: genError.response?.status,
          provider: aiConfig.provider
        });
        error = genError;
        attempt++;

        if (attempt > this.maxRetries) {
          console.error('🚨 All generation attempts failed after', totalGenerationTime, 'ms total:', {
            totalAttempts: this.maxRetries + 1,
            finalError: error.message,
            category: params.category,
            provider: aiConfig.provider,
            title: params.title
          });
          throw new Error(`AI generation failed after ${this.maxRetries + 1} attempts: ${error.message}`);
        }

        // Wait before retry
        console.log(`⏳ Step 5b: Waiting ${attempt * 1000}ms before retry attempt ${attempt + 1}`);
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
      }
    }

    // 5. Post-process and structure the content
    console.log('🔍 Step 6: Processing and structuring generated content');
    const contentProcessingStart = Date.now();
    const processedContent = await this._processGeneratedContent(generatedContent, params);
    const contentProcessingTime = Date.now() - contentProcessingStart;

    console.log('🗂️ Content processing completed in', contentProcessingTime, 'ms:', {
      hasSuccess: processedContent?.success,
      hasTitle: !!processedContent?.title,
      hasContent: !!processedContent?.content,
      sectionsCount: processedContent?.content?.sections?.length || 0,
      wordCount: processedContent?.metadata?.wordCount || 0
    });

    // 6. Save generation metadata
    console.log('🔍 Step 7: Logging generation metadata');
    const loggingStart = Date.now();
    await this._logGeneration(params, generatedContent, aiConfig);
    const loggingTime = Date.now() - loggingStart;
    console.log('📊 Generation metadata logged in', loggingTime, 'ms');

    // Final performance summary
    const totalTime = Date.now() - startTime;
    console.log('🎉 Step 8: SOW generation completed successfully!', {
      totalProcessingTime: totalTime,
      performance: {
        categoryContextLoading: categoryContextTime,
        aiConfigLoading: aiConfigTime,
        promptBuilding: promptTime,
        aiGeneration: totalGenerationTime,
        contentProcessing: contentProcessingTime,
        metadataLogging: loggingTime,
        remainingTime: totalTime - (categoryContextTime + aiConfigTime + promptTime + totalGenerationTime + contentProcessingTime + loggingTime)
      },
      result: {
        title: params.title,
        category: params.category,
        language: params.language,
        sectionsGenerated: processedContent?.content?.sections?.length || 0,
        wordCount: processedContent?.metadata?.wordCount || 0,
        aiProvider: aiConfig.provider,
        aiModel: aiConfig.model
      },
      metrics: {
        success: true,
        warnings: [], // Could track warnings here
        timestamp: new Date().toISOString(),
        version: '2.0.0' // Service version for tracking
      }
    });

    return processedContent;
  }

  /**
   * Load category-specific context for more informed generation
   * @param {string} category - Main category code
   * @param {string} subcategory - Subcategory code
   * @param {string} language - Language code
   * @returns {Promise<Object>} Category context information
   */
  async _loadCategoryContext(category, subcategory, language = 'en') {
    try {
      // Get detailed category information
      const categoryDetails = await this._getCategoryDetails(category, language);

      // Get typical requirements for this category
      const typicalRequirements = this._getTypicalRequirements(category, subcategory, language);

      // Get industry best practices for this category
      const bestPractices = this._getCategoryBestPractices(category, subcategory, language);

      return {
        details: categoryDetails,
        requirements: typicalRequirements,
        bestPractices: bestPractices,
        keywords: this._getCategoryKeywords(category, subcategory, language)
      };
    } catch (error) {
      console.warn('Failed to load category context, using defaults:', error);
      return this._getDefaultCategoryContext(category, subcategory, language);
    }
  }

  /**
   * Get detailed category information from database
   * @param {string} category - Category code
   * @param {string} language - Language code
   * @returns {Promise<Object>} Category details
   */
  async _getCategoryDetails(category = null, language = 'en') {
    try {
      console.log('🔍 Looking for category details for:', category);

      let query = supabase
        .from('procurement_categories')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true });

      if (category) {
        // If category is specified, get that specific category and its subcategories
        query = query.eq('level1_code', category);
      } else {
        // If no category specified, get only main categories (those without level2_code)
        query = query.is('level2_code', null);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Database query error:', error);
        throw error;
      }

      if (!data || data.length === 0) {
        console.warn('No data found for category:', category);
        return this._getFallbackCategoryDetails(category || 'Unknown', language);
      }

      console.log('✅ Found category data:', data.length, 'records');

      return data.reduce((details, record) => {
        if (record.level1_code) {
          // Use the main category name
          if (!details.categoryName) {
            details.categoryName = language === 'fr' ? (record.level1_name_fr || record.level1_name) : record.level1_name;
            console.log('📋 Main category name:', details.categoryName);
          }
        }

        // Get subcategories (level2_code entries)
        if (record.level2_code && record.level2_code.startsWith(category) && record.level1_code === category) {
          if (!details.subcategories) details.subcategories = [];
          details.subcategories.push({
            code: record.level2_code,
            name: language === 'fr' ? (record.level2_name_fr || record.level2_name) : record.level2_name
          });
        }
        return details;
      }, { subcategories: [] });

    } catch (error) {
      console.error('Failed to load category details:', error);
      return this._getFallbackCategoryDetails(category || 'Unknown', language);
    }
  }

  /**
   * Build comprehensive AI generation prompt
   * @param {Object} params - Generation parameters with context
   * @returns {string} Complete AI prompt
   */
  _buildGenerationPrompt(params) {
    const {
      title,
      description,
      category,
      categoryName,
      subcategory,
      subcategoryName,
      scopeType,
      targetCompletionDate,
      template,
      language,
      categoryContext,
      referenceUrls = [],
      projectSpecifications = '',
      complianceRequirements = '',
      additionalContext = '',
      referenceDocuments = []
    } = params;

    const isFrench = language === 'fr';

    // Base prompt structure with dynamic content
    const prompt = `${isFrench ? 'FRANÇAIS' : 'ENGLISH'} SCOPE OF WORK GENERATOR

You are an expert procurement professional creating comprehensive Scope of Work documents.

${isFrench ? `LANGUE: Français (utilisez uniquement le français)`
           : `LANGUAGE: English (use only English)`}

${isFrench ? `CONTEXTE DE BASE:` : `BASIC CONTEXT:`}
- ${isFrench ? 'Titre du document' : 'Document Title'}: ${title}
- ${isFrench ? 'Type de contrat' : 'Contract Type'}: ${this._getContractTypeLabel(scopeType, isFrench)}
- ${isFrench ? 'Catégorie' : 'Category'}: ${categoryName || category}
- ${isFrench ? 'Sous-catégorie' : 'Sub-category'}: ${subcategoryName || subcategory}
- ${isFrench ? 'Date d\'achèvement souhaité' : 'Target Completion Date'}: ${targetCompletionDate || 'Not specified'}
- ${isFrench ? 'Modèle utilisé' : 'Template Used'}: ${template || 'Standard template'}

${isFrench ? `EXIGENCES DE L'UTILISATEUR:` : `USER REQUIREMENTS:`}
${description || (isFrench ? 'Aucune description spécifique fournie' : 'No specific description provided')}

${this._formatAdditionalContext(referenceUrls, projectSpecifications, complianceRequirements, additionalContext, referenceDocuments, isFrench)}

${isFrench ? `CONTEXTE PROCUREMENTS (INFORMATION DE CATÉGORIE):` : `PROCUREMENT CONTEXT (CATEGORY INFORMATION):`}
${this._formatCategoryContext(categoryContext, isFrench)}

${isFrench ? `INSTRUCTIONS DÉTAILLÉES:` : `DETAILED INSTRUCTIONS:`}

${isFrench ? `1. STRUCTURE OBLIGATOIRE DU SOW:` : `1. MANDATORY SOW STRUCTURE:`}

${this._getSOWStructure(isFrench)}

${isFrench ? `2. CONTENU PAR SECTION:` : `2. CONTENT BY SECTION:`}

${this._getSectionGuidelines(category, subcategory, isFrench)}

${isFrench ? `3. RAPPORTS ET LIVRABLES:` : `3. REPORTS AND DELIVERABLES:`}

${this._getDeliverablesGuidelines(category, subcategory, isFrench)}

${isFrench ? `4. CONSIDÉRATIONS CONTRACTUELLES:` : `4. CONTRACTUAL CONSIDERATIONS:`}

${this._getContractualConsiderations(category, subcategory, isFrench)}

${isFrench ? `AUTRES CONSIDÉRATIONS IMPORTANTES:` : `OTHER IMPORTANT CONSIDERATIONS:`}
- ${isFrench ? 'Assurez-vous que tous les termes soient clairement définis' : 'Ensure all terms are clearly defined'}
- ${isFrench ? 'Faites attention aux conditions spécifiques de votre secteur' : 'Pay attention to sector-specific conditions'}
- ${isFrench ? 'Inclure des clauses de responsabilité et de conformité appropriées' : 'Include appropriate liability and compliance clauses'}
- ${isFrench ? 'Formater le document pour une lecture facile et professionnelle' : 'Format document for easy, professional reading'}

${isFrench ? `RÉSULTAT ATTENDU:` : `EXPECTED OUTPUT:`}
${isFrench ? `Un Scope of Work complet, professionnel et reconstructible avec:` : `A complete, professional, and reconstructible Scope of Work with:`}
- ${isFrench ? 'Structure logique et organisées en sections' : 'Logical structure and organized in sections'}
- ${isFrench ? 'Contenu spécifique basé sur les exigences utilisateur' : 'Content specific to user requirements'}
- ${isFrench ? 'Termes et conditions appropriés à la catégorie' : 'Terms and conditions appropriate to the category'}
- ${isFrench ? 'Formatage professionnel et cohérent' : 'Professional formatting and consistent'}
- ${isFrench ? 'Contenu réaliste et pratique' : 'Realistic and practical content'}`;

    return prompt;
  }

  /**
   * Get contract type label in appropriate language
   * @param {string} scopeType - Contract type
   * @param {boolean} isFrench - Whether to use French
   * @returns {string} Contract type label
   */
  _getContractTypeLabel(scopeType, isFrench) {
    const labels = {
      purchase_order: isFrench ? 'Ordre d\'achat' : 'Purchase Order',
      work_order: isFrench ? 'Ordre de travail' : 'Work Order',
      service_order: isFrench ? 'Ordre de service' : 'Service Order'
    };
    return labels[scopeType] || (isFrench ? 'Ordre de service' : 'Service Order');
  }

  /**
   * Format category context for prompt inclusion
   * @param {Object} context - Category context
   * @param {boolean} isFrench - Whether to use French
   * @returns {string} Formatted context
   */
  _formatCategoryContext(context, isFrench) {
    if (!context) return (isFrench ? 'Non disponible' : 'Not available');

    return `${isFrench ? 'Catégorie principale' : 'Main Category'}: ${context.details?.categoryName || 'Unknown'}
${isFrench ? 'Sous-catégories' : 'Sub-categories'}: ${context.details?.subcategories?.length || 0} available
${isFrench ? 'Mots-clés' : 'Keywords'}: ${context.keywords?.join(', ') || 'General procurement'}`;
  }

  /**
   * Get mandatory SOW structure - COMPREHENSIVE VERSION
   * @param {boolean} isFrench - Whether to use French
   * @returns {string} SOW structure requirements
   */
  _getSOWStructure(isFrench) {
    if (isFrench) {
      return `# Structure obligatoire COMPLÈTE du Scope of Work

## 1. Introduction et Contexte
## 2. Portée du Travail Détaillée
## 3. Spécifications Techniques
## 4. Livrables et Résultats Attendus
## 5. Qualité et Standards
## 6. Sécurité et Conformité
## 7. Logistique et Transport
## 8. Emballage et Marquage
## 9. Installation et Mise en Service
## 10. Formation et Transfert de Connaissances
## 11. Maintenance et Support
## 12. Chronogramme et Jalons
## 13. Conditions Contractuelles
## 14. Critères d'Acceptation et Validation
## 15. Responsabilités des Parties
## 16. Gestion des Risques
## 17. Communication et Reporting
## 18. Annexes et Documents de Référence

CHAQUE SECTION doit contenir un contenu détaillé, spécifique et pratique avec des exigences claires et mesurables.`;
    }

    return `# COMPREHENSIVE Scope of Work Structure (MANDATORY)

## 1. Introduction and Context
## 2. Detailed Scope of Work
## 3. Technical Specifications
## 4. Deliverables and Expected Results
## 5. Quality Standards and Requirements
## 6. Safety and Compliance
## 7. Logistics and Transportation
## 8. Packaging and Labelling
## 9. Installation and Commissioning
## 10. Training and Knowledge Transfer
## 11. Maintenance and Support
## 12. Timeline and Milestones
## 13. Contract Terms and Conditions
## 14. Acceptance Criteria and Validation
## 15. Responsibilities of All Parties
## 16. Risk Management
## 17. Communication and Reporting Requirements
## 18. Appendices and Reference Documents

EACH SECTION must contain detailed, specific, and practical content with clear, measurable requirements.
CRITICAL: Include ALL sections listed above - do not truncate or omit any section.`;
  }

  /**
   * Get section-specific guidelines based on category
   * @param {string} category - Category code
   * @param {string} subcategory - Subcategory code
   * @param {boolean} isFrench - Whether to use French
   * @returns {string} Section guidelines
   */
  _getSectionGuidelines(category, subcategory, isFrench) {
    const guidelines = this._getCategorySpecificGuidelines(category, subcategory, isFrench);

    if (isFrench) {
      return `DIRECTIVES PAR SECTION:

a) Introduction: Fournir le contexte, les objectifs et l'importance du travail
b) Portée du travail: Détailler exactement ce qui doit être fait, comment et quand
c) Livrables: Spécifier les produits, services ou résultats attendus avec critères d'acceptation
d) Chronogramme: Calendrier réaliste avec jalons mesurables
e) Conditions contractuelles: Aspects juridiques, paiement, garanties

DIRECTIVES SPÉCIFIQUES À LA CATÉGORIE:
${guidelines}
`;
    }

    return `GUIDELINES BY SECTION:

a) Introduction: Provide context, objectives, and importance of the work
b) Scope of Work: Detail exactly what needs to be done, how, and when
c) Deliverables: Specify expected products, services or results with acceptance criteria
d) Timeline: Realistic schedule with measurable milestones
e) Contract Terms: Legal aspects, payment, warranties

CATEGORY-SPECIFIC DIRECTIVES:
${guidelines}
`;
  }

  /**
   * Get category-specific guidelines
   * @param {string} category - Category code
   * @param {string} subcategory - Subcategory code
   * @param {boolean} isFrench - Whether to use French
   * @returns {string} Category-specific guidelines
   */
  _getCategorySpecificGuidelines(category, subcategory, isFrench) {
    // Engineering/Services categories get different considerations
    if (['E', 'F', 'J', 'K', 'L', 'M'].includes(category)) {
      return (isFrench ?
        `- Mettre l'accent sur les qualifications et certifications
- Détailler les procédures d'approbation et révision
- Inclure des exigences de conformité réglementaire
- Spécifier les modalités de rapport et communication` :
        `- Emphasize qualifications and certifications
- Detail approval and revision procedures
- Include regulatory compliance requirements
- Specify reporting and communication modalities`
      );
    }

    // Industrial supplies (including lubricants)
    if (category === 'C') {
      if (subcategory?.startsWith('C06')) { // Lubricants
        return (isFrench ?
          `- Spécifier les grades, spécifications et normes de produits
- Détailler les quantités, fréquence de livraison et conditions de stockage
- Inclure les procédures de test et certification qualité
- Prévoir les besoins en formation pour l'utilisation et maintenance` :
          `- Specify product grades, specifications and standards
- Detail quantities, delivery frequency and storage conditions
- Include testing and quality certification procedures
- Provide for training needs for use and maintenance`
        );
      } else {
        return (isFrench ?
          `- Spécifier les normes et certifications requises
- Détailler les exigences de performance et qualité
- Inclure les programmes de maintenance préventive
- Prévoir les pièces de rechange et support technique` :
          `- Specify required standards and certifications
- Detail performance and quality requirements
- Include preventive maintenance programs
- Provide for spare parts and technical support`
        );
      }
    }

    // Energy and Fluid
    if (category === 'A') {
      return (isFrench ?
        `- Inclure les considérations de sécurité énergétique
- Spécifier les normes environnementales et de conformité
- Détailler les procédures d'urgence et de secours
- Prévoir les exigences de maintenance et inspection` :
        `- Include energy safety considerations
- Specify environmental and compliance standards
- Detail emergency and backup procedures
- Provide for maintenance and inspection requirements`
      );
    }

    // Default engineering/construction considerations
    if (['B', 'G', 'H', 'D'].includes(category)) {
      return (isFrench ?
        `- Intégrer les exigences de conception et d'ingénierie
- Spécifier les normes de construction et matériaux
- Inclure les considérations de sécurité et environnementales
- Détailler les exigences d'inspection et de test` :
        `- Integrate design and engineering requirements
- Specify construction and material standards
- Include safety and environmental considerations
- Detail inspection and testing requirements`
      );
    }

    // Default general guidelines
    return (isFrench ?
      `- Inclure les bonnes pratiques de l'industrie
- Spécifier les normes de qualité et de performance
- Détailler les procédures de livraison et d'acceptation
- Prévoir les aspects contractuels et légaux appropriés` :
      `- Include industry best practices
- Specify quality and performance standards
- Detail delivery and acceptance procedures
- Provide for appropriate contractual and legal aspects`
    );
  }

  /**
   * Get deliverables guidelines based on category
   * @param {string} category - Category code
   * @param {string} subcategory - Subcategory code
   * @param {boolean} isFrench - Whether to use French
   * @returns {string} Deliverables guidelines
   */
  _getDeliverablesGuidelines(category, subcategory, isFrench) {
    const deliverables = this._getCategoryDeliverables(category, subcategory, isFrench);

    if (isFrench) {
      return `LIVRABLES PAR CATÉGORIE:

a) Documentation et rapports
b) Tests et certifications
c) Formation et support
d) Maintenances et garanties

SPÉCIFIQUES À CETTE CATÉGORIE:
${deliverables}

Toutes les livrables doivent inclure:
- Critères d'acceptation clairs
- Dates de livraison précises
- Responsabilités d'approbation
- Procédures de validation`;
    }

    return `DELIVERABLES BY CATEGORY:

a) Documentation and reports
b) Tests and certifications
c) Training and support
d) Maintenance and warranties

SPECIFIC TO THIS CATEGORY:
${deliverables}

All deliverables must include:
- Clear acceptance criteria
- Specific delivery dates
- Approval responsibilities
- Validation procedures`;
  }

  /**
   * Get category-specific deliverables
   * @param {string} category - Category code
   * @param {string} subcategory - Subcategory code
   * @param {boolean} isFrench - Whether to use French
   * @returns {string} Category-specific deliverables
   */
  _getCategoryDeliverables(category, subcategory, isFrench) {
    // Engineering/Services
    if (['J', 'K', 'L', 'M'].includes(category)) {
      return (isFrench ?
        `- Rapports d'avancement hebdomadaires
- Documentation technique complète
- Certificats de conformité et approbation
- Programme de formation pour les utilisateurs
- Manuel d'entretien et d'exploitation
- Support technique pendant la garantie` :
        `- Weekly progress reports
- Complete technical documentation
- Compliance certificates and approvals
- User training program
- Operation and maintenance manual
- Technical support during warranty`
      );
    }

    // Industrial equipment
    if (category === 'B') {
      return (isFrench ?
        `- Equipement installé et opérationnel
- Manuel d'utilisation et d'entretien
- Certificats de sécurité et conformité
- Formation du personnel d'exploitation
- Pièces de rechange et consommables
- Service de garantie et support technique` :
        `- Installed and operational equipment
- Operation and maintenance manual
- Safety and compliance certificates
- Operating personnel training
- Spare parts and consumables
- Warranty and technical support services`
      );
    }

    // Industrial supplies (including lubricants)
    if (category === 'C') {
      return (isFrench ?
        `- Fournitures suivant spécifications-contractuelles
- Certificats d'analyse et conformité
- Fiches de données de sécurité (SDS)
- Manuel d'utilisation et manipulation
- Étiquetage approprié et marquage
- Livraison selon le planning convenu` :
        `- Supplies according to contractual specifications
- Analysis certificates and compliance
- Safety data sheets (SDS)
- Usage and handling manual
- Appropriate labeling and marking
- Delivery according to agreed schedule`
      );
    }

    // Real estate
    if (category === 'E') {
      return (isFrench ?
        `- Propriété/facilité transférée avec documents
- Certificats d'occupation et conformité
- Bilans environnementaux et d'inspection
- Manuels d'exploitation du bâtiment
- Plans et spécifications comme construit
- Garanties et couvertures d'assurance` :
        `- Property/facility transferred with documents
- Occupancy certificates and compliance
- Environmental and inspection reports
- Building operation manuals
- As-built plans and specifications
- Warranties and insurance coverage`
      );
    }

    // Default deliverables
    return (isFrench ?
      `- Produits/prestations comme spécifié
- Documentation complète requise
- Certificats et rapports d'inspection
- Support d'installation/configurations
- Formation et transfert de connaissances
- Garanties et conditions de support` :
      `- Products/services as specified
- Complete required documentation
- Inspection certificates and reports
- Installation/configuration support
- Training and knowledge transfer
- Warranties and support conditions`
    );
  }

  /**
   * Get contractual considerations based on category
   * @param {string} category - Category code
   * @param {string} subcategory - Subcategory code
   * @param {boolean} isFrench - Whether to use French
   * @returns {string} Contractual considerations
   */
  _getContractualConsiderations(category, subcategory, isFrench) {
    const considerations = this._getCategoryContractualconsiderations(category, subcategory, isFrench);

    if (isFrench) {
      return `ASPECTS CONTRACTUELS IMPORTANTES:

a) Modalités de paiement et conditions
b) Conditions de garantie et responsabilité
c) Conditions d'annulation et modification
d) Propriété intellectuelle et confidentialité
e) Conditions d'assurance et de risque

SPÉCIFIQUES À CETTE CATÉGORIE:
${considerations}`;
    }

    return `IMPORTANT CONTRACTUAL ASPECTS:

a) Payment terms and conditions
b) Warranty and liability conditions
c) Cancellation and modification conditions
d) Intellectual property and confidentiality
e) Insurance and risk conditions

SPECIFIC TO THIS CATEGORY:
${considerations}`;
  }

  /**
   * Get category-specific contractual considerations
   * @param {string} category - Category code
   * @param {string} subcategory - Subcategory code
   * @param {boolean} isFrench - Whether to use French
   * @returns {string} Category-specific considerations
   */
  _getCategoryContractualconsiderations(category, subcategory, isFrench) {
    // Engineering/Services
    if (['J', 'K', 'L', 'M'].includes(category)) {
      return (isFrench ?
        `- Clauses de performance et pénalités
- Conditions de confidentialité stricte
- Protection de la propriété intellectuelle
- Modalités d'escalade et résolution de problèmes
- Exigences de certification et qualification
- Procédures de changement d'ordre` :
        `- Performance clauses and penalties
- Strict confidentiality conditions
- Intellectual property protection
- Escalation and problem-solving modalities
- Certification and qualification requirements
- Change order procedures`
      );
    }

    // Industrial equipment and supplies
    if (['B', 'C', 'A'].includes(category)) {
      return (isFrench ?
        `- Conditions de garantie du fabricant
- Modalités de livraison et réception
- Responsabilités de performance technique
- Exigences de conformité réglementaire
- Procédures d'inspection et acceptation
- Conditions de retour et remplacement` :
        `- Manufacturer warranty conditions
- Delivery and receipt modalities
- Technical performance responsibilities
- Regulatory compliance requirements
- Inspection and acceptance procedures
- Return and replacement conditions`
      );
    }

    // Real estate
    if (category === 'E') {
      return (isFrench ?
        `- Conditions de titre et propriété
- Responsabilités de conformité environnementale
- Couverture d'assurance complète
- Modalités de transfert et zmian
- Conditions d'accès et occupation
- Procédures de résolution des litiges` :
        `- Title and property conditions
- Environmental compliance responsibilities
- Complete insurance coverage
- Transfer and closing modalities
- Access and occupancy conditions
- Dispute resolution procedures`
      );
    }

    // Default considerations
    return (isFrench ?
      `- Modalités de livraison et réception standard
- Conditions de garantie de base
- Responsabilités des parties respectives
- Procédures de réclamation et résolution
- Exigences de documentation et communication
- Modalités de résolution des différends` :
      `- Standard delivery and receipt modalities
- Basic warranty conditions
- Respectf parties' responsibilities
- Claim and resolution procedures
- Documentation and communication requirements
- Dispute resolution modalities`
    );
  }

  /**
   * Generate SOW using AI with configured provider
   * @param {string} prompt - Complete prompt for AI generation
   * @param {Object} aiConfig - AI configuration object
   * @param {string} language - Generation language
   * @returns {Promise<string>} Generated SOW content
   */
  async _generateWithAI(prompt, aiConfig, language) {
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('AI generation timeout')), this.generationTimeout);
    });

    const generationPromise = this._performAIGeneration(prompt, aiConfig, language);

    const timeoutRace = Promise.race([generationPromise, timeoutPromise]);

    try {
      return await timeoutRace;
    } catch (error) {
      if (error.message === 'AI generation timeout') {
        throw new Error('AI generation timed out. Please try again.');
      }
      throw error;
    }
  }

  /**
   * Perform the actual AI generation with provider-specific logic
   * @param {string} prompt - Complete prompt
   * @param {Object} aiConfig - AI configuration
   * @param {string} language - Language
   * @returns {Promise<string>} Generated content
   */
  async _performAIGeneration(prompt, aiConfig, language) {
    const { provider, model, apiKey, temperature } = aiConfig;

    console.log('🤖 Generating with provider:', provider, 'model:', model);

    switch (provider?.toLowerCase()) {
      case 'anthropic':
      case 'claude':
        return this._generateWithAnthropic(prompt, model, apiKey, temperature, language);

      case 'openai':
      case 'gpt':
      default:
        return this._generateWithOpenAI(prompt, model, apiKey, temperature, language);
    }
  }

  /**
   * Generate using Anthropic/Claude
   * @param {string} prompt - Generation prompt
   * @param {string} model - Claude model
   * @param {string} apiKey - API key
   * @param {number} temperature - Temperature setting
   * @param {string} language - Language
   * @returns {Promise<string>} Generated content
   */
  async _generateWithAnthropic(prompt, model, apiKey, temperature, language) {
    try {
      const Anthropic = (await import('@anthropic-ai/sdk')).default;
      const anthropic = new Anthropic({ apiKey });

      const systemPrompt = `${language === 'fr' ?
        'Vous êtes un expert professionnel en procurement avec plus de 20 ans d\'expérience. Générez un Scope of Work complet, professionnel et prête à utiliser.' :
        'You are a procurement professional expert with over 20 years of experience. Generate a complete, professional, and ready-to-use Scope of Work.'}`;

      const response = await anthropic.messages.create({
        model: model || 'claude-3-haiku-20240307',
        max_tokens: 4000,
        temperature: temperature || 0.1,
        system: systemPrompt,
        messages: [{ role: 'user', content: prompt }],
      });

      return response.content[0].text;
    } catch (error) {
      console.error('Anthropic generation error:', error);
      throw new Error(`Anthropic API error: ${error.message}`);
    }
  }

  /**
   * Generate using OpenAI
   * @param {string} prompt - Generation prompt
   * @param {string} model - GPT model
   * @param {string} apiKey - API key
   * @param {number} temperature - Temperature setting
   * @param {string} language - Language
   * @returns {Promise<string>} Generated content
   */
  async _generateWithOpenAI(prompt, model, apiKey, temperature, language) {
    // Check if API key is available
    if (!apiKey) {
      throw new Error('OpenAI API key is not configured. Please configure your API key in the External API Settings page.');
    }

    try {
      const OpenAI = (await import('openai')).default;
      const openai = new OpenAI({ apiKey, dangerouslyAllowBrowser: true });

      const systemMessage = language === 'fr' ?
        'Vous êtes un expert en procurement professionnel avec expérience dans la création de contrats détaillés et Scope of Work.' :
        'You are a professional procurement expert with experience in creating detailed contracts and Scope of Work documents.';

      const response = await openai.chat.completions.create({
        model: model || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemMessage },
          { role: 'user', content: prompt }
        ],
        max_tokens: 4000,
        temperature: temperature || 0.1,
      });

      return response.choices[0].message.content;
    } catch (error) {
      console.error('OpenAI generation error:', error);

      // Provide more specific error messages
      if (error.response) {
        if (error.response.status === 401) {
          throw new Error('OpenAI API authentication failed. Please check your API key in the External API Settings.');
        } else if (error.response.status === 403) {
          throw new Error('OpenAI API access denied. Your API key may not have sufficient permissions.');
        } else if (error.response.status === 429) {
          throw new Error('OpenAI API rate limit exceeded. Please try again later.');
        } else if (error.response.status === 500) {
          throw new Error('OpenAI API server error. Please try again later.');
        }
      }

      throw new Error(`OpenAI API error: ${error.message}`);
    }
  }

  /**
   * Load AI configuration from preferences and external API settings
   * @returns {Promise<Object>} AI configuration
   */
  async _loadAIConfiguration() {
    try {
      // Try to get from user preferences in database first
      const { data: prefs, error } = await supabase
        .from('user_llm_preferences')
        .select('llm_provider, llm_model, llm_temperature')
        .limit(1);

      if (!error && prefs && prefs.length > 0) {
        const pref = prefs[0];
        const provider = pref.llm_provider || 'openai';

        // Get the actual API key from external API configurations
        const apiKey = await this._getApiKeyFromConfiguration(provider);

        return {
          provider: provider,
          model: pref.llm_model || 'gpt-4o-mini',
          apiKey: apiKey,
          temperature: pref.llm_temperature || 0.1
        };
      }

      console.warn('No user preferences found, using defaults');
    } catch (error) {
      console.warn('Failed to load AI configuration from database:', error);
    }

    // Fallback to defaults with attempt to get API key
    const defaultProvider = 'openai';
    const defaultApiKey = await this._getApiKeyFromConfiguration(defaultProvider);

    return {
      provider: defaultProvider,
      model: 'gpt-4o-mini',
      apiKey: defaultApiKey,
      temperature: 0.1
    };
  }

  /**
   * Get API key from external API configuration
   * @param {string} provider - AI provider name
   * @returns {Promise<string|null>} API key or null if not found
   */
  async _getApiKeyFromConfiguration(provider) {
    try {
      // For now, we'll use direct Supabase query to avoid circular dependencies
      // Map provider names to API types used in external_api_configurations
      const apiTypeMapping = {
        'openai': 'OpenAI',
        'claude': 'Claude',
        'anthropic': 'Claude',
        'google': 'Google Gemini',
        'gemini': 'Google Gemini'
      };

      const apiType = apiTypeMapping[provider.toLowerCase()] || provider;

      const { data, error } = await supabase
        .from('external_api_configurations')
        .select('api_key')
        .eq('api_type', apiType)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(1);

      if (error) {
        console.warn(`Failed to fetch API key for provider ${provider}:`, error);
        return null;
      }

      if (data && data.length > 0) {
        console.log(`✅ Found API key for provider ${provider}`);
        return data[0].api_key;
      } else {
        console.warn(`No active API configuration found for provider ${provider} (api_type: ${apiType})`);
        return null;
      }
    } catch (error) {
      console.error(`Error fetching API key for provider ${provider}:`, error);
      return null;
    }
  }

  /**
   * Process and structure the generated SOW content
   * @param {string} rawContent - Raw AI-generated content
   * @param {Object} params - Original generation parameters
   * @returns {Promise<Object>} Processed SOW with sections
   */
  async _processGeneratedContent(rawContent, params) {
    console.log('🔧 Starting content processing:', {
      rawContentLength: rawContent?.length || 0,
      language: params.language
    });

    // Parse the AI response and structure it
    const structuredContent = this._parseSOWContent(rawContent, params.language);
    console.log('📄 Content parsed into sections:', structuredContent.sections?.length || 0);

    // Validate and enhance the content
    const enhancedContent = this._enhanceGeneratedContent(structuredContent, params);
    console.log('✨ Content enhanced with sections:', enhancedContent.sections?.length || 0);

    // Return format expected by the modal: { success, content: { sections, summary } }
    const result = {
      success: true,
      title: params.title,
      content: enhancedContent,
      metadata: {
        category: params.category,
        subcategory: params.subcategory,
        templateType: params.template,
        generatedAt: new Date().toISOString(),
        language: params.language,
        aiProvider: 'configured-provider',
        wordCount: this._calculateWordCount(enhancedContent),
        sectionsCount: enhancedContent.sections?.length || 1
      }
    };

    console.log('✅ Content processing complete with format expected by modal:', {
      hasSuccess: !!result.success,
      hasContent: !!result.content,
      hasSections: !!result.content?.sections,
      sectionsCount: result.content?.sections?.length || 0
    });

    return result;
  }

  /**
   * Parse AI-generated content into structured SOW format
   * @param {string} content - Raw AI-generated content
   * @param {string} language - Language code
   * @returns {Object} Structured SOW content
   */
  _parseSOWContent(content, language) {
    const isFrench = language === 'fr';
    console.log('🔧 Parsing SOW content:', { contentLength: content?.length || 0, language });

    // Try to extract sections from the generated content
    const sections = [];

    // More robust section extraction patterns
    const sectionPatterns = [
      /^##\s+(.+)$/gm,           // ## Section Title
      /^\d+\.\s+(.+)$/gm,       // 1. Section Title  
      /^#\s+(.+)$/gm,           // # Section Title
      /^\*\*(.+)\*\*\s*$/gm     // **Section Title**
    ];

    let lines = content.split('\n');
    let currentSection = null;
    let currentContent = [];
    let foundSections = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      // Check if this line is a section header
      let isHeader = false;
      let headerTitle = null;
      
      for (const pattern of sectionPatterns) {
        pattern.lastIndex = 0; // Reset regex
        const match = pattern.exec(line);
        if (match) {
          isHeader = true;
          headerTitle = match[1].trim();
          foundSections = true;
          break;
        }
      }

      if (isHeader && headerTitle) {
        // Save previous section if exists
        if (currentSection && currentContent.length > 0) {
          sections.push({
            title: currentSection,
            content: currentContent.join('\n').trim()
          });
        }

        // Start new section
        currentSection = headerTitle;
        currentContent = [];
      } else if (currentSection && line) {
        // Add content to current section
        currentContent.push(line);
      } else if (!currentSection && line && !foundSections) {
        // If we haven't found any sections yet, treat everything as content
        if (!currentSection) {
          currentSection = isFrench ? 'Contenu principal' : 'Main Content';
        }
        currentContent.push(line);
      }
    }

    // Add final section
    if (currentSection && currentContent.length > 0) {
      sections.push({
        title: currentSection,
        content: currentContent.join('\n').trim()
      });
    }

    // Fallback if no sections found - but use the actual content
    if (sections.length === 0) {
      console.log('⚠️ No sections found, creating single section with full content');
      sections.push({
        title: isFrench ? 'Scope of Work' : 'Scope of Work',
        content: content.trim()
      });
    }

    console.log('✅ Parsed sections:', sections.map(s => ({ title: s.title, contentLength: s.content.length })));

    return {
      sections,
      rawContent: content
    };
  }

  /**
   * Enhance generated content with additional formatting and validation
   * @param {Object} structuredContent - Structured content
   * @param {Object} params - Generation parameters
   * @returns {Object} Enhanced content
   */
  _enhanceGeneratedContent(structuredContent, params) {
    const { language, category, subcategory } = params;
    const isFrench = language === 'fr';

    let enhancedSections = structuredContent.sections.map(section => ({
      ...section,
      content: this._formatSectionContent(section.content, language)
    }));

    // Add required sections if missing
    enhancedSections = this._addMissingSections(enhancedSections, isFrench);

    return {
      sections: enhancedSections,
      summary: this._generateSummary(enhancedSections, params, isFrench)
    };
  }

  /**
   * Format individual section content for better readability
   * @param {string} content - Raw section content
   * @param {string} language - Language code
   * @returns {string} Formatted content
   */
  _formatSectionContent(content, language) {
    if (!content || content.length === 0) return '';

    // Basic formatting improvements
    let formatted = content
      .replace(/\\n{3,}/g, '\\n\\n')  // Reduce excessive blank lines
      .replace(/^[•*\-\s]*$/gm, '')   // Remove empty bullet points
      .trim();

    // Add proper bullet points for lists
    if (formatted.includes('\\n-')) {
      formatted = formatted.replace(
        /^(\d+\.\s*|[\•\*\-\+\x00B7]\s*|•)/gm,
        '• $1'
      );
    }

    return formatted;
  }

  /**
   * Add comprehensive required sections if they're missing from the generated content
   * @param {Array} sections - Existing sections
   * @param {boolean} isFrench - Whether to use French
   * @returns {Array} Complete sections
   */
  _addMissingSections(sections, isFrench) {
    // Keep existing logic but add comprehensive sections
    if (sections.length > 0 && sections.some(s => s.content && s.content.length > 50)) {
      console.log('✅ Skipping missing sections - we have substantial content already');
      return sections;
    }

    const comprehensiveSections = isFrench ? [
      'Introduction et Contexte',
      'Portée du Travail Détaillée',
      'Spécifications Techniques',
      'Livrables et Résultats Attendus',
      'Qualité et Standards',
      'Sécurité et Conformité',
      'Logistique et Transport',
      'Emballage et Marquage',
      'Installation et Mise en Service',
      'Formation et Transfert de Connaissances',
      'Maintenance et Support',
      'Chronogramme et Jalons',
      'Conditions Contractuelles',
      'Critères d\'Acceptation et Validation',
      'Responsabilités des Parties',
      'Gestion des Risques',
      'Communication et Reporting',
      'Annexes et Documents de Référence'
    ] : [
      'Introduction and Context',
      'Detailed Scope of Work',
      'Technical Specifications',
      'Deliverables and Expected Results',
      'Quality Standards and Requirements',
      'Safety and Compliance',
      'Logistics and Transportation',
      'Packaging and Labelling',
      'Installation and Commissioning',
      'Training and Knowledge Transfer',
      'Maintenance and Support',
      'Timeline and Milestones',
      'Contract Terms and Conditions',
      'Acceptance Criteria and Validation',
      'Responsibilities of All Parties',
      'Risk Management',
      'Communication and Reporting Requirements',
      'Appendices and Reference Documents'
    ];

    const existingTitles = sections.map(s => s.title.toLowerCase());
    const missingSections = [];

    comprehensiveSections.forEach(required => {
      const isAlreadyPresent = existingTitles.some(existing => {
        // More flexible matching - check for keywords
        const requiredLower = required.toLowerCase();
        const existingLower = existing.toLowerCase();

        // Check for exact matches and keyword matches
        return existingLower.includes(requiredLower) ||
               requiredLower.split(' ').some(keyword =>
                 existingLower.includes(keyword)
               );
      });

      if (!isAlreadyPresent) {
        console.log(`Adding missing section: ${required}`);
        missingSections.push({
          title: required,
          content: isFrench ?
            `Cette section doit contenir des détails spécifiques pour: ${required}. Veuillez compléter avec les exigences pertinentes pour votre projet.` :
            `This section should contain specific details for: ${required}. Please complete with the relevant requirements for your project.`,
          isAutoGenerated: true
        });
      }
    });

    return [...sections, ...missingSections];
  }

  /**
   * Create sample content for comprehensive sections to ensure complete SOW generation
   * @param {string} category - Category code
   * @param {string} subcategory - Subcategory code
   * @param {string} language - Language code
   * @param {Object} params - Generation parameters
   * @returns {string} Enhanced prompt with detailed section content
   */
  _getSectionContentExamples(category, subcategory, language, params) {
    const isFrench = language === 'fr';
    const { title } = params;

    if (isFrench) {
      return `
EXEMPLES DÉTAILLÉS DE CONTENU POUR CHAQUE SECTION:

## 1. Sécurité et Conformité
- Procédures de sécurité spécifiques au projet
- Équipements de protection individuelle requis
- Protocoles d'urgence et d'évacuation
- Certifications de sécurité et conformité réglementaire
- Formation sécurité pour le personnel

## 2. Logistique et Transport
- Conditions de livraison et réception
- Exigences de transport spécialisées
- Horaires de livraison acceptables
- Responsabilités de manutention et stockage
- Procédures d'inspection à la réception

## 3. Emballage et Marquage
- Spécifications d'emballage pour la protection
- Étiquetage et marquage de conformité
- Marquage spécial (danger, frangible, etc.)
- Instructions d'ouverture et de déballage
- Gestion des déchets d'emballage

## 4. Installation et Mise en Service
- Prérequis techniques pour l'installation
- Procédures d'installation détaillées
- Tests de mise en service et validation
- Formation opérationnelle du personnel
- Documentation des paramètres initiaux

## 5. Formation et Transfert de Connaissances
- Programmes de formation spécifiques
- Documentation technique de référence
- Procédures de maintenance préventive
- Transfert de connaissances théorique
- Support technique post-installation

## 6. Maintenance et Support
- Calendrier de maintenance préventive
- Conditions de garantie et couverture
- Support technique et dépannage
- Disponibilité des pièces de rechange
- Mises à jour et améliorations futures

## 7. Gestion des Risques
- Identification des risques potentiels
- Mesures de mitigation et prévention
- Plans de continuité et de reprise
- Gestion des imprévus et des retards
- Communication des escalades

## 8. Communication et Reporting
- Fréquences et formats de rapports
- Points de contact désignés
- Procédures d'escalade des problèmes
- Exigences de documentation et archivage
- Réunions de suivi et de coordination`;
    }

    return `
DETAILED CONTENT EXAMPLES FOR EACH SECTION:

## 1. Safety and Compliance
- Project-specific safety protocols and procedures
- Required personal protective equipment (PPE)
- Emergency response and evacuation procedures
- Safety certifications and regulatory compliance standards
- Personnel safety training requirements

## 2. Logistics and Transportation
- Delivery and receipt conditions and requirements
- Specialized transportation arrangements if needed
- Acceptable delivery schedules and time windows
- Material handling and storage responsibilities
- Inspection procedures upon receipt

## 3. Packaging and Labelling
- Protective packaging specifications and standards
- Compliance labelling and marking requirements
- Special markings (hazard, fragile, orientation, etc.)
- Opening, unpacking, and disposal instructions
- Packaging waste management procedures

## 4. Installation and Commissioning
- Technical prerequisites for installation
- Detailed installation procedures and steps
- Commissioning tests and validation processes
- Operational training for staff members
- Initial parameter documentation and baseline

## 5. Training and Knowledge Transfer
- Specific training program requirements
- Technical reference documentation provision
- Preventive maintenance procedures documentation
- Theoretical knowledge transfer sessions
- Post-installation technical support terms

## 6. Maintenance and Support
- Preventive maintenance schedule and procedures
- Warranty terms and coverage conditions
- Technical support and troubleshooting services
- Spare parts availability and lead times
- Future updates and improvement provisions

## 7. Risk Management
- Potential risk identification and assessment
- Risk mitigation and prevention measures
- Business continuity and disaster recovery plans
- Contingency planning for delays and disruptions
- Escalation procedures and communication protocols

## 8. Communication and Reporting Requirements
- Report frequencies, formats, and distribution
- Designated points of contact and responsibilities
- Issue escalation procedures and timelines
- Documentation and record-keeping requirements
- Follow-up meetings and coordination procedures`;
  }

  /**
   * Generate a summary of the SOW for the response
   * @param {Array} sections - SOW sections
   * @param {Object} params - Generation parameters
   * @param {boolean} isFrench - Whether to use French
   * @returns {string} Summary text
   */
  _generateSummary(sections, params, isFrench) {
    const { title, categoryName, subcategoryName } = params;

    return isFrench ?
      `Scope of Work généré pour "${title}" dans la catégorie ${categoryName}${subcategoryName ? ` (${subcategoryName})` : ''}. Document structuré en ${sections.length} sections.` :
      `Scope of Work generated for "${title}" in category ${categoryName}${subcategoryName ? ` (${subcategoryName})` : ''}. Document structured in ${sections.length} sections.`;
  }

  /**
   * Calculate word count for content
   * @param {Object} content - Structured content
   * @returns {number} Word count
   */
  _calculateWordCount(content) {
    if (!content || !content.sections) return 0;

    const allText = content.sections
      .map(section => section.content)
      .join(' ');

    return allText.split(/\\s+/).filter(word => word.length > 0).length;
  }

  /**
   * Log generation metadata for analytics
   * @param {Object} params - Generation parameters
   * @param {string} content - Generated content
   * @param {Object} aiConfig - AI configuration used
   * @returns {Promise<void>}
   */
  async _logGeneration(params, content, aiConfig) {
    try {
      const metadata = {
        content_type: 'scope_of_work',
        category: params.category,
        subcategory: params.subcategory,
        language: params.language,
        ai_provider: aiConfig.provider,
        ai_model: aiConfig.model,
        content_length: content.length,
        word_count: this._calculateWordCount(this._parseSOWContent(content, params.language)),
        timestamp: new Date().toISOString()
      };

      await supabase
        .from('generation_logs')
        .insert([metadata]);

      console.log('📊 Generation logged:', metadata);
    } catch (error) {
      console.warn('Failed to log generation:', error);
      // Don't throw error - logging failure shouldn't stop the main process
    }
  }

  /**
   * Get comprehensive Category Intelligence for user visibility
   * @param {string} category - Category code
   * @param {string} subcategory - Subcategory code
   * @param {string} language - Language code
   * @returns {Object} Complete category intelligence breakdown
   */
  getCategoryIntelligence(category, subcategory, language) {
    const isFrench = language === 'fr';

    return {
      categoryCode: category,
      subcategoryCode: subcategory,
      categoryName: this._getCategoryName(category, language),
      subcategoryName: this._getSubcategoryName(subcategory, language),

      // Core intelligence components
      appliedRules: this._getCategorySpecificGuidelinesFormatted(category, subcategory, language),
      expectedDeliverables: this._getCategoryDeliverablesFormatted(category, subcategory, language),
      contractualConsiderations: this._getCategoryContractualConsiderationsFormatted(category, subcategory, language),
      technicalRequirements: this._getTechnicalRequirementsFormatted(category, subcategory, language),
      industryBestPractices: this._getCategoryBestPracticesFormatted(category, subcategory, language),

      // Metadata for display
      ruleCount: this._getRuleCount(category, subcategory),
      complexity: this._getComplexityLevel(category, subcategory),
      specialization: this._getSpecializationType(category, subcategory),

      // What the AI will focus on
      aiPriorities: this._getAIPriorities(category, subcategory, language),

      // Compliance and standards relevant to this category
      regulatoryFocus: this._getRegulatoryFocus(category, subcategory, language)
    };
  }

  /**
   * Format category specific guidelines for display
   * @param {string} category - Category code
   * @param {string} subcategory - Subcategory code
   * @param {string} language - Language code
   * @returns {Array} Formatted guidelines list
   */
  _getCategorySpecificGuidelinesFormatted(category, subcategory, language) {
    const guidelines = this._getCategorySpecificGuidelines(category, subcategory, language);

    if (!guidelines || guidelines.length === 0) {
      return [{
        title: language === 'fr' ? 'Directives générales' : 'General Guidelines',
        items: [
          isFrench ? 'Procédures d’approbation standard' : 'Standard approval procedures',
          isFrench ? 'Exigences de qualité de base' : 'Basic quality requirements',
          isFrench ? 'Conditions contractuelles standard' : 'Standard contractual terms'
        ]
      }];
    }

    // Split guidelines into logical groups
    const guidelineItems = guidelines.split('•').filter(item => item.trim());

    return [{
      title: language === 'fr' ?
        `Directives spécifiques pour ${this._getCategoryName(category, language)}` :
        `Specific guidelines for ${this._getCategoryName(category, language)}`,
      items: guidelineItems.map(item => item.trim()).filter(item => item.length > 0)
    }];
  }

  /**
   * Format deliverables for display
   * @param {string} category - Category code
   * @param {string} subcategory - Subcategory code
   * @param {string} language - Language code
   * @returns {Array} Formatted deliverables
   */
  _getCategoryDeliverablesFormatted(category, subcategory, language) {
    const deliverables = this._getCategoryDeliverables(category, subcategory, language);

    if (!deliverables || deliverables.length === 0) {
      return [
        language === 'fr' ? 'Document de conformité' : 'Compliance document',
        language === 'fr' ? 'Rapport de délivrance' : 'Delivery report',
        language === 'fr' ? 'Documentation d\'utilisation' : 'Usage documentation'
      ];
    }

    const delimiter = language === 'fr' ? '-' : '-';
    return deliverables.split(delimiter)
      .map(item => item.trim())
      .filter(item => item.length > 0);
  }

  /**
   * Format contractual considerations for display
   * @param {string} category - Category code
   * @param {string} subcategory - Subcategory code
   * @param {string} language - Language code
   * @returns {Array} Formatted considerations
   */
  _getCategoryContractualConsiderationsFormatted(category, subcategory, language) {
    const considerations = this._getCategoryContractualconsiderations(category, subcategory, language);

    if (!considerations || considerations.length === 0) {
      return [
        (language === 'fr' ? 'Conditions générales' : 'General terms and conditions'),
        (language === 'fr' ? 'Modalités de paiement' : 'Payment terms'),
        (language === 'fr' ? 'Responsabilités des parties' : 'Party responsibilities')
      ];
    }

    // Remove bullet points and format for display
    const delimiter = language === 'fr' ? '-' : '-';
    return considerations.split(delimiter)
      .map(item => item.trim())
      .filter(item => item.length > 0);
  }

  /**
   * Get technical requirements for category
   * @param {string} category - Category code
   * @param {string} subcategory - Subcategory code
   * @param {string} language - Language code
   * @returns {Array} Technical requirements
   */
  _getTechnicalRequirementsFormatted(category, subcategory, language) {
    // Based on the current guidelines in _getCategorySpecificGuidelines
    if (category === 'B') { // Industrial Equipment
      return [
        (language === 'fr' ? 'Spécifications techniques détaillées' : 'Detailed technical specifications'),
        (language === 'fr' ? 'Normes de performance' : 'Performance standards'),
        (language === 'fr' ? 'Critères de conformité' : 'Compliance criteria')
      ];
    }

    if (category === 'C' && subcategory?.startsWith('C06')) { // Lubricants
      return [
        (language === 'fr' ? 'Grades de produits spécifiques' : 'Specific product grades'),
        (language === 'fr' ? 'Conditions de stockage' : 'Storage conditions'),
        (language === 'fr' ? 'Paramètres de qualité' : 'Quality parameters')
      ];
    }

    if (['J', 'K', 'L', 'M'].includes(category)) { // Engineering/Services
      return [
        (language === 'fr' ? 'Qualifications professionnelles' : 'Professional qualifications'),
        (language === 'fr' ? 'Accréditations certifiées' : 'Certified accreditations'),
        (language === 'fr' ? 'Normes de qualité spécialisées' : 'Specialized quality standards')
      ];
    }

    return [
      (language === 'fr' ? 'Spécifications techniques standard' : 'Standard technical specifications'),
      (language === 'fr' ? 'Exigences de qualité générales' : 'General quality requirements')
    ];
  }

  /**
   * Get industry best practices for category
   * @param {string} category - Category code
   * @param {string} subcategory - Subcategory code
   * @param {string} language - Language code
   * @returns {Array} Best practices
   */
  _getCategoryBestPracticesFormatted(category, subcategory, language) {
    const bestPractices = this._getCategoryBestPractices(category, subcategory, language);

    if (!bestPractices || bestPractices.length === 0) {
      return [
        (language === 'fr' ? 'Suivre les meilleures pratiques de l\'industrie' : 'Follow industry best practices'),
        (language === 'fr' ? 'Maintenir la documentation complète' : 'Maintain complete documentation'),
        (language === 'fr' ? 'S\'assurer de la conformité réglementaire' : 'Ensure regulatory compliance')
      ];
    }

    return bestPractices;
  }

  /**
   * Get count of intelligence rules applied
   * @param {string} category - Category code
   * @param {string} subcategory - Subcategory code
   * @returns {number} Rule count
   */
  _getRuleCount(category, subcategory) {
    let count = 1; // Base rules always apply

    if (category === 'B' || category === 'C' || ['J', 'K', 'L', 'M'].includes(category)) {
      count += 3; // Advanced categories have more rules
    }

    if (subcategory && subcategory.startsWith('C06')) { // Lubricants are specialized
      count += 2;
    }

    return count;
  }

  /**
   * Get complexity level of category
   * @param {string} category - Category code
   * @param {string} subcategory - Subcategory code
   * @returns {string} Complexity level
   */
  _getComplexityLevel(category, subcategory) {
    if (['J', 'K', 'L', 'M'].includes(category)) return 'Advanced';
    if (category === 'B' || (category === 'C' && subcategory?.startsWith('C06'))) return 'Intermediate';
    if (category === 'A' || category === 'E') return 'Intermediate';
    return 'Standard';
  }

  /**
   * Get specialization type of category
   * @param {string} category - Category code
   * @param {string} subcategory - Subcategory code
   * @returns {string} Specialization description
   */
  _getSpecializationType(category, subcategory) {
    switch (category) {
      case 'B': return 'Industrial Equipment & Machinery';
      case 'C': return subcategory?.startsWith('C06') ?
        'Industrial Supplies & Lubricants' :
        'Industrial Supplies & Materials';
      case 'A': return 'Energy, Fuel & Fluid Systems';
      case 'E': return 'Real Estate & Facility Management';
      case 'J': return 'Engineering & Consultancy Services';
      case 'K': return 'Construction Management';
      case 'L': return 'Quality Assurance Services';
      case 'M': return 'Project Management Services';
      default: return 'General Procurement';
    }
  }

  /**
   * Get AI priorities for this category
   * @param {string} category - Category code
   * @param {string} subcategory - Subcategory code
   * @param {string} language - Language code
   * @returns {Array} AI focus areas
   */
  _getAIPriorities(category, subcategory, language) {
    const isFrench = language === 'fr';

    if (category === 'B') { // Industrial Equipment
      return [
        (isFrench ? 'Mise en évidence des certifications de sécurité' : 'Emphasize safety certifications'),
        (isFrench ? 'Détails des exigences de maintenance' : 'Details on maintenance requirements'),
        (isFrench ? 'Spécifications techniques précises' : 'Precise technical specifications')
      ];
    }

    if (category === 'C' && subcategory?.startsWith('C06')) { // Lubricants
      return [
        (isFrench ? 'Paramètres de qualité des produits' : 'Product quality parameters'),
        (isFrench ? 'Conditions de stockage appropriées' : 'Appropriate storage conditions'),
        (isFrench ? 'Procédures de formation du personnel' : 'Staff training procedures')
      ];
    }

    if (['J', 'K', 'L', 'M'].includes(category)) { // Engineering/Services
      return [
        (isFrench ? 'Accréditations professionnelles' : 'Professional accreditations'),
        (isFrench ? 'Clauses de performance' : 'Performance clauses'),
        (isFrench ? 'Exigences de conformité réglementaire' : 'Regulatory compliance requirements')
      ];
    }

    return [
      (isFrench ? 'Mise en conformité avec les normes de l\'industrie' : 'Compliance with industry standards'),
      (isFrench ? 'Documentation complète requise' : 'Complete required documentation'),
      (isFrench ? 'Procédures de qualité établies' : 'Established quality procedures')
    ];
  }

  /**
   * Get regulatory focus areas for category
   * @param {string} category - Category code
   * @param {string} subcategory - Subcategory code
   * @param {string} language - Language code
   * @returns {Array} Regulatory considerations
   */
  _getRegulatoryFocus(category, subcategory, language) {
    const isFrench = language === 'fr';

    if (['J', 'K', 'L', 'M'].includes(category)) {
      return [
        (isFrench ? 'Certifications professionnelles' : 'Professional certifications'),
        (isFrench ? 'Normes sectorielles spécialisées' : 'Specialized industry standards'),
        (isFrench ? 'Conformité aux réglementations' : 'Compliance with regulations')
      ];
    }

    if (category === 'A') { // Energy/Fluid
      return [
        (isFrench ? 'Normes environnementales' : 'Environmental standards'),
        (isFrench ? 'Certifications de sécurité' : 'Safety certifications'),
        (isFrench ? 'Conformité réglementaire' : 'Regulatory compliance')
      ];
    }

    if (category === 'E') { // Real Estate
      return [
        (isFrench ? 'Normes du bâtiment' : 'Building standards'),
        (isFrench ? 'Conformité environnementale' : 'Environmental compliance'),
        (isFrench ? 'Réglementations d\'occupation' : 'Occupancy regulations')
      ];
    }

    return [
      (isFrench ? 'Normes de qualité de l\'industrie' : 'Industry quality standards'),
      (isFrench ? 'Exigences de sécurité de base' : 'Basic safety requirements')
    ];
  }

  /**
   * Get category name for display
   * @param {string} category - Category code
   * @param {string} language - Language code
   * @returns {string} Display name
   */
  _getCategoryName(category, language) {
    const categoryNames = {
      'A': language === 'fr' ? 'Énergie & Fluides' : 'Energy & Fluids',
      'B': language === 'fr' ? 'Équipement industriel' : 'Industrial Equipment',
      'C': language === 'fr' ? 'Fournitures industrielles' : 'Industrial Supplies',
      'E': language === 'fr' ? 'Immobilier' : 'Real Estate',
      'J': language === 'fr' ? 'Services d\'ingénierie' : 'Engineering Services',
      'K': language === 'fr' ? 'Gestion de la construction' : 'Construction Management',
      'L': language === 'fr' ? 'Assurance qualité' : 'Quality Assurance',
      'M': language === 'fr' ? 'Gestion de projet' : 'Project Management'
    };

    return categoryNames[category] || (language === 'fr' ? 'Procurement général' : 'General Procurement');
  }

  /**
   * Get subcategory name for display
   * @param {string} subcategory - Subcategory code
   * @param {string} language - Language code
   * @returns {string} Display name
   */
  _getSubcategoryName(subcategory, language) {
    if (!subcategory) return '';

    if (subcategory === 'C06') {
      return language === 'fr' ? 'Lubrifiants' : 'Lubricants';
    }
    if (subcategory.startsWith('B01')) {
      return language === 'fr' ? 'Équipement lourd' : 'Heavy Equipment';
    }

    return subcategory;
  }

  // Helper methods for fallback data
  _getTypicalRequirements(category, subcategory, language) {
    const isFrench = language === 'fr';
    if (category === 'C' && subcategory?.startsWith('C06')) {
      return isFrench ?
        ['Spécifications de lubrifiant', 'Quantités requises', 'Conditions de livraison', 'Certifications de qualité'] :
        ['Lubricant specifications', 'Required quantities', 'Delivery conditions', 'Quality certifications'];
    }
    return isFrench ?
      ['Spécifications techniques', 'Calendrier', 'Budgets', 'Exigences de qualité'] :
      ['Technical specifications', 'Schedule', 'Budget', 'Quality requirements'];
  }

  _getCategoryBestPractices(category, subcategory, language) {
    const practices = [];
    if (category === 'C' && subcategory?.startsWith('C06')) {
      practices.push(
        language === 'fr' ?
        'Suivre les spécifications OEM pour éviter les problèmes de garantie' :
        'Follow OEM specifications to avoid warranty issues'
      );
    }
    if (['J', 'K', 'L', 'M'].includes(category)) {
      practices.push(
        language === 'fr' ?
        'Inclure des clauses de performance avec pénalités/prime' :
        'Include performance clauses with penalties/bonuses'
      );
    }
    practices.push(
      language === 'fr' ?
      'Définir clairement les critères d\'acceptation et les mécanismes d\'approbation' :
      'Clearly define acceptance criteria and approval mechanisms'
    );
    return practices;
  }

  _getCategoryKeywords(category, subcategory, language) {
    if (category === 'C' && subcategory?.startsWith('C06')) {
      return language === 'fr' ?
        ['lubrifiant', 'huile', 'graisse', 'maintenance', 'machine'] :
        ['lubricant', 'oil', 'grease', 'maintenance', 'machinery'];
    }
    return language === 'fr' ?
      ['procurement', 'contrat', 'livrables', 'qualité', 'respect des délais'] :
      ['procurement', 'contract', 'deliverables', 'quality', 'timeline'];
  }

  /**
   * Format additional context information for prompt inclusion
   * @param {Array} referenceUrls - Reference URLs
   * @param {string} projectSpecifications - Project specifications
   * @param {string} complianceRequirements - Compliance requirements
   * @param {string} additionalContext - Additional context
   * @param {Array} referenceDocuments - Uploaded reference documents
   * @param {boolean} isFrench - Whether to use French
   * @returns {string} Formatted additional context
   */
  _formatAdditionalContext(referenceUrls, projectSpecifications, complianceRequirements, additionalContext, referenceDocuments = [], isFrench) {
    const hasAnyContext = 
      (referenceUrls && referenceUrls.length > 0) ||
      (referenceDocuments && referenceDocuments.length > 0) ||
      projectSpecifications ||
      complianceRequirements ||
      additionalContext;

    if (!hasAnyContext) {
      return ''; // Return empty string if no additional context
    }

    let contextSection = isFrench ? 
      `\n${isFrench ? 'CONTEXTE ADDITIONNEL FOURNI PAR L\'UTILISATEUR:' : 'ADDITIONAL CONTEXT PROVIDED BY USER:'}\n` :
      `\nADDITIONAL CONTEXT PROVIDED BY USER:\n`;

    // Include uploaded documents content
    if (referenceDocuments && referenceDocuments.length > 0) {
      contextSection += isFrench ? 
        `\n${isFrench ? 'DOCUMENTS DE RÉFÉRENCE TÉLÉCHARGÉS:' : 'UPLOADED REFERENCE DOCUMENTS:'}\n` :
        `\nUPLOADED REFERENCE DOCUMENTS:\n`;
      
      referenceDocuments.forEach((doc, index) => {
        contextSection += isFrench ?
          `\n${index + 1}. DOCUMENT: ${doc.name} (${doc.source.toUpperCase()})\n` :
          `\n${index + 1}. DOCUMENT: ${doc.name} (${doc.source.toUpperCase()})\n`;
        
        if (doc.summary) {
          contextSection += isFrench ?
            `   RÉSUMÉ: ${doc.summary}\n` :
            `   SUMMARY: ${doc.summary}\n`;
        }
        
        if (doc.extractedText && doc.extractedText.length > 50) {
          // Include key excerpts from document text
          const textPreview = doc.extractedText.substring(0, 2000); // Limit to avoid token overflow
          contextSection += isFrench ?
            `   CONTENU PRINCIPAL:\n   ${textPreview}...\n` :
            `   KEY CONTENT:\n   ${textPreview}...\n`;
        }
        
        contextSection += `\n`;
      });
      
      contextSection += isFrench ?
        `\nIMPORTANT: Utilisez le contenu de ces documents téléchargés comme références principales pour comprendre les spécifications techniques, les standards, les exigences et les détails du projet. Intégrez ces informations dans les sections appropriées du SOW.\n` :
        `\nIMPORTANT: Use the content from these uploaded documents as primary references to understand technical specifications, standards, requirements, and project details. Integrate this information into appropriate SOW sections.\n`;
    }

    if (referenceUrls && referenceUrls.length > 0) {
      contextSection += isFrench ? 
        `\n${isFrench ? 'URLS DE RÉFÉRENCE:' : 'REFERENCE URLS:'}\n` :
        `\nREFERENCE URLS:\n`;
      
      referenceUrls.forEach((url, index) => {
        if (url && url.trim()) {
          contextSection += `${index + 1}. ${url.trim()}\n`;
        }
      });
      
      contextSection += isFrench ?
        `\nIMPORTANT: Utilisez ces URLs comme références pour comprendre les spécifications techniques, les standards, et les exigences mentionnées. Intégrez ces informations dans les sections appropriées du SOW.\n` :
        `\nIMPORTANT: Use these URLs as references to understand technical specifications, standards, and requirements mentioned. Integrate this information into appropriate SOW sections.\n`;
    }

    if (projectSpecifications) {
      contextSection += isFrench ?
        `\n${isFrench ? 'SPÉCIFICATIONS DU PROJET:' : 'PROJECT SPECIFICATIONS:'}\n${projectSpecifications}\n` :
        `\nPROJECT SPECIFICATIONS:\n${projectSpecifications}\n`;
    }

    if (complianceRequirements) {
      contextSection += isFrench ?
        `\n${isFrench ? 'EXIGENCES DE CONFORMITÉ:' : 'COMPLIANCE REQUIREMENTS:'}\n${complianceRequirements}\n` :
        `\nCOMPLIANCE REQUIREMENTS:\n${complianceRequirements}\n`;
    }

    if (additionalContext) {
      contextSection += isFrench ?
        `\n${isFrench ? 'CONTEXTE SUPPLÉMENTAIRE:' : 'ADDITIONAL CONTEXT:'}\n${additionalContext}\n` :
        `\nADDITIONAL CONTEXT:\n${additionalContext}\n`;
    }

    contextSection += isFrench ?
      `\nIMPORTANT: Intégrez TOUTES les informations contextuelles ci-dessus (y compris le contenu des documents téléchargés) dans le contenu SOW généré. Assurez-vous que les spécifications, les exigences de conformité, et le contexte supplémentaire sont reflétés dans les sections appropriées (portée du travail, livrables, conditions contractuelles, etc.).\n` :
      `\nIMPORTANT: Integrate ALL the above contextual information (including uploaded document content) into the generated SOW content. Ensure that specifications, compliance requirements, and additional context are reflected in appropriate sections (scope of work, deliverables, contract terms, etc.).\n`;

    return contextSection;
  }

  _getDefaultCategoryContext(category, subcategory, language) {
    return {
      details: {
        categoryName: category,
        subcategories: []
      },
      requirements: ['General procurement requirements'],
      bestPractices: ['Follow standard procurement practices'],
      keywords: ['procurement', 'contract', 'delivery']
    };
  }

  _getFallbackCategoryDetails(category, language) {
    return {
      categoryName: category,
      subcategories: []
    };
  }
}

// Create singleton instance
const scopeOfWorkGenerationService = new ScopeOfWorkGenerationService();

// Export both the class and the singleton instance
export { ScopeOfWorkGenerationService };
export default scopeOfWorkGenerationService;
