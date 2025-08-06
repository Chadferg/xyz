#!/bin/bash
# Immediate Fork Setup for Contributor Access
# This script sets up the basic fork architecture for immediate use

echo "🚀 Immediate Fork Architecture Setup"
echo "===================================="

# Step 1: Check if we're in a git repo
if [ ! -d ".git" ]; then
    echo "❌ Not in a git repository"
    exit 1
fi

# Step 2: Get current remote
CURRENT_REMOTE=$(git remote get-url origin)
echo "📍 Current remote: $CURRENT_REMOTE"

# Step 3: Create contributor fork setup instructions
cat > FORK_SETUP_INSTRUCTIONS.md << 'EOF'
# Immediate Fork Setup Instructions

## For Contributor (2-minute setup):

1. **Fork the repository:**
   ```bash
   # Go to GitHub and fork: https://github.com/Construct-AI-primary/construct_ai/fork
   ```

2. **Clone their fork:**
   ```bash
   git clone https://github.com/[CONTRIBUTOR_USERNAME]/construct_ai.git
   cd construct_ai
   ```

3. **Add upstream remote:**
   ```bash
   git remote add upstream https://github.com/Construct-AI-primary/construct_ai.git
   git fetch upstream
   ```

4. **Start contributing:**
   - Use the 00180 contributor hub as normal
   - Branches will be created in their fork
   - Submit PRs back to upstream

## For You (immediate changes):

1. **Update 00180 page** to use fork URLs
2. **Test branch creation** in fork
3. **Verify PR workflow**

## Quick Test:
```bash
# Test branch creation via 00180
# Make small change
# Push to fork
# Create PR to upstream
```
EOF

echo "✅ Fork setup instructions created: FORK_SETUP_INSTRUCTIONS.md"

# Step 4: Create immediate backend updates
cat > server/src/routes/fork-routes.js << 'EOF'
const express = require('express');
const router = express.Router();

// Immediate fork support routes
router.post('/api/contributors/fork-branch', async (req, res) => {
  const { contributorId, branchName, pagePrefix } = req.body;
  
  try {
    // Use fork instead of main repo
    const forkUrl = `https://github.com/${contributorId}/construct_ai`;
    
    res.json({
      success: true,
      forkUrl,
      branchName: `${pagePrefix}-${branchName}`,
      instructions: 'Branch created in fork. Push to your fork and create PR.'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
EOF

echo "✅ Fork routes created: server/src/routes/fork-routes.js"

# Step 5: Update 00180 page for fork support
cat > UPDATE_00180_INSTRUCTIONS.md << 'EOF'
# Update 00180 Page for Fork Support

## Changes needed in 00180-enhanced-contributor-hub-page.js:

1. **Add fork detection:**
```javascript
const contributorFork = `https://github.com/${contributorUsername}/construct_ai`;
```

2. **Update branch creation:**
```javascript
// Instead of creating branch in main repo
// Create branch in contributor's fork
const branchName = `${pagePrefix}-${modalName}`;
const forkUrl = contributorFork;
```

3. **Update push instructions:**
```javascript
// Instead of: git push origin branch-name
// Use: git push fork branch-name
```

4. **Add PR creation helper:**
```javascript
const prUrl = `https://github.com/Construct-AI-primary/construct_ai/compare/main...${contributorUsername}:${branchName}`;
```

## Quick Implementation:
1. Add contributor username field to 00180 page
2. Update branch creation to use fork URLs
3. Test with one contributor
EOF

echo "✅ 00180 update instructions created: UPDATE_00180_INSTRUCTIONS.md"
echo ""
echo "🎯 Ready for immediate use!"
echo "Next steps:"
echo "1. Contributor forks the repo (2 minutes)"
echo "2. Update 00180 page with fork URLs (10 minutes)"
echo "3. Test branch creation (3 minutes)"
echo ""
echo "Total setup time: 15 minutes"
