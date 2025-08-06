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
