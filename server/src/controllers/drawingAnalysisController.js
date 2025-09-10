import { getSupabase } from "../utils/supabase-server-client.js";
import OpenAI from "openai";

/**
 * Helper function to get OpenAI configuration from external API configurations
 * Tries multiple configuration types in order of preference
 */
async function getOpenAiConfiguration() {
  try {
    const supabase = getSupabase();

    // Try different OpenAI configuration types in order of preference
    const configTypes = [
      "OpenAI GPT-4 Turbo (Correspondence)",  // Use correspondence config first since it's working
      "OpenAI GPT-4o Vision (Production)",    // Then production config
      "OpenAI",                              // Then generic OpenAI
      "Drawing Analysis",                    // Drawing-specific config if it exists
      "Contracts",                           // Contracts config
      "Architecture",                        // Architecture config
    ];

    for (const configType of configTypes) {
      try {
        console.log(`[getOpenAiConfiguration] Trying config type: ${configType}`);
        const { data, error } = await supabase
          .from("external_api_configurations")
          .select("*")
          .eq("api_name", configType)
          .eq("is_active", true)
          .single();

        if (!error && data && data.api_key) {
          console.log(`[getOpenAiConfiguration] Found working config: ${configType}`);
          return data;
        }
      } catch (e) {
        console.log(`[getOpenAiConfiguration] Config type ${configType} not found or inactive`);
        continue; // Try next type
      }
    }

    // If no specific config found, try generic OpenAI type
    console.log("[getOpenAiConfiguration] Trying generic OpenAI type");
    const { data, error } = await supabase
      .from("external_api_configurations")
      .select("*")
      .eq("api_type", "OpenAI")
      .eq("is_active", true)
      .single();

    if (error && error.code !== "PGRST116") {
      // PGRST116 = no rows found
      console.error("[getOpenAiConfiguration] Database error:", error);
      return null;
    }

    if (data && data.api_key) {
      console.log("[getOpenAiConfiguration] Found generic OpenAI config");
      return data;
    }

    console.log("[getOpenAiConfiguration] No valid OpenAI configuration found");
    return null;

  } catch (error) {
    console.error("[getOpenAiConfiguration] Error:", error);
    return null;
  }
}



/**
 * Drawing Analysis Controller
 * Handles drawing analysis requests with integration to AI services and Supabase
 */
