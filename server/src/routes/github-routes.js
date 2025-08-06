import express from 'express';
import GitHubService from '../services/githubService.js';

const router = express.Router();

// Initialize GitHub service
const githubService = new GitHubService();

// Middleware to check if GitHub is configured
const requireGitHubConfig = async (req, res, next) => {
  const isConfigured = await githubService.isConfigured();
  if (!isConfigured) {
    return res.status(503).json({
      error: 'GitHub integration not configured',
      message: 'Please configure GitHub App credentials in environment variables'
    });
  }
  next();
};

// Error handler for GitHub API errors
const handleGitHubError = (error, res) => {
  console.error('GitHub API Error:', error);
  
  if (error.status === 403) {
    return res.status(429).json({
      error: 'GitHub API rate limit exceeded',
      message: 'Please try again later',
      retryAfter: error.response?.headers?.['retry-after'] || 60
    });
  }
  
  if (error.status === 404) {
    return res.status(404).json({
      error: 'GitHub resource not found',
      message: error.message
    });
  }

  if (error.status === 401) {
    return res.status(401).json({
      error: 'GitHub authentication failed',
      message: 'Please check GitHub App configuration'
    });
  }

  return res.status(500).json({
    error: 'GitHub API error',
    message: error.message
  });
};

// GET /api/github/status - Check GitHub service status
router.get('/status', async (req, res) => {
  try {
    const isConfigured = await githubService.isConfigured();
    const rateLimitStatus = await githubService.getRateLimitStatus();
    
    res.json({
      configured: isConfigured,
      rateLimit: rateLimitStatus,
      organization: process.env.GITHUB_ORG || null,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    handleGitHubError(error, res);
  }
});

// POST /api/github/sync - Sync contributors from GitHub organization
router.post('/sync', requireGitHubConfig, async (req, res) => {
  try {
    const { org } = req.body;
    const organizationName = org || process.env.GITHUB_ORG;
    
    if (!organizationName) {
      return res.status(400).json({
        error: 'Organization name required',
        message: 'Please provide organization name in request body or environment variable'
      });
    }

    console.log(`Starting GitHub sync for organization: ${organizationName}`);
    const results = await githubService.syncContributors(organizationName);
    
    res.json({
      success: true,
      organization: organizationName,
      results,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    handleGitHubError(error, res);
  }
});

// POST /api/github/branches - Create a new branch
router.post('/branches', requireGitHubConfig, async (req, res) => {
  try {
    const { owner, repo, newBranch, baseBranch, contributorId, pageId } = req.body;
    
    // Validate required fields
    if (!owner || !repo || !newBranch) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'owner, repo, and newBranch are required'
      });
    }

    // Validate branch name format
    const branchNameRegex = /^[a-zA-Z0-9\-_\/\.]+$/;
    if (!branchNameRegex.test(newBranch)) {
      return res.status(400).json({
        error: 'Invalid branch name',
        message: 'Branch name contains invalid characters'
      });
    }

    console.log(`Creating branch: ${newBranch} in ${owner}/${repo}`);
    
    const result = await githubService.createBranch(owner, repo, newBranch, baseBranch);
    
    // Track branch creation in database if contributor info provided
    if (contributorId && result.success) {
      try {
        await githubService.trackBranchCreation(contributorId, newBranch, pageId);
      } catch (trackingError) {
        console.error('Failed to track branch creation:', trackingError);
        // Don't fail the request if tracking fails
      }
    }
    
    res.json({
      success: true,
      branch: result.branch,
      url: result.url,
      sha: result.sha,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    handleGitHubError(error, res);
  }
});

// GET /api/github/branches/:owner/:repo/:branch - Check if branch exists
router.get('/branches/:owner/:repo/:branch', requireGitHubConfig, async (req, res) => {
  try {
    const { owner, repo, branch } = req.params;
    
    const exists = await githubService.checkBranchExists(owner, repo, branch);
    
    res.json({
      exists,
      branch,
      repository: `${owner}/${repo}`,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    handleGitHubError(error, res);
  }
});

// GET /api/github/repos/:owner/:repo - Get repository information
router.get('/repos/:owner/:repo', requireGitHubConfig, async (req, res) => {
  try {
    const { owner, repo } = req.params;
    
    const repoInfo = await githubService.getRepositoryInfo(owner, repo);
    
    res.json({
      success: true,
      repository: repoInfo,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    handleGitHubError(error, res);
  }
});

// GET /api/github/rate-limit - Get current rate limit status
router.get('/rate-limit', requireGitHubConfig, async (req, res) => {
  try {
    const rateLimitStatus = await githubService.getRateLimitStatus();
    
    res.json({
      success: true,
      rateLimit: rateLimitStatus,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    handleGitHubError(error, res);
  }
});

export default router;
