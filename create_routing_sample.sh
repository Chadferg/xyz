#!/bin/bash

echo "🏗️ Creating sample routing templates..."

# Template 1: Basic Contract Approval
curl -X POST http://localhost:3060/api/routing/templates \
  -H "Content-Type: application/json" \
  -d '{
    "templateName": "Contract Standard Approval",
    "templateDescription": "Standard approval workflow for contracts: Legal review, Financial approval, Executive sign-off",
    "documentType": "Contract",
    "steps": [
      {
        "stepName": "Legal Review",
        "stepDescription": "Review terms and conditions",
        "stepType": "review",
        "routingMode": "sequential",
        "requiredApprovals": 1,
        "participants": [
          {"participantType": "role", "participantIdentifier": "legal_officer", "required": true}
        ]
      },
      {
        "stepName": "Financial Approval",
        "stepDescription": "Financial terms validation and budget approval",
        "stepType": "approval",
        "routingMode": "parallel",
        "requiredApprovals": 1,
        "participants": [
          {"participantType": "role", "participantIdentifier": "finance_director", "required": true}
        ]
      },
      {
        "stepName": "Executive Approval",
        "stepDescription": "Final executive authorization",
        "stepType": "approval",
        "routingMode": "sequential",
        "requiredApprovals": 1,
        "participants": [
          {"participantType": "role", "participantIdentifier": "ceo", "required": true}
        ]
      }
    ]
  }' && echo ""

# Template 2: Technical Document Review
curl -X POST http://localhost:3060/api/routing/templates \
  -H "Content-Type: application/json" \
  -d '{
    "templateName": "Engineering Document Review",
    "templateDescription": "Technical review workflow for engineering documents",
    "documentType": "Technical",
    "steps": [
      {
        "stepName": "Technical Review",
        "stepDescription": "Technical accuracy and standards compliance",
        "stepType": "review",
        "routingMode": "sequential",
        "requiredApprovals": 1,
        "participants": [
          {"participantType": "role", "participantIdentifier": "engineer", "required": true}
        ]
      },
      {
        "stepName": "Manager Approval",
        "stepDescription": "Engineering manager final approval",
        "stepType": "approval",
        "routingMode": "sequential",
        "requiredApprovals": 1,
        "participants": [
          {"participantType": "role", "participantIdentifier": "engineering_director", "required": true}
        ]
      }
    ]
  }' && echo ""

# Template 3: Simple Document Review
curl -X POST http://localhost:3060/api/routing/templates \
  -H "Content-Type: application/json" \
  -d '{
    "templateName": "Quick Document Review",
    "templateDescription": "Simple single-step document review process",
    "documentType": "Contract",
    "steps": [
      {
        "stepName": "Standard Review",
        "stepDescription": "General document review and approval",
        "stepType": "review",
        "routingMode": "sequential",
        "requiredApprovals": 1,
        "participants": [
          {"participantType": "role", "participantIdentifier": "supervisor", "required": true}
        ]
      }
    ]
  }' && echo ""

echo "✨ Sample routing templates created!"
echo "📊 Refresh your browser at: http://localhost:3001/01300-approval-workflow-builder"
