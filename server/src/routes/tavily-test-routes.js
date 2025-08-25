import express from 'express';

const router = express.Router();

// Simple Tavily search function
async function searchTavily(query, apiKey) {
  try {
    const response = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        query: query,
        max_results: 5,
        include_images: false,
        include_answer: true
      })
    });

    if (response.ok) {
      const data = await response.json();
      return {
        success: true,
        data: data
      };
    } else {
      const errorText = await response.text();
      return {
        success: false,
        error: `Tavily API error: ${response.status} - ${errorText}`
      };
    }
  } catch (error) {
    return {
      success: false,
      error: `Network error: ${error.message}`
    };
  }
}

// POST /api/tavily/search - Search Tavily directly
router.post('/search', async (req, res) => {
  try {
    const { query, api_key } = req.body;
    
    if (!query) {
      return res.status(400).json({
        success: false,
        error: 'Query parameter is required'
      });
    }

    if (!api_key) {
      return res.status(400).json({
        success: false,
        error: 'API key is required'
      });
    }

    console.log(`[TavilyTest] Searching for: ${query}`);
    
    const result = await searchTavily(query, api_key);
    
    if (result.success) {
      res.json({
        success: true,
        data: result.data
      });
    } else {
      res.status(500).json({
        success: false,
        error: result.error
      });
    }
  } catch (error) {
    console.error('[TavilyTest] Unexpected error:', error);
    res.status(500).json({
      success: false,
      error: 'An unexpected error occurred'
    });
  }
});

export default router;
