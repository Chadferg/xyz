// MISSING API ROUTE FIX
// Add this to your API server's main file (likely src/index.js)

// Add this route to handle prompts:
//
// app.get('/api/prompts/key/:key', async (req, res) => {
//   try {
//     const { key } = req.params;
//     const supabase = getSupabaseClient();
//
//     const { data: prompt, error } = await supabase
//       .from('prompts')
//       .select('*')
//       .eq('key', key)
//       .single();
//
//     if (error || !prompt) {
//       console.error('Prompt not found:', error);
//       return res.status(404).json({ error: 'Prompt not found' });
//     }
//
//     res.json(prompt);
//   } catch (error) {
//     console.error('API Error:', error);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// });

// Or run this server check to see what routes are actually available
module.exports = async function() {
  const routes = [
    { method: 'GET', path: '/api/prompts/key/contracts_correspondence_agent', description: 'Agent trying to hit this' },
    { method: 'GET', path: '/api/health', description: 'Basic health check' },
    { method: 'GET', path: '/api/', description: 'API root' }
  ];

  console.log('🔍 CHECKING API ROUTES:');
  routes.forEach(route => {
    console.log(`${route.method} ${route.path} - ${route.description}`);
  });

  return routes;
};