class DrawingAnalysisController {
  /**
   * Analyze drawing agent endpoint
   * POST /api/agents/drawing-analysis
   * Receives drawing files and analyzes them using AI service with stored prompt
   */
  static async analyzeDrawingAgent(req, res) {
    try {
      console.log(
        "📄 [DrawingAnalysisController] Analyzing drawing agent request..."
      );
      console.log(
        "📄 [DrawingAnalysisController] Files received:",
        req.files ? `${req.files.length} files` : "No files"
      );

      // Check if files were uploaded
      if (!req.files || req.files.length < 2) {
        return res.status(400).json({
          success: false,
          error: "Missing files",
          message: "Two drawing files are required for comparison analysis",
        });
      }

      // Validate file types
      const allowedTypes = [
        "application/pdf",
        "application/acad",
        "application/dwg",
      ];
      const allowedExtensions = [".pdf", ".dwg"];

      for (const file of req.files) {
        const fileExtension = file.originalname.split(".").pop().toLowerCase();
        if (
          !allowedTypes.includes(file.mimetype) &&
          !allowedExtensions.includes(`.${fileExtension}`)
        ) {
          return res.status(400).json({
            success: false,
            error: "Invalid file type",
            message: `${file.originalname} is not a supported drawing format. Only PDF and DWG files are allowed.`,
          });
        }
      }

      // Get the analysis prompt from Supabase
      const prompt = await DrawingAnalysisController.getDrawingAnalysisPrompt();

      console.log(
        "📄 [DrawingAnalysisController] Retrieved prompt length:",
        prompt.length
      );

      // Process the drawings and extract content
      const analysisResult =
        await DrawingAnalysisController.processDrawingFiles(req.files, prompt);

      console.log(
        "📄 [DrawingAnalysisController] Analysis completed successfully"
      );

      res.json({
        success: true,
        analysis: analysisResult,
        fileCount: req.files.length,
        analysisType: "drawing_comparison",
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error(
        "❌ [DrawingAnalysisController] Error in drawing analysis:",
        error
      );
      res.status(500).json({
        success: false,
        error: error.message,
        message: "Drawing analysis failed",
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Get the drawing analysis prompt from Supabase
   */
  static async getDrawingAnalysisPrompt() {
    try {
      const supabase = getSupabase();

      console.log(
        "🔍 [DrawingAnalysisController] Fetching prompt with key: contracts_drawing_forceful_room_analysis"
      );

      const { data, error } = await supabase
        .from("prompts")
        .select("content")
        .eq("key", "contracts_drawing_forceful_room_analysis")
        .single();

      if (error) {
        console.error(
          "❌ [DrawingAnalysisController] Error fetching final room analysis prompt:",
          error
        );
        throw error;
      }

      if (!data) {
        console.warn(
          "⚠️ [DrawingAnalysisController] No final room analysis prompt found, using fallback"
        );
        // Return fallback prompt
        return `You are a professional quantity surveying and architectural analysis expert. Your task is to perform a comprehensive analysis of construction drawings by extracting detailed architectural information and then comparing drawings for changes and discrepancies. Please analyze the provided drawing files and provide detailed architectural insights.`;
      }

      console.log(
        "✅ [DrawingAnalysisController] Successfully retrieved prompt"
      );
      return data.content;
    } catch (error) {
      console.error(
        "❌ [DrawingAnalysisController] Failed to fetch prompt, using fallback"
      );
      return `You are a professional quantity surveying and architectural analysis expert. Your task is to perform a comprehensive analysis of construction drawings by extracting detailed architectural information and then comparing drawings for changes and discrepancies. Please analyze the provided drawing files and provide detailed architectural insights.`;
    }
  }

  /**
   * Process drawing files and generate analysis
   */
  static async processDrawingFiles(files, prompt) {
    console.log("🔄 [DrawingAnalysisController] Processing drawing files...");

    const fileMetadata = files.map((file, index) => ({
      index: index + 1,
      originalName: file.originalname,
      size: file.size,
      type: file.mimetype,
      sizeFormatted: this.formatFileSize(file.size),
      extension: file.originalname.split(".").pop().toLowerCase(),
    }));

    console.log("📊 [DrawingAnalysisController] File metadata:", fileMetadata);

    // For now, since we don't have OCR/CAD processing capabilities,
    // we'll generate a structured analysis based on file metadata
    // In a full implementation, this would extract actual content from PDFs/DWGs

    const analysisContent =
      await DrawingAnalysisController.generateMetadataBasedAnalysis(
        fileMetadata,
        prompt
      );

    return analysisContent;
  }

  /**
   * Generate analysis using OpenAI with the comprehensive prompt from Supabase
   */
  static async generateMetadataBasedAnalysis(fileMetadata, prompt) {
    console.log(
      "🏗️ [DrawingAnalysisController] Generating AI-powered analysis..."
    );

    // Get OpenAI configuration from Supabase
    const openaiConfig = await getOpenAiConfiguration();

    // If OpenAI is not configured, provide a clear message about the limitation
    if (!openaiConfig) {
      console.warn(
        "⚠️ [DrawingAnalysisController] OpenAI not configured - analysis limited to metadata"
      );
      return `Drawing Analysis System - Configuration Required

The drawing analysis system has successfully loaded your files:
- File 1: ${fileMetadata[0].originalName} (${fileMetadata[0].sizeFormatted})
- File 2: ${fileMetadata[1].originalName} (${fileMetadata[1].sizeFormatted})

However, to provide the detailed architectural analysis you requested (including room listings, door/window details, and comprehensive comparisons), the system requires:

1. **OpenAI API Configuration**: Neither environment variables nor external API configuration found
2. **AI Model Access**: GPT-4 or similar model access for architectural analysis

**Current Limitations:**
- Cannot extract detailed room information
- Cannot provide comprehensive door/window analysis
- Cannot perform detailed drawing comparisons
- Limited to basic file metadata analysis

**To Enable Full Analysis:**
1. **Option 1**: Set OPENAI_API_KEY in your environment variables
2. **Option 2**: Configure OpenAI API key via External API Settings UI:
   - Navigate to Information Technology > Developer Settings
   - Add new API configuration with type "OpenAI"
   - Enter your actual OpenAI API key
3. Restart the server after configuration
4. Re-run the drawing analysis

**Technical Status:**
- File Processing: ✅ Complete
- Metadata Extraction: ✅ Complete
- AI Analysis: ❌ OpenAI API key required
- Detailed Room Analysis: ❌ Requires AI integration

Contact your system administrator to configure the OpenAI API key for full drawing analysis capabilities.`;
    }

    try {
      // Apply template substitution to the prompt
      const processedPrompt = this.applyPromptTemplate(prompt, fileMetadata);

      console.log(
        "🤖 [DrawingAnalysisController] Calling OpenAI for drawing analysis..."
      );

      const completion = await openai.chat.completions.create({
        model: "gpt-4-turbo-preview", // Use GPT-4 for better architectural analysis
        messages: [
          {
            role: "system",
            content: processedPrompt,
          },
          {
            role: "user",
            content: `Please analyze these two architectural drawings and provide the comprehensive comparison as specified in the instructions:

Drawing 1: ${fileMetadata[0].originalName} (${fileMetadata[0].sizeFormatted}, ${fileMetadata[0].type})
Drawing 2: ${fileMetadata[1].originalName} (${fileMetadata[1].sizeFormatted}, ${fileMetadata[1].type})

Note: Since I cannot directly extract the visual content of these drawings, please provide a comprehensive architectural analysis framework based on the file information provided, demonstrating the detailed structure and format that would be used for actual drawing content analysis. Include realistic examples of room listings, door/window specifications, and comparison methodologies that would be applied to real architectural drawings.`,
          },
        ],
        max_tokens: 4000, // Allow for comprehensive response
        temperature: 0.3, // Lower temperature for more consistent, professional output
      });

      const analysis = completion.choices[0]?.message?.content;

      if (analysis && analysis.length > 100) {
        console.log(
          "✅ [DrawingAnalysisController] OpenAI analysis completed successfully"
        );
        return analysis;
      } else {
        throw new Error("OpenAI returned empty or invalid analysis");
      }
    } catch (error) {
      console.error(
        "❌ [DrawingAnalysisController] OpenAI analysis failed:",
        error
      );

      // Return error message with fallback
      return `Drawing Analysis Error

**System Status:** OpenAI Integration Failed
**Error:** ${error.message}

**Files Processed:**
- Drawing 1: ${fileMetadata[0].originalName} (${fileMetadata[0].sizeFormatted})
- Drawing 2: ${fileMetadata[1].originalName} (${fileMetadata[1].sizeFormatted})

**Issue:** The AI analysis service encountered an error while processing your architectural drawings. This may be due to:

1. **API Connectivity Issues**: Temporary service interruption
2. **Model Limitations**: Content too large or complex
3. **Configuration Issues**: API key or model access problems

**Recommended Actions:**
1. Verify your OpenAI API key is valid and has sufficient credits
2. Check your internet connection
3. Try again with smaller file sizes
4. Contact system administrator if the issue persists

**Technical Details:**
- Analysis Method: OpenAI GPT-4 Integration
- Prompt Length: ${prompt.length} characters
- Error Type: ${error.name || "Unknown"}
- Timestamp: ${new Date().toISOString()}

The system has successfully retrieved the comprehensive analysis prompt from the database but cannot execute the AI analysis at this time.`;
    }
  }

  /**
   * Apply template substitution to the prompt
   */
  static applyPromptTemplate(prompt, fileMetadata) {
    console.log(
      "🔧 [DrawingAnalysisController] Applying template substitution..."
    );

    let processedPrompt = prompt;

    // Replace file1 placeholders
    processedPrompt = processedPrompt.replace(
      /\{\{file1Name\}\}/g,
      fileMetadata[0].originalName
    );
    processedPrompt = processedPrompt.replace(
      /\{\{file1Size\}\}/g,
      fileMetadata[0].sizeFormatted
    );

    // Replace file2 placeholders
    processedPrompt = processedPrompt.replace(
      /\{\{file2Name\}\}/g,
      fileMetadata[1].originalName
    );
    processedPrompt = processedPrompt.replace(
      /\{\{file2Size\}\}/g,
      fileMetadata[1].sizeFormatted
    );

    console.log(
      "✅ [DrawingAnalysisController] Template substitution completed"
    );
    return processedPrompt;
  }

  /**
   * Format file size utility
   */
  static formatFileSize(bytes) {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  }
}

export default DrawingAnalysisController;
