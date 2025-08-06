// Enhanced test data for email and document management pages
export const emailTestData = [
  // High Priority Emails
  {
    id: 'email-001',
    subject: 'URGENT: Project Kickoff Meeting - Simandou Phase 2',
    sender: 'john.doe@simandou.com',
    recipient: 'user@example.com',
    sentDate: '2025-12-07T09:30:00Z',
    body: 'Please join us for the critical project kickoff meeting tomorrow at 10 AM in Conference Room B. We need to discuss the Phase 2 timeline and resource allocation.',
    status: 'unread',
    priority: 'high',
    threadId: 'thread-001',
    hasAttachments: true,
    isRead: false,
    isFlagged: false,
    attachments: [
      {
        name: 'Project_Charter_Phase2.pdf',
        type: 'pdf',
        size: '2.4 MB'
      },
      {
        name: 'Resource_Allocation_Plan.xlsx',
        type: 'xlsx',
        size: '1.2 MB'
      }
    ],
    aiProcessed: true,
    snippet: 'Critical meeting invitation for Phase 2 project kickoff',
    category: 'project-management',
    labels: ['urgent', 'meeting', 'phase-2']
  },
  {
    id: 'email-002',
    subject: 'Re: URGENT: Project Kickoff Meeting - Simandou Phase 2',
    sender: 'user@example.com',
    recipient: 'john.doe@simandou.com',
    sentDate: '2025-12-07T11:45:00Z',
    body: 'I have a conflict at that time due to the safety inspection. Can we reschedule to 2 PM? I can also join virtually if needed.',
    status: 'sent',
    priority: 'high',
    threadId: 'thread-001',
    hasAttachments: false,
    isRead: true,
    isFlagged: false,
    attachments: [],
    aiProcessed: true,
    snippet: 'Request to reschedule critical meeting',
    category: 'project-management',
    labels: ['response', 'scheduling']
  },
  {
    id: 'email-003',
    subject: 'Contract Draft Review - Construction Services Agreement',
    sender: 'legal@simandou.com',
    recipient: 'user@example.com',
    sentDate: '2025-12-06T14:20:00Z',
    body: 'Please review the attached contract draft for the construction services agreement. We need your technical input on the specifications section. Deadline is EOD Friday.',
    status: 'read',
    priority: 'high',
    threadId: 'thread-002',
    hasAttachments: true,
    isRead: true,
    isFlagged: true,
    attachments: [
      {
        name: 'Construction_Services_Agreement_v3.docx',
        type: 'docx',
        size: '1.8 MB'
      },
      {
        name: 'Technical_Specifications.pdf',
        type: 'pdf',
        size: '3.2 MB'
      }
    ],
    aiProcessed: true,
    snippet: 'Contract draft requiring technical review',
    category: 'legal',
    labels: ['contract', 'review', 'deadline']
  },
  
  // Normal Priority Emails
  {
    id: 'email-004',
    subject: 'Monthly Safety Report - November 2025',
    sender: 'safety.manager@simandou.com',
    recipient: 'user@example.com',
    sentDate: '2025-12-05T16:30:00Z',
    body: 'Please find attached the monthly safety report for November. Overall performance has improved, but we need to address the equipment maintenance issues highlighted in section 3.',
    status: 'read',
    priority: 'normal',
    threadId: 'thread-003',
    hasAttachments: true,
    isRead: true,
    isFlagged: false,
    attachments: [
      {
        name: 'Safety_Report_Nov_2025.pdf',
        type: 'pdf',
        size: '4.1 MB'
      }
    ],
    aiProcessed: true,
    snippet: 'Monthly safety performance report',
    category: 'safety',
    labels: ['monthly-report', 'safety', 'equipment']
  },
  {
    id: 'email-005',
    subject: 'Environmental Compliance Update',
    sender: 'env.consultant@greentech.com',
    recipient: 'user@example.com',
    sentDate: '2025-12-04T10:15:00Z',
    body: 'The environmental monitoring results for Q4 are now available. All parameters are within acceptable limits. The detailed report is attached for your review.',
    status: 'read',
    priority: 'normal',
    threadId: 'thread-004',
    hasAttachments: true,
    isRead: true,
    isFlagged: false,
    attachments: [
      {
        name: 'Environmental_Monitoring_Q4_2025.pdf',
        type: 'pdf',
        size: '5.7 MB'
      },
      {
        name: 'Compliance_Summary.xlsx',
        type: 'xlsx',
        size: '892 KB'
      }
    ],
    aiProcessed: true,
    snippet: 'Q4 environmental monitoring results',
    category: 'environmental',
    labels: ['compliance', 'quarterly', 'monitoring']
  },
  {
    id: 'email-006',
    subject: 'Training Schedule - Heavy Equipment Operators',
    sender: 'training@simandou.com',
    recipient: 'user@example.com',
    sentDate: '2025-12-03T13:45:00Z',
    body: 'The training schedule for heavy equipment operators has been finalized. Please review and confirm the participants from your team by Wednesday.',
    status: 'unread',
    priority: 'normal',
    threadId: 'thread-005',
    hasAttachments: true,
    isRead: false,
    isFlagged: false,
    attachments: [
      {
        name: 'Training_Schedule_Dec_2025.pdf',
        type: 'pdf',
        size: '1.1 MB'
      }
    ],
    aiProcessed: true,
    snippet: 'Heavy equipment operator training schedule',
    category: 'training',
    labels: ['training', 'heavy-equipment', 'schedule']
  },
  
  // Low Priority Emails
  {
    id: 'email-007',
    subject: 'IT System Maintenance Window - Weekend',
    sender: 'it.support@simandou.com',
    recipient: 'user@example.com',
    sentDate: '2025-12-02T17:00:00Z',
    body: 'Scheduled maintenance window for IT systems this weekend from Saturday 6 PM to Sunday 6 AM. Some services may be temporarily unavailable.',
    status: 'read',
    priority: 'low',
    threadId: 'thread-006',
    hasAttachments: false,
    isRead: true,
    isFlagged: false,
    attachments: [],
    aiProcessed: true,
    snippet: 'Weekend IT maintenance notification',
    category: 'it',
    labels: ['maintenance', 'weekend', 'notification']
  },
  {
    id: 'email-008',
    subject: 'Team Building Event - December 15th',
    sender: 'hr@simandou.com',
    recipient: 'user@example.com',
    sentDate: '2025-12-01T12:30:00Z',
    body: 'Join us for the annual team building event on December 15th at the community center. Activities include team challenges and a BBQ lunch.',
    status: 'read',
    priority: 'low',
    threadId: 'thread-007',
    hasAttachments: true,
    isRead: true,
    isFlagged: false,
    attachments: [
      {
        name: 'Team_Building_Agenda.pdf',
        type: 'pdf',
        size: '756 KB'
      }
    ],
    aiProcessed: true,
    snippet: 'Annual team building event invitation',
    category: 'hr',
    labels: ['team-building', 'event', 'social']
  },
  
  // Thread Conversations
  {
    id: 'email-009',
    subject: 'Re: Contract Draft Review - Construction Services Agreement',
    sender: 'user@example.com',
    recipient: 'legal@simandou.com',
    sentDate: '2025-12-06T18:30:00Z',
    body: 'I have reviewed the contract draft. The technical specifications look good, but I suggest revising clause 4.2 regarding equipment maintenance responsibilities.',
    status: 'sent',
    priority: 'high',
    threadId: 'thread-002',
    hasAttachments: true,
    isRead: true,
    isFlagged: true,
    attachments: [
      {
        name: 'Contract_Review_Comments.docx',
        type: 'docx',
        size: '245 KB'
      }
    ],
    aiProcessed: true,
    snippet: 'Contract review feedback with suggested revisions',
    category: 'legal',
    labels: ['contract', 'feedback', 'revisions']
  },
  {
    id: 'email-010',
    subject: 'Procurement Request - Mining Equipment',
    sender: 'procurement@simandou.com',
    recipient: 'user@example.com',
    sentDate: '2025-11-30T14:20:00Z',
    body: 'We need your technical approval for the mining equipment procurement request. The specifications and vendor proposals are attached.',
    status: 'archived',
    priority: 'normal',
    threadId: 'thread-008',
    hasAttachments: true,
    isRead: true,
    isFlagged: false,
    attachments: [
      {
        name: 'Equipment_Specifications.pdf',
        type: 'pdf',
        size: '3.8 MB'
      },
      {
        name: 'Vendor_Proposals.zip',
        type: 'zip',
        size: '12.4 MB'
      }
    ],
    aiProcessed: true,
    snippet: 'Mining equipment procurement approval request',
    category: 'procurement',
    labels: ['procurement', 'equipment', 'approval']
  },
  
  // Spam/Junk Examples
  {
    id: 'email-011',
    subject: 'SPAM: Amazing Investment Opportunity!!!',
    sender: 'noreply@suspicious.com',
    recipient: 'user@example.com',
    sentDate: '2025-12-07T03:22:00Z',
    body: 'Make millions with this amazing investment opportunity! Click here now!',
    status: 'spam',
    priority: 'low',
    threadId: 'thread-009',
    hasAttachments: false,
    isRead: false,
    isFlagged: false,
    attachments: [],
    aiProcessed: false,
    snippet: 'Suspicious investment spam email',
    category: 'spam',
    labels: ['spam', 'suspicious', 'investment']
  },
  
  // AI-Enhanced Emails
  {
    id: 'email-012',
    subject: 'AI Summary: Weekly Project Status Reports',
    sender: 'ai.assistant@simandou.com',
    recipient: 'user@example.com',
    sentDate: '2025-12-07T08:00:00Z',
    body: 'AI-generated summary of this week\'s project status reports. Key highlights: Phase 1 is 85% complete, Phase 2 planning is on track, and safety metrics have improved by 12%.',
    status: 'unread',
    priority: 'normal',
    threadId: 'thread-010',
    hasAttachments: true,
    isRead: false,
    isFlagged: false,
    attachments: [
      {
        name: 'AI_Weekly_Summary.pdf',
        type: 'pdf',
        size: '1.5 MB'
      }
    ],
    aiProcessed: true,
    snippet: 'AI-generated weekly project summary',
    category: 'ai-generated',
    labels: ['ai-summary', 'weekly', 'project-status']
  }
];

