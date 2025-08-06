import 'dotenv/config';
import GitHubService from './server/src/services/githubService.js';
import { getSupabaseClient } from './server/src/utils/supabaseClient.js';

async function checkBranches() {
  // Verify required environment variables
  console.log('Checking environment configuration...');
  console.log(`SUPABASE_URL: ${process.env.SUPABASE_URL ? 'Set' : 'Missing'}`);
  console.log(`SUPABASE_SERVICE_KEY: ${process.env.SUPABASE_SERVICE_KEY ? 'Set' : 'Missing'}`);
  console.log(`GITHUB_ORG: ${process.env.GITHUB_ORG ? 'Set' : 'Missing'}`);
  console.log(`GITHUB_REPO: ${process.env.GITHUB_REPO ? 'Set' : 'Missing'}`);

  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_KEY) {
    throw new Error('Missing required Supabase configuration in environment variables');
  }
  console.log('Checking contributor assignments...');
  
  try {
    // Initialize Supabase (required)
    const supabase = getSupabaseClient();

    // Try to initialize GitHub (optional)
    let github;
    try {
      github = new GitHubService();
    } catch (githubError) {
      console.warn('GitHub service not fully configured - will only check database assignments');
    }

    // 1. Check active assignments from database
    console.log('\n=== Active Assignments ===');
    const { data: assignments } = await supabase
      .from('contributor_assignments')
      .select('branch_name, status');
    
    const activeBranches = new Set(assignments?.map(a => a.branch_name) || []);
    console.log(`Found ${activeBranches.size} active assignments:`);
    activeBranches.forEach(b => console.log(`- ${b}`));

    // 2. If GitHub is available, compare with branches
    if (github?.octokit) {
      try {
        const org = process.env.GITHUB_ORG;
        const repo = process.env.GITHUB_REPO;
        
        console.log(`\n=== GitHub Branches in ${org}/${repo} ===`);
        const { data: branches } = await github.octokit.rest.repos.listBranches({
          owner: org,
          repo: repo,
          per_page: 100
        });
        
        console.log(`Total branches: ${branches.length}`);
        
        // 3. Recommend branches to delete
        console.log('\n=== Safe to Delete ===');
        const branchesToKeep = new Set(['main', ...activeBranches]);
        const safeToDelete = branches
          .filter(b => !branchesToKeep.has(b.name))
          .map(b => b.name);
        
        safeToDelete.forEach(b => console.log(`- ${b}`));
        console.log(`\nRecommendation: ${safeToDelete.length} branches can be safely deleted`);
      } catch (githubError) {
        console.warn('Failed to fetch GitHub branches:', githubError.message);
      }
    }

  } catch (error) {
    console.error('Error checking assignments:', error);
  }
}

checkBranches();
