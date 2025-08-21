// Meeting Minutes Form Processing Agent
// Extends the GenericCorrespondenceAgent pattern for form-specific processing
// Processes meeting transcripts/notes into structured meeting minutes forms

class MeetingMinutesFormAgent {
  constructor(config = {}) {
    this.pageId = config.pageId || '00435';
    this.disciplineCode = config.disciplineCode || 'MEETINGS';
    this.userId = config.userId || 'USER_DEFAULT';
    this.apiEndpoint = config.apiEndpoint || '/api/chat/agent/message';
    this.projectName = config.projectName || 'construction project';
    this.projectContext = config.projectContext || 'project meetings and coordination';
    this.organizationId = config.organizationId || '00000000-0000-0000-0000-000000000001';
    
    // Form processing state
    this.state = {
      rawInput: "",
      meetingAnalysis: "",
      extractedData: {},
      templateSchema: null,
      formData: {},
      validationResults: [],
      formInstanceId: null,
      outputFormats: [],
      currentStep: "start",
      processingLogs: []
    };

    // Form-specific workflow steps
    this.workflow = [
      'content_analysis',      // Analyze raw meeting content
      'template_retrieval',    // Get appropriate form template
      'data_extraction',       // Extract structured data from content
      'data_mapping',          // Map extracted data to form fields
      'validation',            // Validate against form schema
      'form_generation',       // Generate completed form
      'storage',               // Store form instance and action items
      'output_formatting'      // Generate output in requested formats
    ];

    this.currentStepIndex = 0;
    this.isProcessing = false;
  }

  // Main processing method for meeting minutes
  async processMeetingContent(meetingContent, options = {}) {
    console.log('🎯 [MeetingMinutesFormAgent] Starting meeting content processing');
    console.log('📝 [MeetingMinutesFormAgent] Content length:', meetingContent.length);
    
    if (this.isProcessing) {
      throw new Error('Agent is already processing a request');
    }

    this.isProcessing = true;
    this.state.rawInput = meetingContent;
    this.currentStepIndex = 0;

    const { onProgress, templateId, outputFormats = ['json', 'html'] } = options;
    
    try {
      // Step 1: Analyze meeting content
      if (onProgress) onProgress(1, 'Analyzing meeting content...', { started: true });
      await this.analyzeMeetingContent();
      if (onProgress) onProgress(1, `Meeting Content Analysis Complete\n\n${this.state.meetingAnalysis}`, { completed: true });
      
      // Step 2: Retrieve form template
      if (onProgress) onProgress(2, 'Retrieving form template...', { started: true });
      await this.retrieveFormTemplate(templateId);
      if (onProgress) onProgress(2, `Form Template Retrieved: ${this.state.templateSchema.name}`, { completed: true });
      
      // Step 3: Extract structured data
      if (onProgress) onProgress(3, 'Extracting structured data...', { started: true });
      await this.extractStructuredData();
      if (onProgress) onProgress(3, `Data Extraction Complete\n\nExtracted: ${Object.keys(this.state.extractedData).length} data elements`, { completed: true });
      
      // Step 4: Map data to form fields
      if (onProgress) onProgress(4, 'Mapping data to form fields...', { started: true });
      await this.mapDataToFormFields();
      if (onProgress) onProgress(4, `Data Mapping Complete\n\nMapped to form structure with ${this.countFormFields()} fields`, { completed: true });
      
      // Step 5: Validate form data
      if (onProgress) onProgress(5, 'Validating form data...', { started: true });
      await this.validateFormData();
      const validationSummary = this.state.validationResults.length === 0 ? 
        'All validations passed' : 
        `${this.state.validationResults.length} validation issues found`;
      if (onProgress) onProgress(5, `Form Validation Complete\n\n${validationSummary}`, { completed: true });
      
      // Step 6: Generate form instance
      if (onProgress) onProgress(6, 'Generating form instance...', { started: true });
      await this.generateFormInstance();
      if (onProgress) onProgress(6, `Form Instance Generated\n\nID: ${this.state.formInstanceId}`, { completed: true });
      
      // Step 7: Store in database
      if (onProgress) onProgress(7, 'Storing form data...', { started: true });
      await this.storeFormInstance();
      if (onProgress) onProgress(7, `Form Data Stored\n\nForm and action items saved to database`, { completed: true });
      
      // Step 8: Generate output formats
      if (onProgress) onProgress(8, 'Generating output formats...', { started: true });
      await this.generateOutputFormats(outputFormats);
      if (onProgress) onProgress(8, `Output Generation Complete\n\nGenerated formats: ${this.state.outputFormats.join(', ')}`, { completed: true });
      
      return this.getProcessingResult();
    } catch (error) {
      console.error('💥 [MeetingMinutesFormAgent] Error processing meeting content:', error);
      this.logProcessingStep('error', 'Processing failed', { error: error.message });
      throw error;
    } finally {
      this.isProcessing = false;
    }
  }

  // Step 1: Analyze meeting content to understand structure and identify key elements
  async analyzeMeetingContent() {
    console.log('📊 [MeetingMinutesFormAgent] Analyzing meeting content...');
    
    const startTime = Date.now();
    try {
      // Enhanced analysis using NLP-style processing
      const analysis = await this.performContentAnalysis(this.state.rawInput);
      
      this.state.meetingAnalysis = analysis;
      this.state.currentStep = 'content_analysis_complete';
      
      this.logProcessingStep('content_analysis', 'Meeting content analyzed', {
        inputLength: this.state.rawInput.length,
        analysisLength: analysis.length,
        processingTime: Date.now() - startTime
      });
      
      console.log('✅ [MeetingMinutesFormAgent] Content analysis complete');
      return analysis;
    } catch (error) {
      this.logProcessingStep('content_analysis', 'Analysis failed', { error: error.message });
      throw error;
    }
  }

  // Enhanced content analysis with pattern recognition
  async performContentAnalysis(content) {
    // Simulate AI analysis - in real implementation, this would call an LLM
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Multi-agent analysis approach inspired by Flowise workflow
    const contractsAnalysis = await this.contractsAssistantAnalysis(content);
    const professionalReview = await this.professionalSafetyReview(content);
    const governanceTemplate = await this.governanceTemplateAnalysis();
    
    const analysis = {
      meetingType: this.identifyMeetingType(content),
      participants: this.extractParticipants(content),
      keyTopics: this.extractKeyTopics(content),
      actionItems: this.extractActionItems(content),
      decisions: this.extractDecisions(content),
      dateTime: this.extractDateTimeInfo(content),
      structure: this.analyzeContentStructure(content),
      contractsContext: contractsAnalysis,
      professionalInsights: professionalReview,
      templateGuidance: governanceTemplate,
      previousMinutesRef: this.findPreviousMinutesReferences(content)
    };
    
    return this.formatAnalysisReport(analysis);
  }

  // Contracts Assistant Analysis - searches for previous minutes context
  async contractsAssistantAnalysis(content) {
    // Simulates: "You are a contracts assistant who is to search for previous minutes 
    // the vector store to find data regarding the {question}."
    
    const contractKeywords = this.extractContractKeywords(content);
    const previousMinutesRefs = this.findPreviousMinutesReferences(content);
    
    return {
      contractReferences: contractKeywords,
      previousMinutes: previousMinutesRefs,
      contextualLinks: this.identifyContextualLinks(content),
      recommendedSearchTerms: this.generateSearchTerms(content)
    };
  }

  // Professional Safety Review
  async professionalSafetyReview(content) {
    // Simulates: "You are an experienced construction safety professional with extensive 
    // experience from having been involved in numerous construction projects. 
    // You are to review the transcript"
    
    const safetyItems = this.extractSafetyItems(content);
    const riskAssessments = this.identifyRiskItems(content);
    const complianceIssues = this.identifyComplianceMatters(content);
    
    return {
      safetyHighlights: safetyItems,
      riskAssessments: riskAssessments,
      complianceMatters: complianceIssues,
      professionalRecommendations: this.generateProfessionalRecommendations(content)
    };
  }

  // Governance Template Analysis
  async governanceTemplateAnalysis() {
    // Simulates: "You are a governance assistant who is to search for a template 
    // in the vector store so as to determine the format and layout to be used 
    // in compiling minutes of meetings."
    
    return {
      templateType: 'Progress Meeting Minutes',
      numberingSystem: '01.001.01', // section.meeting.item format
      requiredSections: [
        { id: '01', name: 'Safety Share', description: 'Safety-related discussions and incidents' },
        { id: '02', name: 'Construction Progress', description: 'Physical work progress updates' },
        { id: '03', name: 'Quality Control', description: 'Quality assurance and control matters' },
        { id: '04', name: 'Commercial', description: 'Financial and commercial discussions' },
        { id: '05', name: 'Planning & Coordination', description: 'Schedule and coordination matters' },
        { id: '06', name: 'Environmental', description: 'Environmental compliance and issues' },
        { id: '07', name: 'General', description: 'Other general matters' }
      ],
      columnHeaders: ['Item No', 'Description', 'Action by', 'Date'],
      itemManagement: 'Items carry forward until closed out'
    };
  }

  // Identify meeting type from content patterns
  identifyMeetingType(content) {
    const lowerContent = content.toLowerCase();
    
    if (lowerContent.includes('standup') || lowerContent.includes('daily meeting') || lowerContent.includes('daily sync')) {
      return 'Daily Standup Meeting';
    }
    if (lowerContent.includes('project status') || lowerContent.includes('status update') || lowerContent.includes('progress review')) {
      return 'Project Status Meeting';
    }
    if (lowerContent.includes('kick off') || lowerContent.includes('kickoff') || lowerContent.includes('project start')) {
      return 'Project Kickoff Meeting';
    }
    if (lowerContent.includes('retrospective') || lowerContent.includes('retro') || lowerContent.includes('lessons learned')) {
      return 'Project Retrospective';
    }
    if (lowerContent.includes('planning') || lowerContent.includes('sprint planning') || lowerContent.includes('iteration planning')) {
      return 'Planning Meeting';
    }
    
    return 'General Project Meeting';
  }