export const documentTestData = [
  // Project Documents
  {
    id: 'doc-001',
    title: 'Project Charter - Simandou Mining Operations Phase 2',
    type: 'project-document',
    status: 'approved',
    lastModified: '2025-12-06',
    author: 'John Doe',
    department: 'contracts',
    fileType: 'PDF',
    size: '2.4 MB',
    description: 'Comprehensive project charter outlining scope, objectives, and deliverables for the Simandou mining project Phase 2',
    version: '2.1',
    aiProcessed: true,
    tags: ['project-management', 'charter', 'mining', 'simandou', 'phase-2'],
    documentNumber: 'SIM-PM-001-v2.1',
    classification: 'internal',
    expiryDate: '2026-12-06'
  },
  {
    id: 'doc-002',
    title: 'Construction Services Agreement - Phase 1 Infrastructure',
    type: 'legal-document',
    status: 'review',
    lastModified: '2025-12-07',
    author: 'Legal Team',
    department: 'contracts',
    fileType: 'DOCX',
    size: '1.8 MB',
    description: 'Draft agreement for construction services covering Phase 1 infrastructure development including roads, utilities, and site preparation',
    version: '3.2',
    aiProcessed: true,
    tags: ['legal', 'contract', 'construction', 'phase-1', 'infrastructure'],
    documentNumber: 'SIM-LEG-002-v3.2',
    classification: 'confidential',
    expiryDate: null
  },
  {
    id: 'doc-003',
    title: 'Monthly Site Inspection Report - December 2025',
    type: 'inspection-report',
    status: 'draft',
    lastModified: '2025-12-07',
    author: 'Site Engineer',
    department: 'construction',
    fileType: 'PDF',
    size: '3.2 MB',
    description: 'Comprehensive site inspection findings including safety assessments, progress updates, and equipment status',
    version: '1.0',
    aiProcessed: true,
    tags: ['inspection', 'safety', 'monthly-report', 'construction', 'equipment'],
    documentNumber: 'SIM-INS-003-v1.0',
    classification: 'internal',
    expiryDate: null
  },
  {
    id: 'doc-004',
    title: 'Environmental Impact Assessment - Updated Mitigation Measures',
    type: 'environmental-document',
    status: 'approved',
    lastModified: '2025-11-28',
    author: 'Environmental Consultant',
    department: 'engineering',
    fileType: 'PDF',
    size: '5.7 MB',
    description: 'Updated environmental impact assessment including enhanced mitigation measures and comprehensive monitoring protocols',
    version: '4.2',
    aiProcessed: true,
    tags: ['environmental', 'impact-assessment', 'compliance', 'monitoring', 'mitigation'],
    documentNumber: 'SIM-ENV-004-v4.2',
    classification: 'public',
    expiryDate: '2027-11-28'
  },
  {
    id: 'doc-005',
    title: 'Financial Quarterly Report Q4 2025',
    type: 'financial-report',
    status: 'approved',
    lastModified: '2025-12-01',
    author: 'Finance Director',
    department: 'finance',
    fileType: 'XLSX',
    size: '892 KB',
    description: 'Quarterly financial performance report including budget analysis, cost forecasts, and revenue projections',
    version: '1.0',
    aiProcessed: true,
    tags: ['finance', 'quarterly', 'budget', 'performance', 'revenue'],
    documentNumber: 'SIM-FIN-005-v1.0',
    classification: 'confidential',
    expiryDate: null
  },
  
  // Safety Documents
  {
    id: 'doc-006',
    title: 'Safety Training Manual - Heavy Equipment Operations',
    type: 'training-document',
    status: 'approved',
    lastModified: '2025-11-15',
    author: 'Safety Manager',
    department: 'safety',
    fileType: 'PDF',
    size: '4.1 MB',
    description: 'Comprehensive safety training manual for heavy equipment operators including emergency procedures and maintenance protocols',
    version: '2.3',
    aiProcessed: true,
    tags: ['safety', 'training', 'heavy-equipment', 'manual', 'emergency'],
    documentNumber: 'SIM-SAF-006-v2.3',
    classification: 'internal',
    expiryDate: '2026-11-15'
  },
  {
    id: 'doc-007',
    title: 'Emergency Response Procedures - Site Evacuation',
    type: 'procedure-document',
    status: 'approved',
    lastModified: '2025-10-20',
    author: 'Emergency Coordinator',
    department: 'safety',
    fileType: 'PDF',
    size: '1.9 MB',
    description: 'Detailed emergency response procedures for site evacuation including assembly points and communication protocols',
    version: '1.5',
    aiProcessed: true,
    tags: ['emergency', 'evacuation', 'procedures', 'safety', 'communication'],
    documentNumber: 'SIM-EMR-007-v1.5',
    classification: 'internal',
    expiryDate: '2026-10-20'
  },
  
  // Procurement Documents
  {
    id: 'doc-008',
    title: 'Procurement Strategy Document - Equipment Acquisition',
    type: 'strategy-document',
    status: 'review',
    lastModified: '2025-12-02',
    author: 'Procurement Manager',
    department: 'procurement',
    fileType: 'DOCX',
    size: '1.2 MB',
    description: 'Strategic procurement plan for equipment and services acquisition including vendor evaluation criteria',
    version: '1.5',
    aiProcessed: true,
    tags: ['procurement', 'strategy', 'equipment', 'services', 'vendor'],
    documentNumber: 'SIM-PRO-008-v1.5',
    classification: 'confidential',
    expiryDate: null
  },
  {
    id: 'doc-009',
    title: 'Vendor Qualification Standards',
    type: 'standard-document',
    status: 'approved',
    lastModified: '2025-09-10',
    author: 'Procurement Team',
    department: 'procurement',
    fileType: 'PDF',
    size: '2.1 MB',
    description: 'Comprehensive vendor qualification standards including technical, financial, and safety requirements',
    version: '3.0',
    aiProcessed: true,
    tags: ['vendor', 'qualification', 'standards', 'requirements', 'procurement'],
    documentNumber: 'SIM-VEN-009-v3.0',
    classification: 'internal',
    expiryDate: '2026-09-10'
  },
  
  // Quality Documents
  {
    id: 'doc-010',
    title: 'Quality Assurance Procedures Manual',
    type: 'procedure-document',
    status: 'approved',
    lastModified: '2025-11-20',
    author: 'QA Manager',
    department: 'quality',
    fileType: 'PDF',
    size: '2.8 MB',
    description: 'Standard operating procedures for quality assurance and control processes including testing protocols',
    version: '3.1',
    aiProcessed: true,
    tags: ['quality', 'procedures', 'standards', 'control', 'testing'],
    documentNumber: 'SIM-QUA-010-v3.1',
    classification: 'internal',
    expiryDate: '2026-11-20'
  },
  {
    id: 'doc-011',
    title: 'Material Testing Specifications',
    type: 'specification-document',
    status: 'approved',
    lastModified: '2025-08-15',
    author: 'Quality Engineer',
    department: 'quality',
    fileType: 'PDF',
    size: '3.4 MB',
    description: 'Detailed specifications for material testing including concrete, steel, and aggregate quality requirements',
    version: '2.0',
    aiProcessed: true,
    tags: ['material', 'testing', 'specifications', 'concrete', 'steel'],
    documentNumber: 'SIM-MAT-011-v2.0',
    classification: 'internal',
    expiryDate: '2027-08-15'
  },
  
  // IT Documents
  {
    id: 'doc-012',
    title: 'IT Infrastructure Specification - Network Upgrade',
    type: 'technical-specification',
    status: 'draft',
    lastModified: '2025-12-05',
    author: 'IT Manager',
    department: 'it',
    fileType: 'DOCX',
    size: '1.6 MB',
    description: 'Technical specifications for IT infrastructure upgrade including network architecture and security requirements',
    version: '0.8',
    aiProcessed: true,
    tags: ['it', 'infrastructure', 'specification', 'upgrade', 'network'],
    documentNumber: 'SIM-IT-012-v0.8',
    classification: 'confidential',
    expiryDate: null
  },
  {
    id: 'doc-013',
    title: 'Cybersecurity Policy and Procedures',
    type: 'policy-document',
    status: 'approved',
    lastModified: '2025-10-01',
    author: 'IT Security Officer',
    department: 'it',
    fileType: 'PDF',
    size: '2.2 MB',
    description: 'Comprehensive cybersecurity policy including access controls, incident response, and data protection measures',
    version: '1.2',
    aiProcessed: true,
    tags: ['cybersecurity', 'policy', 'access-control', 'incident-response', 'data-protection'],
    documentNumber: 'SIM-CYB-013-v1.2',
    classification: 'confidential',
    expiryDate: '2026-10-01'
  },
  
  // HR Documents
  {
    id: 'doc-014',
    title: 'HR Policy Manual - Updated 2025',
    type: 'policy-document',
    status: 'approved',
    lastModified: '2025-10-30',
    author: 'HR Director',
    department: 'hr',
    fileType: 'PDF',
    size: '3.5 MB',
    description: 'Updated human resources policy manual including new remote work guidelines and performance management procedures',
    version: '5.0',
    aiProcessed: true,
    tags: ['hr', 'policy', 'manual', 'remote-work', 'performance'],
    documentNumber: 'SIM-HR-014-v5.0',
    classification: 'internal',
    expiryDate: '2026-10-30'
  },
  {
    id: 'doc-015',
    title: 'Employee Handbook - Code of Conduct',
    type: 'handbook-document',
    status: 'approved',
    lastModified: '2025-09-01',
    author: 'HR Team',
    department: 'hr',
    fileType: 'PDF',
    size: '1.8 MB',
    description: 'Employee handbook covering code of conduct, ethics, and workplace behavior expectations',
    version: '2.1',
    aiProcessed: true,
    tags: ['employee', 'handbook', 'code-of-conduct', 'ethics', 'behavior'],
    documentNumber: 'SIM-EMP-015-v2.1',
    classification: 'internal',
    expiryDate: '2026-09-01'
  },
  
  // Engineering Documents
  {
    id: 'doc-016',
    title: 'Engineering Design Standards - Mining Operations',
    type: 'standard-document',
    status: 'approved',
    lastModified: '2025-11-10',
    author: 'Chief Engineer',
    department: 'engineering',
    fileType: 'PDF',
    size: '6.2 MB',
    description: 'Comprehensive engineering design standards and best practices for mining operations including structural and mechanical specifications',
    version: '2.0',
    aiProcessed: true,
    tags: ['engineering', 'standards', 'design', 'best-practices', 'mining'],
    documentNumber: 'SIM-ENG-016-v2.0',
    classification: 'internal',
    expiryDate: '2027-11-10'
  },
  {
    id: 'doc-017',
    title: 'Geotechnical Survey Report - Phase 2 Area',
    type: 'survey-report',
    status: 'approved',
    lastModified: '2025-07-22',
    author: 'Geotechnical Engineer',
    department: 'engineering',
    fileType: 'PDF',
    size: '8.1 MB',
    description: 'Comprehensive geotechnical survey report for Phase 2 development area including soil analysis and foundation recommendations',
    version: '1.0',
    aiProcessed: true,
    tags: ['geotechnical', 'survey', 'soil-analysis', 'foundation', 'phase-2'],
    documentNumber: 'SIM-GEO-017-v1.0',
    classification: 'internal',
    expiryDate: null
  },
  
  // Archived/Superseded Documents
  {
    id: 'doc-018',
    title: 'Contractor Performance Evaluation - Q3 2025',
    type: 'evaluation-document',
    status: 'superseded',
    lastModified: '2025-09-15',
    author: 'Project Manager',
    department: 'contracts',
    fileType: 'XLSX',
    size: '756 KB',
    description: 'Performance evaluation report for main construction contractors covering Q3 2025 activities',
    version: '1.2',
    aiProcessed: true,
    tags: ['contractor', 'performance', 'evaluation', 'construction', 'q3'],
    documentNumber: 'SIM-CON-018-v1.2',
    classification: 'internal',
    expiryDate: null
  },
  {
    id: 'doc-019',
    title: 'Old Safety Procedures Manual',
    type: 'procedure-document',
    status: 'archived',
    lastModified: '2024-12-01',
    author: 'Former Safety Manager',
    department: 'safety',
    fileType: 'PDF',
    size: '2.1 MB',
    description: 'Previous version of safety procedures manual - superseded by current version',
    version: '1.8',
    aiProcessed: false,
    tags: ['safety', 'procedures', 'archived', 'superseded'],
    documentNumber: 'SIM-SAF-019-v1.8',
    classification: 'internal',
    expiryDate: '2025-12-01'
  },
  
  // Recent Documents
  {
    id: 'doc-020',
    title: 'Weekly Progress Report - Week 49, 2025',
    type: 'progress-report',
    status: 'draft',
    lastModified: '2025-12-07',
    author: 'Project Coordinator',
    department: 'construction',
    fileType: 'DOCX',
    size: '1.1 MB',
    description: 'Weekly progress report covering construction activities, milestones achieved, and upcoming tasks',
    version: '1.0',
    aiProcessed: true,
    tags: ['weekly', 'progress', 'construction', 'milestones', 'tasks'],
    documentNumber: 'SIM-WPR-020-v1.0',
    classification: 'internal',
    expiryDate: null
  },
  
  // AI-Generated Documents
  {
    id: 'doc-021',
    title: 'AI-Generated Risk Assessment Summary',
    type: 'ai-document',
    status: 'review',
    lastModified: '2025-12-06',
    author: 'AI Risk Analyzer',
    department: 'engineering',
    fileType: 'PDF',
    size: '1.4 MB',
    description: 'AI-generated risk assessment summary based on analysis of project data and historical patterns',
    version: '1.0',
    aiProcessed: true,
    tags: ['ai-generated', 'risk-assessment', 'analysis', 'patterns'],
    documentNumber: 'SIM-AI-021-v1.0',
    classification: 'internal',
    expiryDate: null
  },
  
  // Large Documents for Testing
  {
    id: 'doc-022',
    title: 'Complete Technical Drawings Package - Phase 1',
    type: 'drawing-package',
    status: 'approved',
    lastModified: '2025-11-05',
    author: 'Design Team',
    department: 'engineering',
    fileType: 'ZIP',
    size: '45.2 MB',
    description: 'Complete package of technical drawings for Phase 1 construction including architectural, structural, and MEP drawings',
    version: '3.5',
    aiProcessed: true,
    tags: ['drawings', 'technical', 'phase-1', 'architectural', 'structural'],
    documentNumber: 'SIM-DWG-022-v3.5',
    classification: 'confidential',
    expiryDate: null
  },
  
  // Multi-language Documents
  {
    id: 'doc-023',
    title: 'Safety Guidelines - English/French Version',
    type: 'guideline-document',
    status: 'approved',
    lastModified: '2025-10-15',
    author: 'Safety Team',
    department: 'safety',
    fileType: 'PDF',
    size: '3.8 MB',
    description: 'Bilingual safety guidelines document in English and French for international workforce',
    version: '1.3',
    aiProcessed: true,
    tags: ['safety', 'guidelines', 'bilingual', 'english', 'french'],
    documentNumber: 'SIM-SAF-023-v1.3',
    classification: 'internal',
    expiryDate: '2026-10-15'
  },
  
  // External Documents
  {
    id: 'doc-024',
    title: 'Government Permit - Mining License Extension',
    type: 'permit-document',
    status: 'approved',
    lastModified: '2025-11-01',
    author: 'Government Authority',
    department: 'legal',
    fileType: 'PDF',
    size: '2.9 MB',
    description: 'Official government permit for mining license extension including environmental compliance requirements',
    version: '1.0',
    aiProcessed: true,
    tags: ['government', 'permit', 'mining', 'license', 'compliance'],
    documentNumber: 'GOV-PER-024-v1.0',
    classification: 'public',
    expiryDate: '2030-11-01'
  }
];

// Combined test data for pages that need both email and document data
export const combinedTestData = {
  emails: emailTestData,
  documents: documentTestData
};
