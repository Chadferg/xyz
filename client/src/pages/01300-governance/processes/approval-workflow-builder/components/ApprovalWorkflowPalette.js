import React from 'react';
import { useDraggable } from '@dnd-kit/core';

const DraggableComponent = ({ id, label, description, icon, defaultConfig, color }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id,
    data: {
      type: 'palette-item',
      label,
      defaultConfig
    }
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    opacity: isDragging ? 0.5 : 1,
  } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`palette-component ${isDragging ? 'dragging' : ''} ${color ? `color-${color}` : ''}`}
      title={description}
    >
      <div className="component-icon">{icon}</div>
      <div className="component-label">{label}</div>
      <div className="component-description">{description}</div>
    </div>
  );
};

const ApprovalWorkflowPalette = () => {
  const componentCategories = [
    {
      title: 'Approver Roles',
      color: 'primary',
      components: [
        {
          id: 'procurement-manager',
          label: 'Procurement Manager',
          description: 'Procurement department approval for purchases and contracts',
          icon: '📋',
          defaultConfig: {
            required: true,
            timeoutHours: 48,
            escalationHours: 72,
            conditions: { department: 'procurement' }
          }
        },
        {
          id: 'safety-officer',
          label: 'Safety Officer',
          description: 'Safety compliance and incident approval',
          icon: '🛡️',
          defaultConfig: {
            required: true,
            timeoutHours: 24,
            escalationHours: 48,
            conditions: { department: 'safety' }
          }
        },
        {
          id: 'finance-director',
          label: 'Finance Director',
          description: 'Financial approval for high-value transactions',
          icon: '💰',
          defaultConfig: {
            required: true,
            timeoutHours: 36,
            escalationHours: 60,
            conditions: { amountThreshold: 10000 }
          }
        },
        {
          id: 'quality-manager',
          label: 'Quality Manager',
          description: 'Quality assurance and NCR approvals',
          icon: '✅',
          defaultConfig: {
            required: true,
            timeoutHours: 24,
            escalationHours: 48,
            conditions: { department: 'quality' }
          }
        },
        {
          id: 'project-director',
          label: 'Project Director',
          description: 'Project-level approvals and sign-offs',
          icon: '🎯',
          defaultConfig: {
            required: true,
            timeoutHours: 72,
            escalationHours: 96,
            conditions: { riskLevel: 'high' }
          }
        },
        {
          id: 'compliance-officer',
          label: 'Compliance Officer',
          description: 'Regulatory compliance and legal reviews',
          icon: '⚖️',
          defaultConfig: {
            required: true,
            timeoutHours: 48,
            escalationHours: 72,
            conditions: { regulated: true }
          }
        }
      ]
    },
    {
      title: 'Conditional Logic',
      color: 'success',
      components: [
        {
          id: 'amount-threshold',
          label: 'Amount Threshold',
          description: 'Route based on document or contract amount',
          icon: '💵',
          defaultConfig: {
            condition: 'greater-than-equal',
            threshold: 5000,
            currency: 'GBP',
            operator: 'AND'
          }
        },
        {
          id: 'risk-level',
          label: 'Risk Level',
          description: 'Route based on risk assessment level',
          icon: '⚠️',
          defaultConfig: {
            condition: 'equals',
            riskLevel: 'medium',
            assessmentRequired: true,
            operator: 'OR'
          }
        },
        {
          id: 'department-filter',
          label: 'Department Filter',
          description: 'Route based on originating department',
          icon: '🏢',
          defaultConfig: {
            condition: 'in',
            departments: [],
            operator: 'AND'
          }
        },
        {
          id: 'document-type',
          label: 'Document Type',
          description: 'Route based on document classification',
          icon: '📄',
          defaultConfig: {
            condition: 'equals',
            documentTypes: [],
            operator: 'AND'
          }
        }
      ]
    },
    {
      title: 'Routing Elements',
      color: 'info',
      components: [
        {
          id: 'sequential-approval',
          label: 'Sequential Approval',
          description: 'Approvers approve in specified order',
          icon: '➡️',
          defaultConfig: {
            type: 'sequential',
            allRequired: true,
            requireAll: false,
            timeoutTotal: null
          }
        },
        {
          id: 'parallel-approval',
          label: 'Parallel Approval',
          description: 'Multiple approvers can review simultaneously',
          icon: '⏸️',
          defaultConfig: {
            type: 'parallel',
            minimumApprovals: 2,
            waitForAll: false,
            timeoutIndividual: 24
          }
        },
        {
          id: 'conditional-routing',
          label: 'Conditional Routing',
          description: 'Route based on previous approval outcomes',
          icon: '🔀',
          defaultConfig: {
            conditions: [],
            defaultRoute: null,
            maxBranches: 3
          }
        },
        {
          id: 'escalation-trigger',
          label: 'Escalation Trigger',
          description: 'Automatic escalation if approval not received',
          icon: '⏰',
          defaultConfig: {
            triggerHours: 48,
            escalateTo: 'supervisor',
            autoEscalate: true,
            notificationInterval: 8
          }
        }
      ]
    },
    {
      title: 'Specialized Approvals',
      color: 'warning',
      components: [
        {
          id: 'multi-department',
          label: 'Multi-Department',
          description: 'Approval spanning multiple departments',
          icon: '🏛️',
          defaultConfig: {
            departments: [],
            coordinator: null,
            unifiedApproval: false
          }
        },
        {
          id: 'external-approval',
          label: 'External Approval',
          description: 'Approval from external parties',
          icon: '🌐',
          defaultConfig: {
            externalParty: '',
            emailRequired: true,
            signingRequired: false
          }
        },
        {
          id: 'committee-approval',
          label: 'Committee Approval',
          description: 'Approval by committee members',
          icon: '👥',
          defaultConfig: {
            committee: [],
            quorum: 50,
            allowProxy: true
          }
        },
        {
          id: 'technical-review',
          label: 'Technical Review',
          description: 'Technical expert evaluation',
          icon: '🔬',
          defaultConfig: {
            expertise: [],
            complexityLevel: 'medium',
            peerReview: false
          }
        }
      ]
    },
    {
      title: 'Notifications & Rules',
      color: 'secondary',
      components: [
        {
          id: 'reminder-notification',
          label: 'Reminder Notification',
          description: 'Scheduled reminder notifications',
          icon: '🔔',
          defaultConfig: {
            initialDelay: 8,
            frequency: 'daily',
            channels: ['internal', 'email'],
            escalationLevel: 'soft'
          }
        },
        {
          id: 'approval-completion',
          label: 'Approval Completion',
          description: 'Trigger actions when approval completes',
          icon: '🎉',
          defaultConfig: {
            notifyAll: false,
            generateReport: true,
            triggerIntegration: false
          }
        },
        {
          id: 'rejection-handling',
          label: 'Rejection Handling',
          description: 'Process for handling rejected approvals',
          icon: '❌',
          defaultConfig: {
            allowResubmit: true,
            notifyOriginator: true,
            requireRevision: false
          }
        }
      ]
    }
  ];

  return (
    <div className="approval-workflow-palette">
      <div className="palette-header">
        <h3>Workflow Component Palette</h3>
        <p>Drag components to build your approval workflow</p>
      </div>

      <div className="palette-content">
        {componentCategories.map((category, categoryIndex) => (
          <div key={categoryIndex} className={`component-category category-${category.color}`}>
            <h4 className="category-title">{category.title}</h4>
            <div className="category-components">
              {category.components.map((component) => (
                <DraggableComponent
                  key={component.id}
                  id={component.id}
                  label={component.label}
                  description={component.description}
                  icon={component.icon}
                  defaultConfig={component.defaultConfig}
                  color={category.color}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="palette-footer">
        <div className="usage-hint">
          <strong>💡 Tips:</strong>
          <ul>
            <li>Start with approver roles and build the basic flow</li>
            <li>Add conditions to create smart routing rules</li>
            <li>Use routing elements for complex approval patterns</li>
            <li>Configure escalation triggers for critical approvals</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ApprovalWorkflowPalette;