  // Extract participant information using pattern matching
  extractParticipants(content) {
    const participants = [];
    const lines = content.split('\n');
    const sentences = content.split(/[.!?]/);
    
    // Look for common attendee patterns
    const attendeePatterns = [
      /attendees?:?\s*([^\n]+)/i,
      /present:?\s*([^\n]+)/i,
      /participants?:?\s*([^\n]+)/i,
      /meeting participants?:?\s*([^\n]+)/i,
      /with:?\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?(?:\s*,\s*[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)*)/i,
      /([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?(?:\s*,\s*[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)*)\s+(?:were\s+)?present/i
    ];
    
    for (const pattern of attendeePatterns) {
      const match = content.match(pattern);
      if (match && match[1]) {
        const attendeeList = match[1].split(/[,;]/).map(name => name.trim()).filter(name => name.length > 0);
        participants.push(...attendeeList);
        break;
      }
    }
    
    // Look for speaker patterns like "John: said something", "- Jane mentioned", "John said", "Jane mentioned"
    const speakerPatterns = [
      /^[\s]*[-*]?\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s*[:]/gm,
      /([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s+(?:said|mentioned|noted|reported|stated|discussed|explained|asked|suggested|proposed)/gi,
      /([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s+(?:will|can|should|needs?\s+to)/gi,
      /(?:according\s+to|as\s+per)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/gi
    ];
    
    for (const pattern of speakerPatterns) {
      const matches = content.matchAll(pattern);
      for (const match of matches) {
        if (match[1] && match[1].length > 2) {
          participants.push(match[1].trim());
        }
      }
    }
    
    // Look for names in common meeting contexts
    const contextPatterns = [
      /([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s+(?:is|was)\s+(?:responsible|assigned|tasked)/gi,
      /assign(?:ed)?\s+to\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/gi,
      /([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s+(?:to|will)\s+(?:follow\s+up|complete|finish|handle|manage)/gi,
      /by\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/gi
    ];
    
    for (const pattern of contextPatterns) {
      const matches = content.matchAll(pattern);
      for (const match of matches) {
        if (match[1] && match[1].length > 2) {
          participants.push(match[1].trim());
        }
      }
    }
    
    // Remove duplicates and filter out common non-name words
    const commonWords = ['Agenda', 'Action', 'Note', 'Discussion', 'Meeting', 'Project', 'Team', 'Group', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday', 'Today', 'Tomorrow', 'Week', 'Month', 'Year', 'Time', 'Date', 'Next', 'Last', 'This', 'That', 'Those', 'These', 'Everyone', 'Anyone', 'Someone'];
    const uniqueParticipants = [...new Set(participants)]
      .filter(name => {
        const cleanName = name.trim();
        return cleanName.length > 2 && 
               cleanName.length < 50 && 
               !commonWords.includes(cleanName) &&
               /^[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*$/.test(cleanName) &&
               !cleanName.includes('meeting') &&
               !cleanName.includes('project');
      });
    
    return uniqueParticipants.slice(0, 20); // Limit to reasonable number
  }

  // Extract key discussion topics and agenda items
  extractKeyTopics(content) {
    const topics = [];
    const lines = content.split('\n');
    
    // Look for numbered or bulleted agenda items
    for (const line of lines) {
      const trimmedLine = line.trim();
      
      // Match patterns like "1. Topic", "- Topic", "* Topic", "## Topic"
      const topicPatterns = [
        /^\d+\.?\s+(.+)$/,
        /^[-*]\s+(.+)$/,
        /^#{1,3}\s+(.+)$/,
        /^agenda\s*item\s*\d*:?\s*(.+)$/i
      ];
      
      for (const pattern of topicPatterns) {
        const match = trimmedLine.match(pattern);
        if (match && match[1] && match[1].length > 5 && match[1].length < 100) {
          topics.push(match[1].trim());
          break;
        }
      }
    }
    
    // If no structured topics found, extract from content using keyword analysis
    if (topics.length === 0) {
      const sentences = content.split(/[.!?]/).filter(s => s.trim().length > 20);
      const keywordSentences = sentences.filter(sentence => {
        const lower = sentence.toLowerCase();
        return lower.includes('discuss') || lower.includes('review') || lower.includes('plan') || 
               lower.includes('update') || lower.includes('status') || lower.includes('progress');
      });
      
      topics.push(...keywordSentences.slice(0, 5).map(s => s.trim().substring(0, 80) + '...'));
    }
    
    return topics.slice(0, 10); // Limit number of topics
  }

  // Extract action items with assignments and due dates
  extractActionItems(content) {
    const actionItems = [];
    const lines = content.split('\n');
    const sentences = content.split(/[.!?]/).filter(s => s.trim().length > 10);
    let actionCounter = 1;
    
    // Enhanced action item patterns for structured content
    const actionPatterns = [
      /action\s*item\s*\d*:?\s*(.+)$/i,
      /action:?\s*(.+)$/i,
      /todo:?\s*(.+)$/i,
      /\[ \]\s*(.+)$/,
      /^[-*]\s*(.+)\s*-\s*(assign|responsible|due|by)\s*[:=]\s*(.+)$/i,
      /(assign|assigned|responsible|due|action)\s*[:=]\s*(.+)$/i
    ];
    
    // First try to find structured action items
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      for (const pattern of actionPatterns) {
        const match = line.match(pattern);
        if (match && match[1]) {
          const description = match[1].trim();
          
          if (description.length > 5 && description.length < 200) {
            const { cleanDescription, responsiblePerson, dueDate } = this.parseActionItemDetails(
              description, 
              lines.slice(i + 1, i + 3).join(' ')
            );
            
            actionItems.push({
              ref_no: `ACT-MEET-${new Date().getFullYear()}-${actionCounter.toString().padStart(3, '0')}`,
              description: cleanDescription,
              responsible_person: responsiblePerson || 'To be assigned',
              due_date: dueDate || this.getDefaultDueDate(),
              priority: this.inferPriority(cleanDescription),
              status: 'Open',
              notes: ''
            });
            
            actionCounter++;
            break;
          }
        }
      }
    }
    
    // Extract action items from conversational text patterns
    const conversationalActions = this.extractConversationalActions(content);
    actionItems.push(...conversationalActions.map(action => ({
      ref_no: `ACT-MEET-${new Date().getFullYear()}-${actionCounter++}`.padStart(3, '0'),
      description: action.description,
      responsible_person: action.responsiblePerson || 'To be assigned',
      due_date: action.dueDate || this.getDefaultDueDate(),
      priority: this.inferPriority(action.description),
      status: action.status || 'Open',
      notes: action.notes || ''
    })));
    
    // If still no action items found, look for imperative sentences
    if (actionItems.length === 0) {
      const imperativeSentences = sentences.filter(sentence => {
        const lower = sentence.toLowerCase().trim();
        return lower.startsWith('need to') || lower.startsWith('must') || lower.startsWith('should') ||
               lower.startsWith('will') || lower.includes('follow up') || lower.includes('complete');
      });
      
      imperativeSentences.slice(0, 3).forEach((sentence, index) => {
        const { cleanDescription, responsiblePerson, dueDate } = this.parseActionItemDetails(sentence, '');
        
        actionItems.push({
          ref_no: `ACT-MEET-${new Date().getFullYear()}-${(actionCounter + index).toString().padStart(3, '0')}`,
          description: this.summarizeSentence(cleanDescription, 100),
          responsible_person: responsiblePerson || 'To be assigned',
          due_date: dueDate || this.getDefaultDueDate(),
          priority: 'Medium',
          status: 'Open',
          notes: 'Extracted from meeting discussion'
        });
      });
    }
    
    return actionItems;
  }

  // Extract action items from conversational meeting transcripts
  extractConversationalActions(content) {
    const actions = [];
    const sentences = content.split(/[.!?]/).filter(s => s.trim().length > 20);
    
    // Patterns for completion/closure statements - these create closed action items in main section
    const closurePatterns = [
      // "that action is effectively closed", "completion date noted as 1 May 25"
      /(?:action|item|task)\s+(?:is\s+)?(?:effectively\s+)?(?:closed|complete|completed|finished|done).*?(?:completion\s+date|date).*?(\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{2,4})/i,
      // "We'll log this formally with John as the action owner, completion date noted as..."
      /(?:log|record|minute)\s+.*?(?:completion\s+date|date).*?(\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{2,4})/i
    ];
    
    // Patterns for new actions/assignments
    const assignmentPatterns = [
      // "John to complete the safety procedure by 15 May"
      /([A-Z][a-z]+)\s+(?:to|will|should|must)\s+([\w\s]+?)(?:\s+by\s+(\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{2,4}))?/gi,
      // "assign to John", "John is responsible for"
      /(?:assign|assigned|responsible)\s+(?:to\s+)?([A-Z][a-z]+)\s+(?:for\s+)?([\w\s]+?)(?:\s+(?:by|due)\s+(\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{2,4}))?/gi
    ];
    
    // Look for closure/completion statements - these become closed items in main Action Items section
    for (const sentence of sentences) {
      for (const pattern of closurePatterns) {
        const match = sentence.match(pattern);
        if (match) {
          const completionDate = match[1];
          const responsiblePerson = this.extractPersonFromSentence(sentence);
          const coreAction = this.extractCoreAction(sentence);
          
          if (coreAction && completionDate) {
            // Create a closed action item that will appear in the main Action Items section
            actions.push({
              description: coreAction,
              responsiblePerson: responsiblePerson || 'TBD',
              dueDate: this.parseDueDate(completionDate),
              status: 'Closed',
              notes: 'Completed as noted in meeting',
              isClosedItem: true
            });
          }
          break;
        }
      }
    }
    
    // Look for new assignments (these create new open action items)
    for (const pattern of assignmentPatterns) {
      const matches = content.matchAll(pattern);
      for (const match of matches) {
        const [fullMatch, person, task, dueDate] = match;
        
        if (person && task && task.length > 5) {
          // Check if this is actually a closure statement in disguise
          const sentence = fullMatch;
          const isClosureStatement = /(?:closed|complete|completed|finished|done)/i.test(sentence);
          
          if (!isClosureStatement) {
            actions.push({
              description: this.summarizeTask(task),
              responsiblePerson: person,
              dueDate: dueDate ? this.parseDueDate(dueDate) : null,
              status: 'Open',
              notes: '',
              isNewAction: true
            });
          }
        }
      }
    }
    
    return actions;
  }

  // Extract the core action from a verbose sentence
  extractCoreAction(sentence) {
    const lower = sentence.toLowerCase();
    
    // Common action extraction patterns
    if (lower.includes('safety procedure') || lower.includes('health & safety')) {
      return 'Complete health & safety procedure';
    }
    if (lower.includes('training')) {
      return 'Conduct training session';
    }
    if (lower.includes('report') || lower.includes('documentation')) {
      return 'Prepare and submit report';
    }
    if (lower.includes('review') || lower.includes('assessment')) {
      return 'Complete review/assessment';
    }
    if (lower.includes('meeting') || lower.includes('discussion')) {
      return 'Arrange follow-up meeting';
    }
    
    // Extract first meaningful action phrase (max 80 characters)
    const actionKeywords = ['complete', 'finish', 'submit', 'review', 'prepare', 'conduct', 'arrange', 'organize'];
    for (const keyword of actionKeywords) {
      const keywordIndex = lower.indexOf(keyword);
      if (keywordIndex !== -1) {
        // Extract from keyword to end of logical phrase
        let endIndex = sentence.indexOf('.', keywordIndex);
        if (endIndex === -1) endIndex = sentence.indexOf(',', keywordIndex);
        if (endIndex === -1) endIndex = sentence.length;
        
        const extracted = sentence.substring(keywordIndex, endIndex).trim();
        if (extracted.length > 5 && extracted.length <= 80) {
          return this.capitalizeFirst(extracted);
        }
      }
    }
    
    return null;
  }

  // Summarize a task description
  summarizeTask(task) {
    let summary = task.trim();
    
    // Remove person names from the description - names belong only in "Assigned To" column
    const personNamePatterns = [
      /\b[A-Z][a-z]+\s+(?:to|will|should|must)\s+/gi, // "John to complete" -> "complete"
      /\b[A-Z][a-z]+\s+(?:is|was)\s+(?:to|responsible for)\s+/gi, // "John is to complete" -> "complete"
      /(?:assign|assigned)\s+to\s+[A-Z][a-z]+\s+/gi, // "assigned to John" -> ""
      /\b[A-Z][a-z]+\s+(?:handles?|manages?)\s+/gi, // "John handles" -> ""
      /by\s+[A-Z][a-z]+\s*[:,]?\s*/gi // "by John:" -> ""
    ];
    
    for (const pattern of personNamePatterns) {
      summary = summary.replace(pattern, '');
    }
    
    // Remove common filler words and phrases
    const fillerPatterns = [
      /\b(going|gonna|basically|actually|really|very|quite|just|only|maybe|perhaps)\b/gi,
      /\b(you know|I think|I believe|it seems|it appears)\b/gi,
      /\s{2,}/g // multiple spaces
    ];
    
    for (const pattern of fillerPatterns) {
      summary = summary.replace(pattern, ' ');
    }
    
    // Clean up and capitalize
    summary = summary.trim();
    
    // Ensure description starts with a verb if possible
    summary = this.normalizeActionDescription(summary);
    
    // Capitalize first letter and ensure it ends properly
    summary = this.capitalizeFirst(summary);
    
    // Truncate if too long
    if (summary.length > 100) {
      summary = summary.substring(0, 97) + '...';
    }
    
    return summary;
  }

  // Normalize action description to start with appropriate verb
  normalizeActionDescription(description) {
    const lower = description.toLowerCase().trim();
    
    // If description doesn't start with a verb, add appropriate one
    const actionVerbs = ['complete', 'prepare', 'conduct', 'arrange', 'review', 'update', 'create', 'submit'];
    const startsWithVerb = actionVerbs.some(verb => lower.startsWith(verb));
    
    if (!startsWithVerb) {
      // Try to infer appropriate verb based on keywords
      if (lower.includes('training') || lower.includes('session')) {
        return 'Conduct ' + description.toLowerCase();
      } else if (lower.includes('report') || lower.includes('document')) {
        return 'Prepare ' + description.toLowerCase();
      } else if (lower.includes('meeting') || lower.includes('discussion')) {
        return 'Arrange ' + description.toLowerCase();
      } else if (lower.includes('review') || lower.includes('check')) {
        return 'Review ' + description.toLowerCase();
      } else if (lower.includes('safety') || lower.includes('procedure')) {
        return 'Complete ' + description.toLowerCase();
      } else {
        // Default verb
        return 'Complete ' + description.toLowerCase();
      }
    }
    
    return description;
  }

  // Extract person name from sentence
  extractPersonFromSentence(sentence) {
    const personPatterns = [
      /(?:with|assign|owner|responsible)\s+([A-Z][a-z]+)/i,
      /([A-Z][a-z]+)\s+(?:is|was|will be|to be)\s+(?:responsible|assigned|owner)/i,
      /([A-Z][a-z]+)(?:'s|\s+)(?:action|responsibility|task)/i
    ];
    
    for (const pattern of personPatterns) {
      const match = sentence.match(pattern);
      if (match && match[1]) {
        return match[1];
      }
    }
    
    return null;
  }

  // Summarize a sentence to key points
  summarizeSentence(sentence, maxLength = 150) {
    let summary = sentence.trim();
    
    // Remove conversational elements
    const conversationalPatterns = [
      /^(well|so|okay|right|now|excellent|good),?\s*/i,
      /\b(let's|we'll|we will|I think|I believe)\b/gi,
      /\s+(right|okay|good|excellent)\s*[.,]?\s*/gi
    ];
    
    for (const pattern of conversationalPatterns) {
      summary = summary.replace(pattern, ' ');
    }
    
    // Clean up spacing
    summary = summary.replace(/\s{2,}/g, ' ').trim();
    
    // Capitalize first letter
    summary = this.capitalizeFirst(summary);
    
    // Truncate if necessary
    if (summary.length > maxLength) {
      summary = summary.substring(0, maxLength - 3) + '...';
    }
    
    return summary;
  }

  // Capitalize first letter of string
  capitalizeFirst(str) {
    if (!str || str.length === 0) return str;
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  // Parse action item details to extract responsible person and due date
  parseActionItemDetails(description, contextText) {
    let cleanDescription = description;
    let responsiblePerson = null;
    let dueDate = null;
    
    // Extract responsible person patterns
    const personPatterns = [
      /(?:assign|assigned|responsible|by)\s*[:=]\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/i,
      /@([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/,
      /\(([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\)/
    ];
    
    for (const pattern of personPatterns) {
      const match = (description + ' ' + contextText).match(pattern);
      if (match && match[1]) {
        responsiblePerson = match[1].trim();
        // Remove the assignment text from description
        cleanDescription = description.replace(pattern, '').trim();
        break;
      }
    }
    
    // Extract due date patterns
    const datePatterns = [
      /(?:due|by)\s*[:=]?\s*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4})/i,
      /(?:due|by)\s*[:=]?\s*(tomorrow|next week|next month|end of week|eow|end of month|eom)/i,
      /(?:due|by)\s*[:=]?\s*(monday|tuesday|wednesday|thursday|friday|saturday|sunday)/i
    ];
    
    for (const pattern of datePatterns) {
      const match = (description + ' ' + contextText).match(pattern);
      if (match && match[1]) {
        dueDate = this.parseDueDate(match[1].trim());
        cleanDescription = cleanDescription.replace(pattern, '').trim();
        break;
      }
    }
    
    return { cleanDescription, responsiblePerson, dueDate };
  }

  // Parse various due date formats into standard date
  parseDueDate(dateString) {
    const today = new Date();
    const lower = dateString.toLowerCase().trim();
    
    // Handle relative dates
    if (lower === 'tomorrow') {
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      return tomorrow.toISOString().split('T')[0];
    }
    
    if (lower === 'next week' || lower === 'eow' || lower === 'end of week') {
      const nextWeek = new Date(today);
      nextWeek.setDate(today.getDate() + 7);
      return nextWeek.toISOString().split('T')[0];
    }
    
    if (lower === 'next month' || lower === 'eom' || lower === 'end of month') {
      const nextMonth = new Date(today);
      nextMonth.setMonth(today.getMonth() + 1);
      return nextMonth.toISOString().split('T')[0];
    }
    
    // Handle day names (assuming next occurrence)
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayIndex = dayNames.indexOf(lower);
    if (dayIndex !== -1) {
      const daysUntil = (dayIndex - today.getDay() + 7) % 7 || 7;
      const targetDate = new Date(today);
      targetDate.setDate(today.getDate() + daysUntil);
      return targetDate.toISOString().split('T')[0];
    }
    
    // Handle natural language dates like "1 May 25", "15 June 2025", etc.
    const naturalDatePatterns = [
      // "1 May 25" -> May 1, 2025
      /(\d{1,2})\s+(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(\d{2,4})/i,
      // "May 1, 2025"
      /(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(\d{1,2}),?\s+(\d{4})/i,
      // "May 1st, 2025" or "1st May 2025"
      /(\d{1,2})(?:st|nd|rd|th)\s+(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(\d{2,4})/i,
      /(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(\d{1,2})(?:st|nd|rd|th),?\s+(\d{4})/i
    ];
    
    for (const pattern of naturalDatePatterns) {
      const match = dateString.match(pattern);
      if (match) {
        let day, month, year;
        
        if (pattern.source.startsWith('(\\d{1,2})')) {
          // Pattern: "1 May 25" or "1st May 2025"
          day = parseInt(match[1]);
          month = this.parseMonthName(match[2]);
          year = this.parseYear(match[3]);
        } else {
          // Pattern: "May 1, 2025" or "May 1st, 2025"
          month = this.parseMonthName(match[1]);
          day = parseInt(match[2]);
          year = parseInt(match[3]);
        }
        
        if (month !== -1 && day >= 1 && day <= 31) {
          const date = new Date(year, month, day);
          return date.toISOString().split('T')[0];
        }
      }
    }
    
    // Handle explicit dates (MM/DD/YYYY or DD/MM/YYYY or YYYY-MM-DD)
    const datePatterns = [
      /(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/,  // MM/DD/YYYY or DD/MM/YYYY
      /(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/   // YYYY/MM/DD or YYYY-MM-DD
    ];
    
    for (const pattern of datePatterns) {
      const dateMatch = dateString.match(pattern);
      if (dateMatch) {
        const [, part1, part2, part3] = dateMatch;
        
        if (pattern.source.startsWith('(\\d{4})')) {
          // YYYY-MM-DD format
          const date = new Date(parseInt(part1), parseInt(part2) - 1, parseInt(part3));
          return date.toISOString().split('T')[0];
        } else {
          // Assume MM/DD/YYYY format for US dates, but could be made configurable
          const date = new Date(parseInt(part3), parseInt(part1) - 1, parseInt(part2));
          return date.toISOString().split('T')[0];
        }
      }
    }
    
    return null;
  }
  
  // Parse month name to month index (0-based)
  parseMonthName(monthStr) {
    const months = {
      'jan': 0, 'january': 0,
      'feb': 1, 'february': 1,
      'mar': 2, 'march': 2,
      'apr': 3, 'april': 3,
      'may': 4,
      'jun': 5, 'june': 5,
      'jul': 6, 'july': 6,
      'aug': 7, 'august': 7,
      'sep': 8, 'september': 8,
      'oct': 9, 'october': 9,
      'nov': 10, 'november': 10,
      'dec': 11, 'december': 11
    };
    
    return months[monthStr.toLowerCase()] !== undefined ? months[monthStr.toLowerCase()] : -1;
  }
  
  // Parse year and handle 2-digit years
  parseYear(yearStr) {
    const year = parseInt(yearStr);
    
    // Handle 2-digit years (assume 2000-2099)
    if (year < 100) {
      return year < 50 ? 2000 + year : 1900 + year;
    }
    
    return year;
  }

  // Infer priority from action item description
  inferPriority(description) {
    const lower = description.toLowerCase();
    
    if (lower.includes('urgent') || lower.includes('critical') || lower.includes('asap') || lower.includes('immediately')) {
      return 'High';
    }
    
    if (lower.includes('when possible') || lower.includes('low priority') || lower.includes('nice to have')) {
      return 'Low';
    }
    
    return 'Medium';
  }

  // Get default due date (7 days from now)
  getDefaultDueDate() {
    const date = new Date();
    date.setDate(date.getDate() + 7);
    return date.toISOString().split('T')[0];
  }

  // Extract decisions and outcomes
  extractDecisions(content) {
    const decisions = [];
    const lines = content.split('\n');
    
    // Look for decision patterns
    const decisionPatterns = [
      /decision\s*:?\s*(.+)$/i,
      /decided\s*:?\s*(.+)$/i,
      /outcome\s*:?\s*(.+)$/i,
      /resolution\s*:?\s*(.+)$/i,
      /agreed\s*:?\s*(.+)$/i,
      /conclusion\s*:?\s*(.+)$/i
    ];
    
    for (const line of lines) {
      const trimmedLine = line.trim();
      
      for (const pattern of decisionPatterns) {
        const match = trimmedLine.match(pattern);
        if (match && match[1] && match[1].length > 10) {
          decisions.push(match[1].trim());
          break;
        }
      }
    }
    
    return decisions.slice(0, 5);
  }

  // Extract date and time information
  extractDateTimeInfo(content) {
    const dateTimeInfo = {};
    
    // Extract date patterns
    const datePatterns = [
      /(?:date|meeting date|held on):?\s*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4})/i,
      /(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4})/,
      /(january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{1,2},?\s+\d{4}/i
    ];
    
    for (const pattern of datePatterns) {
      const match = content.match(pattern);
      if (match && match[1]) {
        dateTimeInfo.date = match[1];
        break;
      }
    }
    
    // Extract time patterns
    const timePatterns = [
      /(?:time|at):?\s*(\d{1,2}:\d{2}(?:\s*[ap]m)?)/i,
      /(\d{1,2}:\d{2}(?:\s*[ap]m)?)/
    ];
    
    for (const pattern of timePatterns) {
      const match = content.match(pattern);
      if (match && match[1]) {
        dateTimeInfo.time = match[1];
        break;
      }
    }
    
    // If no explicit date found, use today's date
    if (!dateTimeInfo.date) {
      dateTimeInfo.date = new Date().toISOString().split('T')[0];
    }
    
    return dateTimeInfo;
  }

  // Analyze content structure
  analyzeContentStructure(content) {
    const structure = {
      hasHeaders: /^#{1,6}\s/.test(content) || /^[A-Z\s]+:?\s*$/m.test(content),
      hasBulletPoints: /^[\s]*[-*+]\s/.test(content),
      hasNumberedLists: /^\d+\.?\s/.test(content),
      hasActionItems: /action\s*item|todo|action:/i.test(content),
      hasAttendeeList: /attendees?|participants?|present:/i.test(content),
      estimatedStructuredLevel: 'low'
    };
    
    // Calculate structure level
    let structureScore = 0;
    if (structure.hasHeaders) structureScore += 2;
    if (structure.hasBulletPoints) structureScore += 1;
    if (structure.hasNumberedLists) structureScore += 1;
    if (structure.hasActionItems) structureScore += 2;
    if (structure.hasAttendeeList) structureScore += 1;
    
    if (structureScore >= 5) structure.estimatedStructuredLevel = 'high';
    else if (structureScore >= 3) structure.estimatedStructuredLevel = 'medium';
    
    return structure;
  }

  // Format the analysis report
  formatAnalysisReport(analysis) {
    return `**MEETING CONTENT ANALYSIS REPORT**

**Meeting Type:** ${analysis.meetingType}

**Date/Time Information:**
- Date: ${analysis.dateTime.date}
- Time: ${analysis.dateTime.time || 'Not specified'}

**Participants Identified (${analysis.participants.length}):**
${analysis.participants.length > 0 ? analysis.participants.map(p => `- ${p}`).join('\n') : '- No clear participant list found'}

**Key Discussion Topics (${analysis.keyTopics.length}):**
${analysis.keyTopics.length > 0 ? analysis.keyTopics.map((t, i) => `${i + 1}. ${t}`).join('\n') : '- No structured topics identified'}

**Action Items Extracted (${analysis.actionItems.length}):**
${analysis.actionItems.length > 0 ? analysis.actionItems.map(a => `- ${a.description} (${a.responsible_person}, Due: ${a.due_date})`).join('\n') : '- No action items identified'}

**Decisions/Outcomes (${analysis.decisions.length}):**
${analysis.decisions.length > 0 ? analysis.decisions.map(d => `- ${d}`).join('\n') : '- No explicit decisions recorded'}

**Content Structure Analysis:**
- Structured Level: ${analysis.structure.estimatedStructuredLevel}
- Has Headers: ${analysis.structure.hasHeaders ? 'Yes' : 'No'}
- Has Lists: ${analysis.structure.hasBulletPoints || analysis.structure.hasNumberedLists ? 'Yes' : 'No'}
- Has Action Items: ${analysis.structure.hasActionItems ? 'Yes' : 'No'}

**Processing Recommendations:**
${this.generateProcessingRecommendations(analysis)}`;
  }

  // Generate processing recommendations based on analysis
  generateProcessingRecommendations(analysis) {
    const recommendations = [];
    
    if (analysis.structure.estimatedStructuredLevel === 'low') {
      recommendations.push('Content appears unstructured - additional parsing may be required');
    }
    
    if (analysis.participants.length === 0) {
      recommendations.push('No participants clearly identified - manual review of attendee list recommended');
    }
    
    if (analysis.actionItems.length === 0) {
      recommendations.push('No action items found - review content for follow-up tasks');
    }
    
    if (analysis.keyTopics.length === 0) {
      recommendations.push('No clear agenda items identified - may need manual topic extraction');
    }
    
    if (recommendations.length === 0) {
      recommendations.push('Content structure is suitable for automated form generation');
    }
    
    return recommendations.map(r => `• ${r}`).join('\n');
  }

  // Step 2: Retrieve appropriate form template
  async retrieveFormTemplate(templateId = null) {
    console.log('📋 [MeetingMinutesFormAgent] Retrieving form template...');
    
    const startTime = Date.now();
    try {
      // If specific template ID provided, use it; otherwise get default meeting minutes template
      const template = templateId ? 
        await this.getFormTemplateById(templateId) : 
        await this.getDefaultMeetingTemplate();
      
      this.state.templateSchema = template;
      this.state.currentStep = 'template_retrieval_complete';
      
      this.logProcessingStep('template_retrieval', 'Form template retrieved', {
        templateId: template.id,
        templateName: template.name,
        processingTime: Date.now() - startTime
      });
      
      console.log('✅ [MeetingMinutesFormAgent] Template retrieved:', template.name);
      return template;
    } catch (error) {
      this.logProcessingStep('template_retrieval', 'Template retrieval failed', { error: error.message });
      throw error;
    }
  }

  // Get form template by ID (simulate database lookup)
  async getFormTemplateById(templateId) {
    // Simulate database query delay
    await new Promise(resolve => setTimeout(resolve, 200));
    
    // In real implementation, this would query the form_templates table
    return this.getDefaultMeetingTemplate();
  }

  // Get default meeting minutes template
  async getDefaultMeetingTemplate() {
    // Load the template schema we created
    return {
      id: "meeting-minutes-001",
      name: "Project Meeting Minutes",
      description: "Standard template for project meeting minutes with action items tracking",
      version: "1.0",
      category: "meetings",
      organization_id: this.organizationId,
      schema: {
        header: {
          meeting_title: { type: "text", required: true, max_length: 200 },
          meeting_date: { type: "date", required: true, format: "YYYY-MM-DD" },
          meeting_time: { type: "time", required: false, format: "HH:MM" },
          location: { type: "text", required: false, max_length: 100 },
          meeting_ref: { type: "text", required: false, max_length: 50, auto_generate: true }
        },
        attendees: {
          chair_person: { type: "text", required: true, max_length: 100 },
          minute_taker: { type: "text", required: true, max_length: 100 },
          attendees_list: { type: "array", items: { type: "object" } },
          apologies: { type: "array", items: { type: "text" } }
        },
        agenda_items: { type: "array", items: { type: "object" } },
        action_items: { type: "array", items: { type: "object" } },
        next_meeting: {
          date: { type: "date", required: false },
          time: { type: "time", required: false },
          location: { type: "text", required: false },
          key_agenda_items: { type: "array", items: { type: "text" } }
        }
      }
    };
  }

  // Step 3: Extract structured data from analyzed content
  async extractStructuredData() {
    console.log('🔍 [MeetingMinutesFormAgent] Extracting structured data...');
    
    const startTime = Date.now();
    try {
      // Parse the meeting analysis to extract structured data elements
      const analysis = JSON.parse(JSON.stringify(this.state.meetingAnalysis));
      
      // Extract data using the analysis report
      this.state.extractedData = {
        meetingInfo: this.extractMeetingInfo(),
        participants: this.extractParticipantData(),
        agendaItems: this.extractAgendaData(),
        actionItems: this.extractActionData(),
        decisions: this.extractDecisionData(),
        nextMeeting: this.extractNextMeetingData()
      };
      
      this.state.currentStep = 'data_extraction_complete';
      
      this.logProcessingStep('data_extraction', 'Data extraction completed', {
        extractedElements: Object.keys(this.state.extractedData).length,
        processingTime: Date.now() - startTime
      });
      
      console.log('✅ [MeetingMinutesFormAgent] Data extraction complete');
      return this.state.extractedData;
    } catch (error) {
      this.logProcessingStep('data_extraction', 'Data extraction failed', { error: error.message });
      throw error;
    }
  }

  // Extract meeting information from analysis
  extractMeetingInfo() {
    const analysis = this.parseAnalysisReport(this.state.meetingAnalysis);
    return {
      meetingType: analysis.meetingType || 'General Project Meeting',
      meetingDate: analysis.dateTime?.date || new Date().toISOString().split('T')[0],
      meetingTime: analysis.dateTime?.time || null,
      location: this.extractLocationFromContent() || 'Not specified'
    };
  }

  // Extract participant data from analysis
  extractParticipantData() {
    const analysis = this.parseAnalysisReport(this.state.meetingAnalysis);
    const participants = analysis.participants || [];
    
    return {
      chairPerson: participants[0] || 'To be determined',
      minuteTaker: participants[1] || 'To be determined',
      attendeesList: participants.map(name => ({ 
        name, 
        role: 'Participant', 
        organization: this.projectName 
      })),
      apologies: []
    };
  }

  // Extract agenda items from analysis
  extractAgendaData() {
    const analysis = this.parseAnalysisReport(this.state.meetingAnalysis);
    const topics = analysis.keyTopics || [];
    
    return topics.map((topic, index) => ({
      item_no: index + 1,
      description: topic,
      presenter: 'TBD',
      discussion_points: [],
      decisions_made: []
    }));
  }

  // Extract action items from analysis
  extractActionData() {
    const analysis = this.parseAnalysisReport(this.state.meetingAnalysis);
    return analysis.actionItems || [];
  }

  // Extract decision data from analysis
  extractDecisionData() {
    const analysis = this.parseAnalysisReport(this.state.meetingAnalysis);
    return analysis.decisions || [];
  }

  // Extract next meeting data from analysis
  extractNextMeetingData() {
    // Placeholder - in real implementation, this would extract from content
    return {
      date: null,
      time: null,
      location: null,
      key_agenda_items: []
    };
  }

  // Parse the analysis report to extract structured data
  parseAnalysisReport(analysisText) {
    // Simple parsing of the formatted analysis report
    const data = {
      meetingType: null,
      dateTime: {},
      participants: [],
      keyTopics: [],
      actionItems: [],
      decisions: []
    };

    const lines = analysisText.split('\n');
    let currentSection = null;

    for (const line of lines) {
      const trimmedLine = line.trim();
      
      if (trimmedLine.startsWith('**Meeting Type:**')) {
        data.meetingType = trimmedLine.replace('**Meeting Type:**', '').trim();
      } else if (trimmedLine.startsWith('- Date:')) {
        data.dateTime.date = trimmedLine.replace('- Date:', '').trim();
      } else if (trimmedLine.startsWith('- Time:')) {
        data.dateTime.time = trimmedLine.replace('- Time:', '').trim();
      } else if (trimmedLine.startsWith('**Participants Identified')) {
        currentSection = 'participants';
      } else if (trimmedLine.startsWith('**Key Discussion Topics')) {
        currentSection = 'topics';
      } else if (trimmedLine.startsWith('**Action Items Extracted')) {
        currentSection = 'actions';
      } else if (trimmedLine.startsWith('**Decisions/Outcomes')) {
        currentSection = 'decisions';
      } else if (trimmedLine.startsWith('-') && currentSection === 'participants') {
        const participant = trimmedLine.replace('-', '').trim();
        if (participant && !participant.includes('No clear')) {
          data.participants.push(participant);
        }
      } else if (trimmedLine.match(/^\d+\./) && currentSection === 'topics') {
        const topic = trimmedLine.replace(/^\d+\.\s*/, '').trim();
        data.keyTopics.push(topic);
      }
    }

    return data;
  }

  // Extract location information from content
  extractLocationFromContent() {
    const content = this.state.rawInput.toLowerCase();
    
    if (content.includes('teams') || content.includes('zoom') || content.includes('virtual')) {
      return 'Virtual Meeting';
    }
    if (content.includes('conference room') || content.includes('meeting room')) {
      const roomMatch = content.match(/(?:conference room|meeting room)\s*([a-z0-9]+)/i);
      return roomMatch ? `Conference Room ${roomMatch[1]}` : 'Conference Room';
    }
    if (content.includes('site office') || content.includes('project office')) {
      return 'Site Office';
    }
    
    return null;
  }

  // Step 4: Map extracted data to form fields
  async mapDataToFormFields() {
    console.log('🗺️ [MeetingMinutesFormAgent] Mapping data to form fields...');
    
    const startTime = Date.now();
    try {
      const { meetingInfo, participants, agendaItems, actionItems, nextMeeting } = this.state.extractedData;
      
      this.state.formData = {
        header: {
          meeting_title: meetingInfo.meetingType,
          meeting_date: meetingInfo.meetingDate,
          meeting_time: meetingInfo.meetingTime,
          location: meetingInfo.location,
          meeting_ref: this.generateMeetingReference()
        },
        attendees: {
          chair_person: participants.chairPerson,
          minute_taker: participants.minuteTaker,
          attendees_list: participants.attendeesList,
          apologies: participants.apologies
        },
        agenda_items: agendaItems,
        action_items: actionItems,
        next_meeting: nextMeeting
      };
      
      this.state.currentStep = 'data_mapping_complete';
      
      this.logProcessingStep('data_mapping', 'Data mapping completed', {
        formFieldsCount: this.countFormFields(),
        processingTime: Date.now() - startTime
      });
      
      console.log('✅ [MeetingMinutesFormAgent] Data mapping complete');
      return this.state.formData;
    } catch (error) {
      this.logProcessingStep('data_mapping', 'Data mapping failed', { error: error.message });
      throw error;
    }
  }

  // Generate unique meeting reference
  generateMeetingReference() {
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, '0');
    const day = String(new Date().getDate()).padStart(2, '0');
    const timestamp = Date.now().toString().slice(-4);
    return `MEET-${year}-${month}${day}-${timestamp}`;
  }

  // Count total form fields for progress reporting
  countFormFields() {
    let count = 0;
    const countObject = (obj) => {
      for (const value of Object.values(obj)) {
        if (Array.isArray(value)) {
          count += value.length;
        } else if (typeof value === 'object' && value !== null) {
          countObject(value);
        } else {
          count++;
        }
      }
    };
    countObject(this.state.formData);
    return count;
  }

  // Step 5: Validate form data against schema
  async validateFormData() {
    console.log('✅ [MeetingMinutesFormAgent] Validating form data...');
    
    const startTime = Date.now();
    try {
      this.state.validationResults = [];
      
      // Validate header fields
      this.validateSection('header', this.state.formData.header);
      
      // Validate attendees fields
      this.validateSection('attendees', this.state.formData.attendees);
      
      // Validate agenda items
      if (this.state.formData.agenda_items && Array.isArray(this.state.formData.agenda_items)) {
        this.state.formData.agenda_items.forEach((item, index) => {
          this.validateAgendaItem(item, index);
        });
      }
      
      // Validate action items
      if (this.state.formData.action_items && Array.isArray(this.state.formData.action_items)) {
        this.state.formData.action_items.forEach((item, index) => {
          this.validateActionItem(item, index);
        });
      }
      
      // Validate next meeting fields
      this.validateSection('next_meeting', this.state.formData.next_meeting);
      
      this.state.currentStep = 'validation_complete';
      
      this.logProcessingStep('validation', 'Form validation completed', {
        validationIssues: this.state.validationResults.length,
        processingTime: Date.now() - startTime
      });
      
      console.log('✅ [MeetingMinutesFormAgent] Validation complete, issues:', this.state.validationResults.length);
      return this.state.validationResults;
    } catch (error) {
      this.logProcessingStep('validation', 'Form validation failed', { error: error.message });
      throw error;
    }
  }

  // Validate a form section against schema
  validateSection(sectionName, sectionData) {
    const sectionSchema = this.state.templateSchema.schema[sectionName];
    if (!sectionSchema) return;
    
    for (const [fieldName, fieldSchema] of Object.entries(sectionSchema)) {
      const fieldValue = sectionData[fieldName];
      
      // Check required fields
      if (fieldSchema.required && (!fieldValue || (typeof fieldValue === 'string' && fieldValue.trim() === ''))) {
        this.state.validationResults.push({
          section: sectionName,
          field: fieldName,
          issue: 'required_field_missing',
          message: `Required field ${fieldName} is missing`
        });
      }
      
      // Check max length
      if (fieldSchema.max_length && typeof fieldValue === 'string' && fieldValue.length > fieldSchema.max_length) {
        this.state.validationResults.push({
          section: sectionName,
          field: fieldName,
          issue: 'max_length_exceeded',
          message: `Field ${fieldName} exceeds maximum length of ${fieldSchema.max_length}`
        });
      }
      
      // Check date format
      if (fieldSchema.type === 'date' && fieldValue && !this.isValidDate(fieldValue)) {
        this.state.validationResults.push({
          section: sectionName,
          field: fieldName,
          issue: 'invalid_date_format',
          message: `Field ${fieldName} has invalid date format`
        });
      }
      
      // Check time format
      if (fieldSchema.type === 'time' && fieldValue && !this.isValidTime(fieldValue)) {
        this.state.validationResults.push({
          section: sectionName,
          field: fieldName,
          issue: 'invalid_time_format',
          message: `Field ${fieldName} has invalid time format`
        });
      }
    }
  }

  // Validate agenda item
  validateAgendaItem(item, index) {
    if (!item.item_no || typeof item.item_no !== 'number') {
      this.state.validationResults.push({
        section: 'agenda_items',
        field: `item_${index}.item_no`,
        issue: 'invalid_item_number',
        message: `Agenda item ${index + 1} has invalid item number`
      });
    }
    
    if (!item.description || item.description.trim() === '') {
      this.state.validationResults.push({
        section: 'agenda_items',
        field: `item_${index}.description`,
        issue: 'required_field_missing',
        message: `Agenda item ${index + 1} is missing description`
      });
    }
  }

  // Validate action item
  validateActionItem(item, index) {
    if (!item.ref_no || item.ref_no.trim() === '') {
      this.state.validationResults.push({
        section: 'action_items',
        field: `item_${index}.ref_no`,
        issue: 'required_field_missing',
        message: `Action item ${index + 1} is missing reference number`
      });
    }
    
    if (!item.description || item.description.trim() === '') {
      this.state.validationResults.push({
        section: 'action_items',
        field: `item_${index}.description`,
        issue: 'required_field_missing',
        message: `Action item ${index + 1} is missing description`
      });
    }
    
    if (!item.responsible_person || item.responsible_person.trim() === '') {
      this.state.validationResults.push({
        section: 'action_items',
        field: `item_${index}.responsible_person`,
        issue: 'required_field_missing',
        message: `Action item ${index + 1} is missing responsible person`
      });
    }
    
    if (!item.due_date || !this.isValidDate(item.due_date)) {
      this.state.validationResults.push({
        section: 'action_items',
        field: `item_${index}.due_date`,
        issue: 'invalid_due_date',
        message: `Action item ${index + 1} has invalid due date`
      });
    }
  }

  // Check if date is valid
  isValidDate(dateString) {
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date) && dateString.match(/^\d{4}-\d{2}-\d{2}$/);
  }

  // Check if time is valid
  isValidTime(timeString) {
    return timeString.match(/^\d{1,2}:\d{2}(\s*[AP]M)?$/i);
  }

  // Step 6: Generate form instance
  async generateFormInstance() {
    console.log('🏗️ [MeetingMinutesFormAgent] Generating form instance...');
    
    const startTime = Date.now();
    try {
      this.state.formInstanceId = this.generateUniqueId();
      
      // Create complete form instance with metadata
      const formInstance = {
        id: this.state.formInstanceId,
        template_id: this.state.templateSchema.id,
        form_data: this.state.formData,
        status: 'draft',
        metadata: {
          agent_processing: {
            agent_name: 'MeetingMinutesFormAgent',
            processing_version: '1.0',
            analysis_quality: this.assessAnalysisQuality(),
            extraction_confidence: this.calculateExtractionConfidence(),
            validation_status: this.state.validationResults.length === 0 ? 'passed' : 'issues_found'
          },
          source_content: {
            content_length: this.state.rawInput.length,
            structure_level: this.getStructureLevel(),
            processing_time_ms: Date.now() - startTime
          }
        },
        organization_id: this.organizationId,
        created_at: new Date().toISOString(),
        created_by: this.userId
      };
      
      this.state.currentStep = 'form_generation_complete';
      
      this.logProcessingStep('form_generation', 'Form instance generated', {
        formInstanceId: this.state.formInstanceId,
        processingTime: Date.now() - startTime
      });
      
      console.log('✅ [MeetingMinutesFormAgent] Form instance generated:', this.state.formInstanceId);
      return formInstance;
    } catch (error) {
      this.logProcessingStep('form_generation', 'Form generation failed', { error: error.message });
      throw error;
    }
  }

  // Generate unique ID
  generateUniqueId() {
    return 'form_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  // Assess analysis quality
  assessAnalysisQuality() {
    const analysis = this.parseAnalysisReport(this.state.meetingAnalysis);
    
    let score = 0;
    if (analysis.participants.length > 0) score += 25;
    if (analysis.keyTopics.length > 0) score += 25;
    if (analysis.actionItems.length > 0) score += 25;
    if (analysis.dateTime.date) score += 25;
    
    return {
      score: score,
      level: score >= 75 ? 'high' : score >= 50 ? 'medium' : 'low'
    };
  }

  // Calculate extraction confidence
  calculateExtractionConfidence() {
    const totalFields = this.countFormFields();
    const emptyFields = this.countEmptyFields();
    const confidence = Math.max(0, (totalFields - emptyFields) / totalFields);
    
    return {
      percentage: Math.round(confidence * 100),
      level: confidence >= 0.8 ? 'high' : confidence >= 0.6 ? 'medium' : 'low'
    };
  }

  // Count empty fields in form data
  countEmptyFields() {
    let count = 0;
    const checkObject = (obj) => {
      for (const value of Object.values(obj)) {
        if (Array.isArray(value)) {
          if (value.length === 0) count++;
        } else if (typeof value === 'object' && value !== null) {
          checkObject(value);
        } else if (!value || (typeof value === 'string' && value.trim() === '')) {
          count++;
        }
      }
    };
    checkObject(this.state.formData);
    return count;
  }

  // Get structure level from analysis
  getStructureLevel() {
    const analysis = this.parseAnalysisReport(this.state.meetingAnalysis);
    return analysis.structure?.estimatedStructuredLevel || 'low';
  }

  // Step 7: Store form instance in database
  async storeFormInstance() {
    console.log('💾 [MeetingMinutesFormAgent] Storing form instance...');
    
    const startTime = Date.now();
    try {
      // In real implementation, this would save to the database
      // For now, simulate the storage process
      await new Promise(resolve => setTimeout(resolve, 500));
      
      this.state.currentStep = 'storage_complete';
      
      this.logProcessingStep('storage', 'Form instance stored', {
        formInstanceId: this.state.formInstanceId,
        actionItemsCount: this.state.formData.action_items?.length || 0,
        processingTime: Date.now() - startTime
      });
      
      console.log('✅ [MeetingMinutesFormAgent] Form instance stored successfully');
      return { success: true, formInstanceId: this.state.formInstanceId };
    } catch (error) {
      this.logProcessingStep('storage', 'Form storage failed', { error: error.message });
      throw error;
    }
  }

  // Step 8: Generate output formats
  async generateOutputFormats(requestedFormats) {
    console.log('📄 [MeetingMinutesFormAgent] Generating output formats...');
    
    const startTime = Date.now();
    try {
      this.state.outputFormats = [];
      
      for (const format of requestedFormats) {
        if (format === 'json') {
          this.state.outputFormats.push(this.generateJSONOutput());
        } else if (format === 'html') {
          this.state.outputFormats.push(this.generateHTMLOutput());
        } else if (format === 'pdf') {
          this.state.outputFormats.push(this.generatePDFOutput());
        } else if (format === 'docx') {
          this.state.outputFormats.push(this.generateDOCXOutput());
        }
      }
      
      this.state.currentStep = 'output_formatting_complete';
      
      this.logProcessingStep('output_formatting', 'Output formats generated', {
        formatsGenerated: this.state.outputFormats.map(f => f.format),
        processingTime: Date.now() - startTime
      });
      
      console.log('✅ [MeetingMinutesFormAgent] Output formats generated');
      return this.state.outputFormats;
    } catch (error) {
      this.logProcessingStep('output_formatting', 'Output formatting failed', { error: error.message });
      throw error;
    }
  }

  // Generate JSON output
  generateJSONOutput() {
    return {
      format: 'json',
      content: JSON.stringify(this.state.formData, null, 2),
      filename: `meeting-minutes-${this.state.formData.header.meeting_ref}.json`
    };
  }

  // Generate HTML output
  generateHTMLOutput() {
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Meeting Minutes - ${this.state.formData.header.meeting_title}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; }
        .header { border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
        .section { margin-bottom: 30px; }
        .section h2 { color: #333; border-bottom: 1px solid #ccc; padding-bottom: 5px; }
        table { width: 100%; border-collapse: collapse; margin: 10px 0; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
        .action-items .high { background-color: #ffebee; }
        .action-items .medium { background-color: #fff3e0; }
        .action-items .low { background-color: #e8f5e8; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Meeting Minutes</h1>
        <p><strong>Meeting:</strong> ${this.state.formData.header.meeting_title}</p>
        <p><strong>Date:</strong> ${this.state.formData.header.meeting_date}</p>
        <p><strong>Time:</strong> ${this.state.formData.header.meeting_time || 'Not specified'}</p>
        <p><strong>Location:</strong> ${this.state.formData.header.location}</p>
        <p><strong>Reference:</strong> ${this.state.formData.header.meeting_ref}</p>
    </div>

    <div class="section">
        <h2>Attendees</h2>
        <p><strong>Chair Person:</strong> ${this.state.formData.attendees.chair_person}</p>
        <p><strong>Minute Taker:</strong> ${this.state.formData.attendees.minute_taker}</p>
        <h3>Participants</h3>
        <ul>
            ${this.state.formData.attendees.attendees_list.map(a => `<li>${a.name} (${a.role})</li>`).join('')}
        </ul>
        ${this.state.formData.attendees.apologies.length > 0 ? `
        <h3>Apologies</h3>
        <ul>${this.state.formData.attendees.apologies.map(name => `<li>${name}</li>`).join('')}</ul>
        ` : ''}
    </div>

    <div class="section">
        <h2>Agenda Items</h2>
        ${this.state.formData.agenda_items.map(item => `
        <div>
            <h3>${item.item_no}. ${item.description}</h3>
            ${item.presenter ? `<p><strong>Presenter:</strong> ${item.presenter}</p>` : ''}
            ${item.discussion_points.length > 0 ? `
            <h4>Discussion Points:</h4>
            <ul>${item.discussion_points.map(point => `<li>${point}</li>`).join('')}</ul>
            ` : ''}
            ${item.decisions_made.length > 0 ? `
            <h4>Decisions Made:</h4>
            <ul>${item.decisions_made.map(decision => `<li>${decision}</li>`).join('')}</ul>
            ` : ''}
        </div>
        `).join('')}
    </div>

    <div class="section action-items">
        <h2>Action Items</h2>
        <table>
            <thead>
                <tr>
                    <th>Ref No</th>
                    <th>Description</th>
                    <th>Responsible Person</th>
                    <th>Due Date</th>
                    <th>Priority</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
                ${this.state.formData.action_items.map(item => `
                <tr class="${item.priority.toLowerCase()}">
                    <td>${item.ref_no}</td>
                    <td>${item.description}</td>
                    <td>${item.responsible_person}</td>
                    <td>${item.due_date}</td>
                    <td>${item.priority}</td>
                    <td>${item.status}</td>
                </tr>
                `).join('')}
            </tbody>
        </table>
    </div>

    ${this.state.formData.next_meeting.date ? `
    <div class="section">
        <h2>Next Meeting</h2>
        <p><strong>Date:</strong> ${this.state.formData.next_meeting.date}</p>
        <p><strong>Time:</strong> ${this.state.formData.next_meeting.time || 'TBD'}</p>
        <p><strong>Location:</strong> ${this.state.formData.next_meeting.location || 'TBD'}</p>
        ${this.state.formData.next_meeting.key_agenda_items.length > 0 ? `
        <h3>Key Agenda Items:</h3>
        <ul>${this.state.formData.next_meeting.key_agenda_items.map(item => `<li>${item}</li>`).join('')}</ul>
        ` : ''}
    </div>
    ` : ''}
</body>
</html>`;

    return {
      format: 'html',
      content: html,
      filename: `meeting-minutes-${this.state.formData.header.meeting_ref}.html`
    };
  }

  // Generate PDF output (placeholder)
  generatePDFOutput() {
    return {
      format: 'pdf',
      content: 'PDF generation would require additional libraries like jsPDF or puppeteer',
      filename: `meeting-minutes-${this.state.formData.header.meeting_ref}.pdf`
    };
  }

  // Generate DOCX output (placeholder)
  generateDOCXOutput() {
    return {
      format: 'docx',
      content: 'DOCX generation would require additional libraries like docx',
      filename: `meeting-minutes-${this.state.formData.header.meeting_ref}.docx`
    };
  }

  // Get processing result
  getProcessingResult() {
    return {
      success: true,
      formInstanceId: this.state.formInstanceId,
      formData: this.state.formData,
      validationResults: this.state.validationResults,
      outputFormats: this.state.outputFormats,
      metadata: {
        processingSteps: this.workflow.length,
        processingLogs: this.state.processingLogs,
        analysisQuality: this.assessAnalysisQuality(),
        extractionConfidence: this.calculateExtractionConfidence()
      }
    };
  }

  // Log processing step
  logProcessingStep(stepName, description, data = {}) {
    const logEntry = {
      step: stepName,
      description,
      timestamp: new Date().toISOString(),
      data
    };
    
    this.state.processingLogs.push(logEntry);
    console.log(`📝 [MeetingMinutesFormAgent] ${stepName}: ${description}`, data);
  }

  // Get current status
  getStatus() {
    return {
      currentStep: this.state.currentStep,
      isProcessing: this.isProcessing,
      progress: `${this.currentStepIndex}/${this.workflow.length}`,
      state: { ...this.state }
    };
  }

  // Reset agent state
  reset() {
    this.state = {
      rawInput: "",
      meetingAnalysis: "",
      extractedData: {},
      templateSchema: null,
      formData: {},
      validationResults: [],
      formInstanceId: null,
      outputFormats: [],
      currentStep: "start",
      processingLogs: []
    };
    
    this.currentStepIndex = 0;
    this.isProcessing = false;
  }

  // === ENHANCED FLOWISE-INSPIRED HELPER FUNCTIONS ===

  // Extract contract-related keywords for vector search
  extractContractKeywords(content) {
    const contractKeywords = [];
    const lowerContent = content.toLowerCase();
    
    // Contract reference patterns
    const contractPatterns = [
      /contract\s+(?:no\.?|number|ref\.?|reference):?\s*([a-z0-9\-\/]+)/gi,
      /(?:main|sub)\s*contract\s*([a-z0-9\-\/]+)/gi,
      /variation\s+(?:order|no\.?):?\s*([a-z0-9\-\/]+)/gi,
      /(?:po|purchase\s+order):?\s*([a-z0-9\-\/]+)/gi
    ];
    
    for (const pattern of contractPatterns) {
      const matches = content.matchAll(pattern);
      for (const match of matches) {
        if (match[1]) {
          contractKeywords.push(match[1].trim());
        }
      }
    }
    
    // Contract-related terms
    const contractTerms = [
      'contractor', 'subcontractor', 'principal', 'client', 'employer',
      'specifications', 'drawings', 'scope of work', 'sow', 'deliverables',
      'milestone', 'payment', 'invoice', 'variation', 'extension of time',
      'delay', 'penalty', 'bonus', 'retention', 'warranty', 'defects'
    ];
    
    contractTerms.forEach(term => {
      if (lowerContent.includes(term)) {
        contractKeywords.push(term);
      }
    });
    
    return [...new Set(contractKeywords)];
  }

  // Find references to previous minutes
  findPreviousMinutesReferences(content) {
    const references = [];
    
    // Previous meeting patterns
    const meetingPatterns = [
      /previous\s+meeting\s+(?:minutes|mom):?\s*([^\n.]+)/gi,
      /last\s+meeting\s+(?:minutes|mom):?\s*([^\n.]+)/gi,
      /meeting\s+(?:no\.?|number):?\s*(\d+)/gi,
      /minutes?\s+(?:reference|ref\.?|no\.?):?\s*([a-z0-9\-\/]+)/gi,
      /(?:item|action)\s+(?:no\.?|number):?\s*(\d{2}\.\d{3}\.\d{2})/gi
    ];
    
    for (const pattern of meetingPatterns) {
      const matches = content.matchAll(pattern);
      for (const match of matches) {
        if (match[1]) {
          references.push(match[1].trim());
        }
      }
    }
    
    return references;
  }

  // Identify contextual links between current and previous items
  identifyContextualLinks(content) {
    const links = [];
    const lowerContent = content.toLowerCase();
    
    // Link indicators
    const linkIndicators = [
      'follow up', 'follow-up', 'continuing from', 'as discussed',
      'further to', 'in addition to', 'update on', 'progress on',
      'closed out', 'completed', 'resolved', 'outstanding'
    ];
    
    linkIndicators.forEach(indicator => {
      if (lowerContent.includes(indicator)) {
        // Find the sentence containing the indicator
        const sentences = content.split(/[.!?]/).filter(s => s.trim().length > 10);
        const relevantSentences = sentences.filter(sentence => 
          sentence.toLowerCase().includes(indicator)
        );
        
        links.push(...relevantSentences.map(s => ({
          indicator,
          context: s.trim().substring(0, 100) + '...'
        })));
      }
    });
    
    return links.slice(0, 10);
  }

  // Generate search terms for vector database queries
  generateSearchTerms(content) {
    const searchTerms = [];
    
    // Extract key nouns and technical terms
    const technicalTerms = this.extractTechnicalTerms(content);
    const projectPhases = this.extractProjectPhases(content);
    const locations = this.extractLocations(content);
    
    searchTerms.push(...technicalTerms);
    searchTerms.push(...projectPhases);
    searchTerms.push(...locations);
    
    // Add contract keywords
    searchTerms.push(...this.extractContractKeywords(content));
    
    return [...new Set(searchTerms)].slice(0, 20);
  }

  // Extract technical construction terms
  extractTechnicalTerms(content) {
    const terms = [];
    const lowerContent = content.toLowerCase();
    
    const constructionTerms = [
      'excavation', 'foundation', 'concrete', 'steel', 'reinforcement',
      'formwork', 'scaffolding', 'crane', 'piling', 'earthworks',
      'structural', 'mechanical', 'electrical', 'plumbing', 'hvac',
      'roofing', 'cladding', 'windows', 'doors', 'flooring',
      'safety', 'quality', 'testing', 'commissioning', 'handover'
    ];
    
    constructionTerms.forEach(term => {
      if (lowerContent.includes(term)) {
        terms.push(term);
      }
    });
    
    return terms;
  }

  // Extract project phases
  extractProjectPhases(content) {
    const phases = [];
    const lowerContent = content.toLowerCase();
    
    const phaseTerms = [
      'design', 'planning', 'mobilization', 'site establishment',
      'demolition', 'enabling works', 'substructure', 'superstructure',
      'envelope', 'fit-out', 'commissioning', 'testing', 'handover',
      'defects liability', 'warranty', 'maintenance'
    ];
    
    phaseTerms.forEach(phase => {
      if (lowerContent.includes(phase)) {
        phases.push(phase);
      }
    });
    
    return phases;
  }

  // Extract location references
  extractLocations(content) {
    const locations = [];
    
    const locationPatterns = [
      /(?:area|zone|level|floor|block|building|section)\s+([a-z0-9\-]+)/gi,
      /(?:room|space)\s+([a-z0-9\-]+)/gi,
      /level\s+(\d+)/gi
    ];
    
    for (const pattern of locationPatterns) {
      const matches = content.matchAll(pattern);
      for (const match of matches) {
        if (match[1]) {
          locations.push(match[1].trim());
        }
      }
    }
    
    return locations;
  }

  // Extract safety-related items
  extractSafetyItems(content) {
    const safetyItems = [];
    const lines = content.split('\n');
    
    const safetyKeywords = [
      'safety', 'accident', 'incident', 'near miss', 'hazard', 'risk',
      'ppe', 'personal protective equipment', 'helmet', 'harness',
      'safety induction', 'safety briefing', 'safe work method',
      'emergency', 'evacuation', 'first aid', 'injury'
    ];
    
    for (const line of lines) {
      const lowerLine = line.toLowerCase();
      
      for (const keyword of safetyKeywords) {
        if (lowerLine.includes(keyword)) {
          safetyItems.push({
            type: 'safety',
            description: line.trim(),
            keyword: keyword,
            priority: this.assessSafetyPriority(line)
          });
          break;
        }
      }
    }
    
    return safetyItems.slice(0, 10);
  }

  // Assess safety priority
  assessSafetyPriority(text) {
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('accident') || lowerText.includes('injury') || 
        lowerText.includes('serious') || lowerText.includes('critical')) {
      return 'High';
    }
    
    if (lowerText.includes('near miss') || lowerText.includes('hazard') ||
        lowerText.includes('risk')) {
      return 'Medium';
    }
    
    return 'Low';
  }

  // Identify risk items
  identifyRiskItems(content) {
    const riskItems = [];
    const sentences = content.split(/[.!?]/).filter(s => s.trim().length > 20);
    
    const riskIndicators = [
      'risk', 'potential', 'concern', 'issue', 'problem', 'challenge',
      'delay', 'behind schedule', 'over budget', 'quality issue',
      'weather', 'access', 'permit', 'approval', 'coordination'
    ];
    
    for (const sentence of sentences) {
      const lowerSentence = sentence.toLowerCase();
      
      for (const indicator of riskIndicators) {
        if (lowerSentence.includes(indicator)) {
          riskItems.push({
            type: 'risk',
            description: sentence.trim(),
            indicator: indicator,
            likelihood: this.assessRiskLikelihood(sentence),
            impact: this.assessRiskImpact(sentence)
          });
          break;
        }
      }
    }
    
    return riskItems.slice(0, 8);
  }

  // Assess risk likelihood
  assessRiskLikelihood(text) {
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('likely') || lowerText.includes('probable') ||
        lowerText.includes('expected')) {
      return 'High';
    }
    
    if (lowerText.includes('possible') || lowerText.includes('may') ||
        lowerText.includes('could')) {
      return 'Medium';
    }
    
    return 'Low';
  }

  // Assess risk impact
  assessRiskImpact(text) {
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('critical') || lowerText.includes('major') ||
        lowerText.includes('significant') || lowerText.includes('serious')) {
      return 'High';
    }
    
    if (lowerText.includes('moderate') || lowerText.includes('medium') ||
        lowerText.includes('some')) {
      return 'Medium';
    }
    
    return 'Low';
  }

  // Identify compliance matters
  identifyComplianceMatters(content) {
    const complianceItems = [];
    const lowerContent = content.toLowerCase();
    
    const complianceKeywords = [
      'permit', 'approval', 'license', 'certificate', 'inspection',
      'audit', 'compliance', 'regulation', 'code', 'standard',
      'authority', 'council', 'government', 'environmental',
      'building control', 'fire safety', 'health department'
    ];
    
    const sentences = content.split(/[.!?]/).filter(s => s.trim().length > 20);
    
    for (const sentence of sentences) {
      const lowerSentence = sentence.toLowerCase();
      
      for (const keyword of complianceKeywords) {
        if (lowerSentence.includes(keyword)) {
          complianceItems.push({
            type: 'compliance',
            description: sentence.trim(),
            keyword: keyword,
            status: this.assessComplianceStatus(sentence)
          });
          break;
        }
      }
    }
    
    return complianceItems.slice(0, 8);
  }

  // Assess compliance status
  assessComplianceStatus(text) {
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('approved') || lowerText.includes('granted') ||
        lowerText.includes('compliant') || lowerText.includes('passed')) {
      return 'Compliant';
    }
    
    if (lowerText.includes('pending') || lowerText.includes('awaiting') ||
        lowerText.includes('submitted')) {
      return 'Pending';
    }
    
    if (lowerText.includes('rejected') || lowerText.includes('failed') ||
        lowerText.includes('non-compliant')) {
      return 'Non-Compliant';
    }
    
    return 'Unknown';
  }

  // Generate professional recommendations
  generateProfessionalRecommendations(content) {
    const recommendations = [];
    
    // Analyze safety items
    const safetyItems = this.extractSafetyItems(content);
    if (safetyItems.length > 0) {
      const highPrioritySafety = safetyItems.filter(item => item.priority === 'High');
      if (highPrioritySafety.length > 0) {
        recommendations.push({
          category: 'Safety',
          priority: 'High',
          recommendation: 'Immediate attention required for high-priority safety items identified',
          action: 'Conduct safety review meeting within 24 hours'
        });
      }
    }
    
    // Analyze risk items
    const riskItems = this.identifyRiskItems(content);
    if (riskItems.length > 0) {
      const highImpactRisks = riskItems.filter(item => item.impact === 'High');
      if (highImpactRisks.length > 0) {
        recommendations.push({
          category: 'Risk Management',
          priority: 'High',
          recommendation: 'Develop mitigation strategies for high-impact risks',
          action: 'Update project risk register and implement controls'
        });
      }
    }
    
    // Analyze compliance items
    const complianceItems = this.identifyComplianceMatters(content);
    const pendingCompliance = complianceItems.filter(item => item.status === 'Pending');
    if (pendingCompliance.length > 2) {
      recommendations.push({
        category: 'Compliance',
        priority: 'Medium',
        recommendation: 'Multiple compliance items pending - ensure timely follow-up',
        action: 'Assign dedicated resource to track compliance matters'
      });
    }
    
    return recommendations;
  }
}

// Make class available globally for integration
if (typeof window !== 'undefined') {
  window.MeetingMinutesFormAgent = MeetingMinutesFormAgent;
}

// Export for use in other modules (Node.js)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = MeetingMinutesFormAgent;
}

// Note: Removed ES6 export for browser compatibility when loading via script tag
