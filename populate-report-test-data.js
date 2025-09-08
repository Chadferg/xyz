// SIMPLE TEMPLATE DATA FOR DEVELOPMENT TESTING
// This file contains the governance template comprehensive data for testing
//
// USE THE SQL FILE: test-report-filtering.sql FOR DATABASE INSERTION
// This JavaScript file is for reference and can be used programmatically

const testData = [
  // ============================================================================
  // COMPREHENSIVE GOVERNANCE TEMPLATE LIBRARY FOR 15 MAJOR DISCIPLINES
  // ============================================================================

  // SAFETY DISCIPLINE TEMPLATES (3 templates)
  {
    name: 'Safety Inspection Checklist',
    description: 'Comprehensive checklist for conducting workplace safety inspections before, during and after construction activities',
    category: 'forms',
    disciplines: ['safety', 'compliance', 'construction'],
    template_type: 'form',
    status: 'active',
    usage_count: 18
  },
  {
    name: 'Incident Investigation Report',
    description: 'Structured report template for investigating workplace accidents and incidents with root cause analysis',
    category: 'reports',
    disciplines: ['safety', 'compliance', 'reporting', 'investigation'],
    template_type: 'report',
    status: 'active',
    usage_count: 12
  },
  {
    name: 'Personal Protective Equipment Assessment',
    description: 'Assessment form for PPE condition, fit, training compliance, and equipment expiration tracking',
    category: 'forms',
    disciplines: ['safety', 'compliance', 'training'],
    template_type: 'form',
    status: 'active',
    usage_count: 9
  },

  // HUMAN RESOURCES DISCIPLINE TEMPLATES (3 templates)
  {
    name: 'Employee Performance Review Form',
    description: 'Comprehensive annual performance evaluation and goal-setting template with competency assessment',
    category: 'forms',
    disciplines: ['hr', 'human-resources', 'performance-management'],
    template_type: 'form',
    status: 'active',
    usage_count: 25
  },
  {
    name: 'Recruitment Status Report',
    description: 'Monthly report on open positions, applications, candidate pipeline, and hiring performance metrics',
    category: 'reports',
    disciplines: ['hr', 'human-resources', 'reporting', 'recruitment'],
    template_type: 'report',
    status: 'active',
    usage_count: 16
  },
  {
    name: 'Employee Handbook Acknowledgment',
    description: 'Legal form for new employees to acknowledge receipt of company handbook, policies, and code of conduct',
    category: 'forms',
    disciplines: ['hr', 'human-resources', 'legal', 'compliance'],
    template_type: 'form',
    status: 'active',
    usage_count: 32
  },

  // FINANCE DISCIPLINE TEMPLATES (3 templates)
  {
    name: 'Expense Reimbursement Request',
    description: 'Standardized form for submitting business expense claims with receipt validation and policy compliance',
    category: 'forms',
    disciplines: ['finance', 'procurement', 'accounting'],
    template_type: 'form',
    status: 'active',
    usage_count: 28
  },
  {
    name: 'Monthly Budget Variance Report',
    description: 'Executive report showing budget vs actual spending, variance analysis, and forecasting insights',
    category: 'reports',
    disciplines: ['finance', 'reporting', 'management-reporting'],
    template_type: 'report',
    status: 'active',
    usage_count: 8
  },
  {
    name: 'Purchase Order Approval Matrix',
    description: 'Structured approval workflow for procurement purchases based on value thresholds and category requirements',
    category: 'approvals',
    disciplines: ['finance', 'procurement', 'approvals'],
    template_type: 'matrix',
    status: 'active',
    usage_count: 15
  },

  // CONSTRUCTION DISCIPLINE TEMPLATES (3 templates)
  {
    name: 'Construction Quality Checklist',
    description: 'Comprehensive inspection checklist for construction quality standards, completion milestones, and defect tracking',
    category: 'forms',
    disciplines: ['construction', 'quality-assurance', 'inspecting'],
    template_type: 'form',
    status: 'active',
    usage_count: 42
  },
  {
    name: 'Site Progress Report',
    description: 'Daily/weekly construction progress tracking with milestones, delays, and resource utilization metrics',
    category: 'reports',
    disciplines: ['construction', 'reporting', 'progress-tracking'],
    template_type: 'report',
    status: 'active',
    usage_count: 33
  },
  {
    name: 'Material Procurement Approval',
    description: 'Approval matrix for construction material orders based on specifications, quality, and budget compliance',
    category: 'approvals',
    disciplines: ['construction', 'procurement', 'finance'],
    template_type: 'matrix',
    status: 'active',
    usage_count: 27
  },

  // CONTRACTS DISCIPLINE TEMPLATES (3 templates)
  {
    name: 'Contract Approval Matrix',
    description: 'Comprehensive decision matrix for contract approvals based on contract value, risk level, and stakeholder requirements',
    category: 'approvals',
    disciplines: ['contracts', 'procurement', 'finance', 'legal'],
    template_type: 'matrix',
    status: 'active',
    usage_count: 29
  },
  {
    name: 'Vendor Performance Review',
    description: 'Quarterly assessment of vendor quality standards, delivery performance, on-time completion, and relationship management',
    category: 'forms',
    disciplines: ['contracts', 'procurement', 'performance-management'],
    template_type: 'form',
    status: 'active',
    usage_count: 17
  },
  {
    name: 'Contract Status Report',
    description: 'Executive dashboard showing active contracts, milestones, value tracking, and compliance monitoring',
    category: 'reports',
    disciplines: ['contracts', 'reporting', 'management-reporting'],
    template_type: 'report',
    status: 'active',
    usage_count: 21
  },

  // DESIGN DISCIPLINE TEMPLATES (3 templates)
  {
    name: 'Design Change Request',
    description: 'Standardized process for requesting modifications to approved design specifications and drawings',
    category: 'forms',
    disciplines: ['design', 'engineering', 'change-management'],
    template_type: 'form',
    status: 'active',
    usage_count: 19
  },
  {
    name: 'Technical Drawing Review Checklist',
    description: 'Systematic review process for architectural and engineering drawings covering compliance, quality, and constructability',
    category: 'forms',
    disciplines: ['design', 'quality-assurance', 'technical-review'],
    template_type: 'form',
    status: 'active',
    usage_count: 14
  },
  {
    name: 'Design Phase Status Report',
    description: 'Weekly progress report for design team deliverables, coordination status, and upcoming milestones',
    category: 'reports',
    disciplines: ['design', 'reporting', 'project-management'],
    template_type: 'report',
    status: 'active',
    usage_count: 11
  },

  // GOVERNANCE DISCIPLINE TEMPLATES (3 templates)
  {
    name: 'Corporate Policy Template',
    description: 'Standard template for creating company-wide policies with approval workflows and review cycles',
    category: 'policies',
    disciplines: ['governance', 'compliance', 'organizational'],
    template_type: 'policy',
    status: 'active',
    usage_count: 25
  },
  {
    name: 'Board Meeting Approval Matrix',
    description: 'Decision framework for board-level approvals based on strategic impact and risk assessment',
    category: 'approvals',
    disciplines: ['governance', 'board-approval', 'strategic'],
    template_type: 'matrix',
    status: 'active',
    usage_count: 8
  },
  {
    name: 'Governance Compliance Report',
    description: 'Quarterly audit report on governance framework implementation, risk management, and compliance metrics',
    category: 'reports',
    disciplines: ['governance', 'compliance', 'reporting'],
    template_type: 'report',
    status: 'active',
    usage_count: 13
  },

  // LOGISTICS DISCIPLINE TEMPLATES (3 templates)
  {
    name: 'Supply Chain Performance Report',
    description: 'Monthly analysis of supplier delivery times, quality metrics, and inventory management efficiency',
    category: 'reports',
    disciplines: ['logistics', 'supply-chain', 'reporting'],
    template_type: 'report',
    status: 'active',
    usage_count: 18
  },
  {
    name: 'Warehouse Inventory Control',
    description: 'Automated form for real-time inventory tracking, reorder point management, and quality inspection',
    category: 'forms',
    disciplines: ['logistics', 'warehouse-management', 'inventory'],
    template_type: 'form',
    status: 'active',
    usage_count: 26
  },
  {
    name: 'Transport Safety Compliance',
    description: 'Checklist for vehicle maintenance, driver certification, and load safety compliance monitoring',
    category: 'forms',
    disciplines: ['logistics', 'transport', 'safety', 'compliance'],
    template_type: 'form',
    status: 'active',
    usage_count: 15
  },

  // OPERATIONS DISCIPLINE TEMPLATES (3 templates)
  {
    name: 'Operational Efficiency Report',
    description: 'Weekly metrics dashboard showing production targets, quality controls, and process optimization opportunities',
    category: 'reports',
    disciplines: ['operations', 'reporting', 'efficiency'],
    template_type: 'report',
    status: 'active',
    usage_count: 24
  },
  {
    name: 'Standard Operating Procedure',
    description: 'Structured template for documenting operational processes, quality standards, and safety protocols',
    category: 'policies',
    disciplines: ['operations', 'process-management', 'documentation'],
    template_type: 'policy',
    status: 'active',
    usage_count: 19
  },
  {
    name: 'Maintenance Schedule Approval',
    description: 'Approval workflow for equipment maintenance schedules, downtime planning, and resource allocation',
    category: 'approvals',
    disciplines: ['operations', 'maintenance', 'resource-planning'],
    template_type: 'matrix',
    status: 'active',
    usage_count: 12
  },

  // PROCUREMENT DISCIPLINE TEMPLATES (3 templates)
  {
    name: 'Supplier Selection Matrix',
    description: 'Decision framework for evaluating potential suppliers based on quality, price, delivery, and relationship factors',
    category: 'approvals',
    disciplines: ['procurement', 'supplier-management', 'decision-making'],
    template_type: 'matrix',
    status: 'active',
    usage_count: 21
  },
  {
    name: 'Purchase Order Request',
    description: 'Standard requisition form for requesting purchasing permissions with budget validation and approval routing',
    category: 'forms',
    disciplines: ['procurement', 'finance', 'approval-workflow'],
    template_type: 'form',
    status: 'active',
    usage_count: 35
  },
  {
    name: 'Contractor Tender Evaluation',
    description: 'Structured form for evaluating contractor bids, comparing pricing, qualifications, and risk factors',
    category: 'forms',
    disciplines: ['procurement', 'contracting', 'evaluation'],
    template_type: 'form',
    status: 'active',
    usage_count: 16
  },

  // INFORMATION TECHNOLOGY DISCIPLINE TEMPLATES (3 templates)
  {
    name: 'System Change Request',
    description: 'IT change management form for system modifications, deployments, and infrastructure updates',
    category: 'forms',
    disciplines: ['information-technology', 'change-management', 'systems'],
    template_type: 'form',
    status: 'active',
    usage_count: 23
  },
  {
    name: 'IT Security Incident Report',
    description: 'Incident response template documenting cyber incidents, impact assessment, and recovery procedures',
    category: 'reports',
    disciplines: ['information-technology', 'security', 'incident-management'],
    template_type: 'report',
    status: 'active',
    usage_count: 13
  },
  {
    name: 'Software License Approval',
    description: 'Approval matrix for software purchases, licensing agreements, and subscription renewals',
    category: 'approvals',
    disciplines: ['information-technology', 'procurement', 'finance'],
    template_type: 'matrix',
    status: 'active',
    usage_count: 9
  },

  // QUALITY ASSURANCE DISCIPLINE TEMPLATES (3 templates)
  {
    name: 'Quality Inspection Form',
    description: 'Standardized inspection checklist covering product quality, specifications compliance, and defect tracking',
    category: 'forms',
    disciplines: ['quality-assurance', 'inspection', 'compliance'],
    template_type: 'form',
    status: 'active',
    usage_count: 31
  },
  {
    name: 'Quality Control Audit Report',
    description: 'Comprehensive audit report documenting quality system effectiveness, non-conformance trends, and improvement plans',
    category: 'reports',
    disciplines: ['quality-assurance', 'auditing', 'reporting'],
    template_type: 'report',
    status: 'active',
    usage_count: 17
  },
  {
    name: 'Process Improvement Request',
    description: 'Structured form for submitting quality improvement suggestions, root cause analysis, and implementation planning',
    category: 'forms',
    disciplines: ['quality-assurance', 'process-improvement', 'continuous-improvement'],
    template_type: 'form',
    status: 'active',
    usage_count: 14
  },

  // LEGAL DISCIPLINE TEMPLATES (3 templates)
  {
    name: 'Contract Review Checklist',
    description: 'Legal diligence checklist for reviewing contracts, agreements, and legal documents',
    category: 'forms',
    disciplines: ['legal', 'contract-management', 'compliance'],
    template_type: 'form',
    status: 'active',
    usage_count: 20
  },
  {
    name: 'Regulatory Compliance Report',
    description: 'Monthly report on regulatory requirements, compliance status, and mitigation strategies',
    category: 'reports',
    disciplines: ['legal', 'compliance', 'reporting'],
    template_type: 'report',
    status: 'active',
    usage_count: 22
  },
  {
    name: 'Legal Matter Approval',
    description: 'Legal approval matrix for contract terms, legal risks, and settlement authority',
    category: 'approvals',
    disciplines: ['legal', 'risk-management', 'governance'],
    template_type: 'matrix',
    status: 'active',
    usage_count: 11
  },

  // RISK MANAGEMENT DISCIPLINE TEMPLATES (3 templates)
  {
    name: 'Risk Assessment Form',
    description: 'Standard methodology for identifying, evaluating, and prioritizing operational and project risks',
    category: 'forms',
    disciplines: ['risk-management', 'assessment', 'analysis'],
    template_type: 'form',
    status: 'active',
    usage_count: 18
  },
  {
    name: 'Risk Register Report',
    description: 'Comprehensive register tracking identified risks, mitigation plans, and residual risk levels',
    category: 'reports',
    disciplines: ['risk-management', 'reporting', 'monitoring'],
    template_type: 'report',
    status: 'active',
    usage_count: 25
  },
  {
    name: 'Business Continuity Plan',
    description: 'Emergency response template for business continuity planning and disaster recovery procedures',
    category: 'policies',
    disciplines: ['risk-management', 'business-continuity', 'emergency-planning'],
    template_type: 'policy',
    status: 'active',
    usage_count: 16
  },

  // ENVIRONMENTAL DISCIPLINE TEMPLATES (3 templates)
  {
    name: 'Environmental Impact Assessment',
    description: 'Structured assessment for analyzing environmental impact of new projects and operations',
    category: 'forms',
    disciplines: ['environmental', 'assessment', 'sustainability'],
    template_type: 'form',
    status: 'active',
    usage_count: 22
  },
  {
    name: 'Environmental Compliance Report',
    description: 'Monthly monitoring report on environmental permits, emissions, and regulatory compliance status',
    category: 'reports',
    disciplines: ['environmental', 'compliance', 'reporting'],
    template_type: 'report',
    status: 'active',
    usage_count: 14
  },
  {
    name: 'Sustainability Management Policy',
    description: 'Corporate policy framework for environmental stewardship, energy conservation, and sustainable practices',
    category: 'policies',
    disciplines: ['environmental', 'sustainability', 'governance'],
    template_type: 'policy',
    status: 'active',
    usage_count: 19
  }
];

// Instructions for using this data:
// 1. Use test-report-filtering.sql for database insertion ✨
// 2. This JavaScript file contains the same data in array format
// 3. Can be used programmatically in Node.js applications

export { testData };

// Example usage in an application:
// import { testData } from './populate-report-test-data.js';
// console.log('Loaded', testData.length, 'templates');
