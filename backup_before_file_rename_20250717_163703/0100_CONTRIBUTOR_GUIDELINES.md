# Contributor Guidelines - 00435 Contracts Post-Award Agents

## 🎯 **Mandatory Folder Structure for All Contributors**

**Branch**: `chad-00435-contracts-post-award-test`

## 📁 **Standardized File Structure**

### **Required Folder Layout:**
```
client/src/pages/00435-contracts-post-award/
├── components/
│   ├── agents/
│   │   ├── [contributor-name]-[agent-type].js          # Main agent logic
│   │   ├── [contributor-name]-[agent-type]-modal.js   # Modal component
│   │   └── chatbot-config.js                          # Shared config (DO NOT MODIFY)
│   └── modals/
│       ├── [contributor-name]-[agent-type]-trigger.js # Trigger button
│       └── [contributor-name]-[agent-type]-modal.js   # Modal wrapper
├── [CONTRIBUTOR_NAME]_AGENT_SETUP.md                  # Your setup documentation
└── [CONTRIBUTOR_NAME]_AGENT_GUIDE.md                  # Your usage guide
```

## 📋 **File Naming Convention**

### **Mandatory Pattern:**
```
[page-prefix]-[state-prefix]-[agent-name].js
```

### **Examples for Chad:**
```
00435-03-ai-assistant.js
00435-03-ai-assistant-modal.js
00435-03-ai-assistant-trigger.js
CHAD_AGENT_SETUP.md
```

### **Examples for Other Contributors:**
```
00435-03-financial-agent.js
00435-03-risk-modal.js
00435-03-test-trigger.js
```

## 🎯 **Code Templates**

### **1. Agent Component Template:**
```javascript
// client/src/pages/00435-contracts-post-award/components/agents/[name]-[type]-agent.js
import React, { useState } from 'react';
import { useModal } from '@components/modal/hooks/0170-useModal';

const [Name][Type]Agent = ({ contractId, documentContext }) => {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const handleAnalysis = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/langchain/00435/[type]', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractId,
          documentContext,
          agentType: '[type]'
        })
      });
      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="agent-[type]">
      <h3>[Type] Analysis</h3>
      <button onClick={handleAnalysis} disabled={loading}>
        {loading ? 'Analyzing...' : 'Analyze [Type]'}
      </button>
      {result && <div className="result">{result.summary}</div>}
    </div>
  );
};

export default [Name][Type]Agent;
```

### **2. Modal Component Template:**
```javascript
// client/src/pages/00435-contracts-post-award/components/agents/[name]-[type]-modal.js
import React from 'react';
import Modal from '@components/modal/Modal';
import [Name][Type]Agent from './[name]-[type]-agent';

const [Name][Type]Modal = ({ isOpen, onClose, contractId, documentContext }) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="[Type] Contract Analysis"
      size="large"
    >
      <[Name][Type]Agent 
        contractId={contractId} 
        documentContext={documentContext} 
      />
    </Modal>
  );
};

export default [Name][Type]Modal;
```

### **3. Trigger Component Template:**
```javascript
// client/src/pages/00435-contracts-post-award/components/modals/[name]-[type]-trigger.js
import React from 'react';
import { useModal } from '@components/modal/hooks/0170-useModal';

const [Name][Type]Trigger = ({ contractId, documentContext }) => {
  const { openModal } = useModal();
  
  const handleClick = () => {
    openModal('A-00435-03-[sequence]-[type]-analysis', {
      contractId,
      documentContext,
      chatbot_id: '00435-[type]-agent',
      pageType: 'contracts-post-award',
      agentType: '[type]'
    });
  };
  
  return (
    <button 
      onClick={handleClick} 
      className="agent-trigger agent-[type]"
      title="[Type] Analysis"
    >
      🔍 [Type] Analysis
    </button>
  );
};

export default [Name][Type]Trigger;
```

## 🎯 **Documentation Requirements**

### **Required Documentation Files:**

#### **1. Setup Documentation:**
```markdown
# [Name] [Type] Agent Setup - 00435 Contracts Post-Award

## Agent Configuration
- **Agent ID**: 00435-[type]-agent
- **Modal Key**: A-00435-03-[sequence]-[type]-analysis
- **Endpoint**: /api/[tool]/00435/[type]

## Database Configuration
```sql
INSERT INTO public.modal_configurations (
  modal_key, display_name, component_path, target_page_prefix, target_state,
  chatbot_id, integration_type, interaction_style, is_legacy
) VALUES (
  'A-00435-03-[sequence]-[type]-analysis', '[Type] Analysis',
  '@pages/00435/components/agents/[name]-[type]-modal.js',
  '00435', 'Agent', '00435-[type]-agent', '[LangChain|Flowise|n8n]', 'Input Form', false
);
```

## Usage
1. Import trigger: `import [Name][Type]Trigger from './components/modals/[name]-[type]-trigger'`
2. Add to page: `<[Name][Type]Trigger contractId={contract.id} />`
```

