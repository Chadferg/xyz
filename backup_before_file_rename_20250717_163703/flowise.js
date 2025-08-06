import { createClient } from '@supabase/supabase-js'; // Import Supabase
import dotenv from 'dotenv'; // Import dotenv

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

let supabase;
let isSupabaseInitialized = false;

if (supabaseUrl && supabaseAnonKey) {
  try {
    supabase = createClient(supabaseUrl, supabaseAnonKey);
    isSupabaseInitialized = true;
    console.log('Supabase client initialized successfully in flowiseController');
  } catch (error) {
    console.error('Error initializing Supabase client in flowiseController:', error);
  }
} else {
  console.warn('Supabase URL or Anon Key is missing in flowiseController. Supabase functionality will be limited.');
}

// Helper to format page numbers to 5 digits (e.g., "880" -> "00880")
const formatPageNumber = (page) => {
  const pageStr = String(page);
  return pageStr.padStart(5, '0');
};


// This function is exported so it can be used in other modules
export const createPrediction = async (req, res) => {
  // Destructure the 'message' property from the request body
  const { message } = req.body;
  // Log the message to the console
  console.log(message);

  try {
    // Prepare the data to be sent to the Flowise API
    const flowiseData = {
      question: `${message} .you are a property marketing specialist in writing ads for selling properties. Use this text to compile an ad. Ensure a sales price and contact details are provided. if these have not been provided, ask for these to be provided.`,
    };

    // Log the flowiseData object
    console.log(flowiseData);

    // Make a POST request to the Flowise API
    const response = await fetch(
      `${process.env.FLOWISE_URL}/api/v1/prediction/${process.env.FLOW_ID}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.FLOWISE_API_KEY}`,
        },
        body: JSON.stringify(flowiseData),
      }
    );

    // If the response was not successful, throw an error
    if (!response.ok) {
      const responseBody = await response.text();
      throw new Error(
        `HTTP error! Status: ${response.status}, Response: ${responseBody}`
      );
    }

    // Read the response body as text
    const responseBody = await response.text();
    // Log the response body
    console.log(responseBody);

    let data;
    // Try to parse the response data as JSON
    try {
      data = JSON.parse(responseBody); // Parse the response body as JSON
      console.log(data);
    } catch (error) {
      // If an error occurs while parsing, log the error and send a 500 response
      console.error(`Error parsing JSON: ${error.message}`);
      res.status(500).json({ message: `Error parsing JSON: ${error.message}` });
      return;
    }

    // Send a 200 response with the parsed data
    res.status(200).json({ message: data });
  } catch (error) {
    // If an error occurs in the try block, log the error and send a 500 response
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// --- New Controller Functions for DB-driven Chatbot IDs ---

// Function to get the specific flow_id for a given page and state
export const getChatbotByPageAndState = async (req, res) => {
  const { page, state, sector } = req.params;
  const formattedPage = formatPageNumber(page);
  console.log(`[Flowise Controller] Attempting to fetch specific chatbot ID for page: ${formattedPage}, state: ${state}, sector: ${sector || 'null'}`);

  if (!isSupabaseInitialized) {
    console.error("[Flowise Controller] Supabase client not initialized.");
    return res.status(500).json({ error: "Database connection not available." });
  }

  if (!formattedPage || !state) {
    return res.status(400).json({ error: "Page and state parameters are required." });
  }

  console.log(`[getChatbotByPageAndState DEBUG] Querying Supabase for page='${formattedPage}', state='${state}', sector='${sector || 'null'}'`);

  try {
    let query = supabase
      .from('chatbots')
      .select('flow_id')
      .eq('page', formattedPage)
      .eq('state', state);

    // Handle sector filtering - if sector is provided, filter by it, otherwise look for null sectors
    if (sector) {
      query = query.eq('sector', sector);
    } else {
      query = query.is('sector', null);
    }

    query = query.maybeSingle(); // Use maybeSingle() to get one record or null

    console.log(`[getChatbotByPageAndState DEBUG] Executing Supabase query...`);
    const { data, error } = await query;

    // Log the raw result from Supabase
    console.log(`[getChatbotByPageAndState DEBUG] Supabase raw result: data=${JSON.stringify(data)}, error=${JSON.stringify(error)}`);

    if (error) {
      console.error(`[Flowise Controller] Supabase query error for page ${formattedPage}, state ${state}, sector ${sector || 'null'}:`, error);
      return res.status(500).json({ error: error.message });
    }

    if (!data) {
      console.warn(`[Flowise Controller] Chatbot configuration not found for page ${formattedPage}, state ${state}, sector ${sector || 'null'}.`);
      // Return 404 Not Found if no record matches
      return res.status(404).json({ error: `Chatbot configuration not found for page ${formattedPage}, state ${state}, sector ${sector || 'null'}` });
    }

    console.log(`[Flowise Controller] Specific chatbot flow_id fetched successfully for page ${formattedPage}, state ${state}, sector ${sector || 'null'}:`, data.flow_id);
    // Return the flow_id directly in the expected format { flow_id: "..." }
    res.status(200).json({ flow_id: data.flow_id });

  } catch (error) {
    console.error(`[Flowise Controller] Unexpected error fetching specific chatbot data for page ${formattedPage}, state ${state}, sector ${sector || 'null'}:`, error);
    res.status(500).json({ error: "An unexpected error occurred." });
  }
};


// Function to get all chatbot IDs for a specific page
export const getChatbotsByPage = async (req, res) => {
  const { page, sector = 'construction' } = req.params; // Default to 'construction'
  const formattedPage = formatPageNumber(page);
  console.log(`[Flowise Controller] Attempting to fetch chatbot IDs for page: ${formattedPage}, sector: ${sector}`);

  if (!isSupabaseInitialized) {
    console.error("[Flowise Controller] Supabase client not initialized.");
    return res.status(500).json({ error: "Database connection not available." });
  }

  if (!formattedPage) {
    return res.status(400).json({ error: "Page parameter is required." });
  }

  try {
    const { data, error } = await supabase
      .from('chatbots')
      .select('state, flow_id')
      .eq('page', formattedPage)
      .eq('sector', sector); // Filter by sector

    if (error) {
      console.error(`[Flowise Controller] Error fetching data from Supabase for page ${formattedPage}, sector ${sector}:`, error);
      return res.status(500).json({ error: error.message });
    }

    // Format data into { state: flow_id } object
    const pageChatbots = data.reduce((acc, item) => {
      acc[item.state] = item.flow_id;
      return acc;
    }, {});

    console.log(`[Flowise Controller] Chatbot data fetched successfully for page ${formattedPage}, sector ${sector}:`, pageChatbots);
    res.status(200).json(pageChatbots);

  } catch (error) {
    console.error(`[Flowise Controller] Unexpected error fetching chatbot data for page ${formattedPage}, sector ${sector}:`, error);
    res.status(500).json({ error: "An unexpected error occurred." });
  }
};

// Function to update (or insert) the flow_id for a specific page and state
export const updateChatbotFlowId = async (req, res) => {
  const { page, state, sector = 'construction' } = req.params; // Default to 'construction'
  const { flow_id } = req.body; // Get flow_id from request body
  const formattedPage = formatPageNumber(page);

  console.log(`[Flowise Controller] Attempting to update flow_id for page: ${formattedPage}, state: ${state}, sector: ${sector}`);

  if (!isSupabaseInitialized) {
    console.error("[Flowise Controller] Supabase client not initialized.");
    return res.status(500).json({ error: "Database connection not available." });
  }

  if (!formattedPage || !state) {
    return res.status(400).json({ error: "Page and state parameters are required." });
  }
  if (typeof flow_id === 'undefined') {
     // Allow empty string but not undefined/null if we want to clear an ID
    return res.status(400).json({ error: "flow_id is required in the request body." });
  }

  try {
    const { data, error } = await supabase
      .from('chatbots')
      .upsert(
        { page: formattedPage, state: state, sector: sector, flow_id: flow_id }, // Include sector
        { onConflict: 'page, state, sector' } // Specify conflict target including sector
      )
      .select(); // Optionally select the upserted data to return it

    if (error) {
      console.error(`[Flowise Controller] Error upserting data into Supabase for page ${formattedPage}, state ${state}, sector ${sector}:`, error);
      // Log the specific error details if available
      if (error.details) console.error(`[Flowise Controller] Supabase error details: ${error.details}`);
      if (error.hint) console.error(`[Flowise Controller] Supabase error hint: ${error.hint}`);
      return res.status(500).json({ error: error.message });
    }

    console.log(`[Flowise Controller] Chatbot flow_id updated successfully for page ${formattedPage}, state ${state}, sector ${sector}.`);
    // Return the updated/inserted record(s)
    res.status(200).json({ message: 'Chatbot updated successfully', data: data });

  } catch (error) {
    console.error(`[Flowise Controller] Unexpected error updating chatbot data for page ${formattedPage}, state ${state}, sector ${sector}:`, error);
    res.status(500).json({ error: "An unexpected error occurred." });
  }
};

// Function to get ALL chatbot configurations
export const getAllChatbots = async (req, res) => {
  const { sector } = req.query; // Sector is optional for this endpoint
  console.log(`[Flowise Controller] Attempting to fetch all chatbot configurations for sector: ${sector || 'all'}.`);

  if (!isSupabaseInitialized) {
    console.error("[Flowise Controller] Supabase client not initialized.");
    return res.status(500).json({ error: "Database connection not available." });
  }

  try {
    let query = supabase
      .from('chatbots')
      .select('page, state, flow_id, sector') // Select sector as well
      .order('page', { ascending: true })
      .order('state', { ascending: true });

    if (sector) {
      query = query.eq('sector', sector); // Filter by sector if provided
    }

    const { data, error } = await query;

    if (error) {
      console.error(`[Flowise Controller] Error fetching all chatbot data from Supabase for sector ${sector || 'all'}:`, error);
      return res.status(500).json({ error: error.message });
    }

    console.log(`[Flowise Controller] All chatbot data fetched successfully for sector ${sector || 'all'}.`);
    res.status(200).json(data);

  } catch (error) {
    console.error(`[Flowise Controller] Unexpected error fetching all chatbot data for sector ${sector || 'all'}:`, error);
    res.status(500).json({ error: "An unexpected error occurred." });
  }
};

// Function to delete a specific chatbot configuration
export const deleteChatbot = async (req, res) => {
    const { page, state, sector = 'construction' } = req.params; // Default to 'construction'
    const formattedPage = formatPageNumber(page);
    console.log(`[Flowise Controller] Attempting to delete chatbot for page: ${formattedPage}, state: ${state}, sector: ${sector}`);

    if (!isSupabaseInitialized) {
        console.error("[Flowise Controller] Supabase client not initialized.");
        return res.status(500).json({ error: "Database connection not available." });
    }

    if (!formattedPage || !state) {
        return res.status(400).json({ error: "Page and state parameters are required." });
    }

    try {
        const { error } = await supabase
            .from('chatbots')
            .delete()
            .match({ page: formattedPage, state: state, sector: sector }); // Match page, state, and sector for deletion

        if (error) {
            console.error(`[Flowise Controller] Error deleting data from Supabase for page ${formattedPage}, state ${state}, sector ${sector}:`, error);
            return res.status(500).json({ error: error.message });
        }

        console.log(`[Flowise Controller] Chatbot deleted successfully for page ${formattedPage}, state ${state}, sector ${sector}.`);
        // Send 204 No Content on successful deletion, or 200 with a message
        res.status(200).json({ message: 'Chatbot configuration deleted successfully.' });

    } catch (error) {
        console.error(`[Flowise Controller] Unexpected error deleting chatbot data for page ${formattedPage}, state ${state}, sector ${sector}:`, error);
        res.status(500).json({ error: "An unexpected error occurred." });
    }
};

// Function to add a new chatbot configuration
export const addChatbot = async (req, res) => {
    const { page, state, flow_id, sector = 'construction' } = req.body; // Get data from request body, default sector
    const formattedPage = formatPageNumber(page);
    console.log(`[Flowise Controller] Attempting to add chatbot for page: ${formattedPage}, state: ${state}, sector: ${sector}`);

    if (!isSupabaseInitialized) {
        console.error("[Flowise Controller] Supabase client not initialized.");
        return res.status(500).json({ error: "Database connection not available." });
    }

    // Basic validation
    if (!formattedPage || !state || typeof flow_id === 'undefined') {
        return res.status(400).json({ error: "page, state, and flow_id are required in the request body." });
    }

    try {
        // Convert state to lowercase for consistency before inserting
        const stateLower = state.toLowerCase();
        const { data, error } = await supabase
            .from('chatbots')
            .insert([
                { page: formattedPage, state: stateLower, flow_id: flow_id, sector: sector } // Include sector
            ])
            .select(); // Optionally select the inserted data to return it

        if (error) {
            console.error(`[Flowise Controller] Error inserting data into Supabase for page ${formattedPage}, state ${stateLower}, sector ${sector}:`, error);
            // Check for unique constraint violation (duplicate entry)
            if (error.code === '23505') { // PostgreSQL unique violation code
                 return res.status(409).json({ error: `Chatbot configuration for page '${formattedPage}', state '${stateLower}', and sector '${sector}' already exists.` });
            }
            return res.status(500).json({ error: error.message });
        }

        console.log(`[Flowise Controller] Chatbot added successfully for page ${formattedPage}, state ${stateLower}, sector ${sector}.`);
        // Return the newly inserted record(s)
        res.status(201).json({ message: 'Chatbot added successfully', data: data });

    } catch (error) {
        console.error(`[Flowise Controller] Unexpected error adding chatbot data for page ${formattedPage}, state ${state}, sector ${sector}:`, error);
        res.status(500).json({ error: "An unexpected error occurred." });
    }
};


// Note: The old getChatbotIds function is removed as it's replaced by getChatbotsByPage.