#### **2. Integration Guide:**
```markdown
# [Name] [Type] Integration Guide

## Prerequisites
- LangChain/Flowise/n8n setup
- Database configuration
- API endpoints

## Testing
1. Test agent in isolation
2. Test modal integration
3. Test page integration
4. Validate 5-digit prefix naming
```

## 🎯 **Validation Checklist**

### **Before Committing:**
- [ ] **File naming**: Follows `[name]-[type]-[component].js` pattern
- [ ] **Folder structure**: Uses required directories
- [ ] **5-digit prefix**: All references use `00435`
- [ ] **Modal keys**: Follow `A-00435-03-[sequence]-[type]-analysis` format
- [ ] **Documentation**: Includes setup and integration guides
- [ ] **Testing**: All components tested individually
- [ ] **Code review**: Follows established patterns

### **Required Files Check:**
- [ ] `components/agents/[name]-[type]-agent.js`
- [ ] `components/agents/[name]-[type]-modal.js`
- [ ] `components/modals/[name]-[type]-trigger.js`
- [ ] `[NAME]_AGENT_SETUP.md`
- [ ] `[NAME]_AGENT_GUIDE.md`

## 🎯 **Code Review Process**

### **1. Structure Validation:**
```bash
# Check folder structure
find client/src/pages/00435-contracts-post-award -name "*.js" -type f | grep -E "(agents|modals)"

# Check naming convention
find client/src/pages/00435-contracts-post-award -name "*.js" -type f | grep -E "[a-z]+-[a-z]+-(agent|modal|trigger)\.js"
```

### **2. Prefix Validation:**
```bash
# Check 00435 prefix usage
grep -r "00435" client/src/pages/00435-contracts-post-award/components/
```

### **3. Documentation Check:**
```bash
# Check required documentation
ls client/src/pages/00435-contracts-post-award/*_AGENT_*.md
```

## 🎯 **Enforcement Tools**

### **1. Pre-commit Hooks:**
```bash
# Add to .git/hooks/pre-commit
#!/bin/bash
# Validate contributor structure
./scripts/validate-contributor-structure.sh 00435
```

### **2. Validation Script:**
```bash
# scripts/validate-contributor-structure.sh
#!/bin/bash
PAGE_PREFIX=$1

# Validate folder structure
if [ ! -d "client/src/pages/${PAGE_PREFIX}-contracts-post-award/components/agents" ]; then
  echo "❌ Missing agents folder"
  exit 1
fi

# Validate naming convention
find client/src/pages/${PAGE_PREFIX}-contracts-post-award -name "*.js" -type f | \
  grep -vE "[a-z]+-[a-z]+-(agent|modal|trigger)\.js" && \
  echo "❌ Invalid naming convention" && exit 1

echo "✅ Structure validation passed"
```

## 🎯 **Contributor Onboarding Process**

### **1. Initial Setup:**
1. **Clone branch**: `git checkout chad-00435-contracts-post-award-test`
2. **Create folder**: Follow exact structure above
3. **Use templates**: Copy and modify provided templates
4. **Validate structure**: Run validation script

### **2. Development:**
1. **Create agent**: Use provided templates
2. **Test locally**: Ensure individual components work
3. **Validate naming**: Check 5-digit prefix usage
4. **Add documentation**: Required setup and guide files

### **3. Submission:**
1. **Run validation**: Ensure all checks pass
2. **Code review**: Follow established patterns
3. **Documentation**: Include required guides
4. **Testing**: Validate integration

## 🎯 **Quality Assurance**

### **Automated Checks:**
- **Structure validation**: Folder and file placement
- **Naming convention**: 5-digit prefix and naming pattern
- **Code quality**: ESLint and Prettier
- **Documentation**: Required files present

### **Manual Review:**
- **Code patterns**: Follow established conventions
- **Integration**: Test with existing components
- **Performance**: Validate agent responsiveness
- **Security**: Check API endpoint security

## 🎯 **Support Resources**

### **Templates Available:**
- **Code templates**: In `templates/` directory
- **Documentation templates**: In `docs/templates/`
- **Testing templates**: In `tests/templates/`

### **Validation Tools:**
- **Structure validator**: `scripts/validate-structure.sh`
- **Naming checker**: `scripts/check-naming.sh`
- **Prefix validator**: `scripts/validate-prefix.sh`

**All contributors MUST follow this exact structure to ensure consistency across the 00435 page before rolling out to other pages with different prefixes.**
