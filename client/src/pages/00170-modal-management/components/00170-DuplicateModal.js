import React, { useState, useEffect, useCallback } from "react";
import Modal from "@components/modal/components/00170-Modal.js"; // Corrected path
import { useModal } from "@components/modal/hooks/00170-useModal.js";
import { addModalConfiguration } from "../../../services/modalConfigService.js";
// Removed import for loadSupabaseSettings as we call RPC directly now
// import { loadSupabaseSettings } from "@common/js/ui/00200-ui-display-supabase.js";
import { getSupabase } from "@common/js/auth/00175-supabase-client.js"; // Import actual Supabase client getter
import "../css/00170-modal-management.css"; // Corrected path to existing CSS

const DuplicateModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  // Destructure props, including existingModals
  const { initialData, onSuccess, existingModals } = modalProps;

  // Separate state for form parts and calculated values
  const [targetPrefix, setTargetPrefix] = useState("");
  const [modalType, setModalType] = useState("01"); // Default to Workspace
  const [description, setDescription] = useState("");
  const [nextSequence, setNextSequence] = useState("001");
  const [generatedKey, setGeneratedKey] = useState("");
  const [generatedPath, setGeneratedPath] = useState("");
  const [displayName, setDisplayName] = useState(""); // Keep display name separate
  // State for other fields copied from initialData
  const [otherFields, setOtherFields] = useState({});

  // State for page list fetching
  const [pagesList, setPagesList] = useState([]);
  const [pagesLoading, setPagesLoading] = useState(true); // Start loading until auth state known
  const [pagesError, setPagesError] = useState(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [needsRebuild, setNeedsRebuild] = useState(false);
  const [copyPrompt, setCopyPrompt] = useState(""); // State for the copy prompt

  // State for Supabase client and user data
  const [supabase, setSupabase] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  // Fetch Supabase client on mount
  useEffect(() => {
    let isMounted = true;
    const getClient = async () => {
        console.log("[DuplicateModal] Attempting to fetch Supabase client...");
        try {
            const client = await getSupabase();
            if (isMounted) {
                setSupabase(client);
                console.log("[DuplicateModal] Supabase client state SET:", !!client);
                if (!client) {
                    setPagesError("Supabase client not available.");
                    setPagesLoading(false);
                }
            }
        } catch (error) {
            console.error("[DuplicateModal] Error fetching Supabase client:", error);
            if (isMounted) {
                setPagesError("Error initializing Supabase client.");
                setPagesLoading(false);
            }
        }
    };
    getClient();
    return () => { isMounted = false; };
  }, []);

   // --- Define fetchPages as a separate async function ---
  // --- Define fetchPages to call the new RPC function ---
  const fetchPages = useCallback(
    async (supabaseClient) => { // No longer needs user object
      let isMounted = true;
      console.log("[DuplicateModal] fetchPages called (using get_top_level_pages RPC).");

      setPagesLoading(true);
      setPagesError(null);

      if (!supabaseClient) {
          console.error("[DuplicateModal] fetchPages: Supabase client is not available.");
          setPagesError("Supabase client not ready.");
          setPagesLoading(false);
          return;
      }

      try {
        // Call the new RPC function directly
        const { data: fetchedPages, error: rpcError } = await supabaseClient.rpc('get_top_level_pages');

        if (rpcError) {
          console.error("[DuplicateModal] RPC Error fetching page list:", rpcError);
          throw new Error(`RPC Error: ${rpcError.message}`);
        }

        console.log("[DuplicateModal] Raw pages received from RPC:", fetchedPages);

        if (!fetchedPages) {
          console.warn("[DuplicateModal] get_top_level_pages RPC returned null or undefined.");
          if (isMounted) {
            setPagesList([]);
            setPagesError("Failed to load page list: No pages returned from RPC.");
          }
          return;
        }

        // Map the result (already filtered by the RPC function)
        const pages = fetchedPages.map((page) => ({
            prefix: page.section_id, // Use the column names returned by the RPC
            name: page.section_name || `Unnamed (${page.section_id})`,
          }));
          // Sorting is handled by the RPC function's ORDER BY clause

        console.log("[DuplicateModal] Mapped pages for dropdown:", pages);
        if (isMounted) {
            setPagesList(pages);
            // Set initial target prefix based on fetched pages and initialData
            if (initialData?.target_page_prefix && pages.some(p => p.prefix === initialData.target_page_prefix)) {
                setTargetPrefix(initialData.target_page_prefix);
            } else if (pages.length > 0) {
                setTargetPrefix(pages[0].prefix); // Default to first page if initial not found or not set
            } else {
                setTargetPrefix(""); // No pages available
            }
        }

      } catch (err) {
        console.error("[DuplicateModal] Error in fetchPages:", err);
        if (isMounted) {
          setPagesError(`Failed to load page list: ${err.message}`);
          setPagesList([]);
        }
      } finally {
        console.log("[DuplicateModal] fetchPages finished.");
        if (isMounted) setPagesLoading(false);
      }
    },
    [initialData] // Keep initialData dependency for setting the initial prefix
  );

  // Listen to auth state changes
  useEffect(() => {
    if (!supabase) {
        console.log("[DuplicateModal] Auth listener waiting for Supabase client...");
        setPagesLoading(true);
        setPagesError(null);
        return;
    }

    console.log("[DuplicateModal] Setting up onAuthStateChange listener.");
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
        console.log(`[DuplicateModal] Auth Event: ${event}`, "Session available:", !!session);

        if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION') {
            console.log("[DuplicateModal] Auth Event: SIGNED_IN or INITIAL_SESSION. Fetching user via getUser().");
            const { data: { user }, error: getUserError } = await supabase.auth.getUser();

            if (getUserError) {
                console.error("[DuplicateModal] Error calling getUser() after auth event:", getUserError);
                setCurrentUser(null);
                setPagesList([]);
                setPagesError("Failed to verify user session.");
                setPagesLoading(false);
            } else if (user) {
                console.log("[DuplicateModal] Auth Event: User confirmed via getUser(). Setting currentUser and calling fetchPages.");
                setCurrentUser(user);
                // Call fetchPages with just the supabase client now
                await fetchPages(supabase);
            } else {
                 console.warn("[DuplicateModal] Auth Event: SIGNED_IN/INITIAL_SESSION but getUser() returned no user. Setting error.");
                 setCurrentUser(null);
                 setPagesList([]);
                 setPagesError("No active user session found. Please log in.");
                 setPagesLoading(false);
            }
        } else if (event === 'SIGNED_OUT') {
            console.log("[DuplicateModal] Auth Event: SIGNED_OUT. Clearing user and setting error.");
            setCurrentUser(null);
            setPagesList([]);
            setPagesError("No active user session found. Please log in.");
            setPagesLoading(false);
        } else {
             console.log("[DuplicateModal] Auth Event: Other event type -", event);
        }
    });

    // Cleanup subscription on component unmount
    return () => {
        console.log("[DuplicateModal] Cleaning up Auth listener.");
        subscription?.unsubscribe();
    };
  }, [supabase, fetchPages]); // Rerun when supabase client is ready or fetchPages definition changes


  // Initialize form state (runs after initialData is available)
  useEffect(() => {
    if (initialData) {
      // Pre-fill prefix from original, but allow user to change
      if (pagesList.length > 0 || pagesError) {
          setTargetPrefix(initialData.target_page_prefix || (pagesList.length > 0 ? pagesList[0].prefix : ""));
      }
      // Copy other non-key fields
      setOtherFields({
        target_state: initialData.target_state || "",
        chatbot_id: initialData.chatbot_id || "",
        integration_type: initialData.integration_type || "None",
        interaction_style: initialData.interaction_style || "Input Form",
      });
      // Clear fields specific to the new modal
      setModalType("01");
      setDescription("");
      setDisplayName("");
      setNextSequence("001");
      setGeneratedKey("");
      setGeneratedPath("");
    }
  }, [initialData, pagesList, pagesError]);


  // Helper to format sequence number
  const formatSequence = (num) => {
    return String(num).padStart(3, "0");
  };

  // Helper to convert description to PascalCase
  const toPascalCase = (str) => {
    if (!str) return "";
    return str
      .split(/[-_]/)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join("");
  };

  // Calculate next sequence
  useEffect(() => {
    if (!targetPrefix || !modalType || !existingModals) {
      setNextSequence("001");
      return;
    }
    const prefix = targetPrefix;
    const type = modalType;
    let maxSequence = 0;
    existingModals.forEach((modal) => {
      if (modal.modal_key) {
        const match = modal.modal_key.match(/^(\d{4})-(\d{2})-(\d{3})-(.+)$/);
        if (match) {
          const [, existingPrefix, existingType, existingSequenceStr] = match;
          if (existingPrefix === prefix && existingType === type) {
            const existingSequence = parseInt(existingSequenceStr, 10);
            if (!isNaN(existingSequence) && existingSequence > maxSequence) {
              maxSequence = existingSequence;
            }
          }
        }
      }
    });
    const nextSeqNum = maxSequence + 1;
    setNextSequence(formatSequence(nextSeqNum));
  }, [targetPrefix, modalType, existingModals]);

  // Generate key and path
  useEffect(() => {
    const prefix = targetPrefix;
    const type = modalType;
    const sequence = nextSequence;
    const desc = description;
    const componentName = toPascalCase(desc);
    if (prefix && type && sequence && desc && componentName) {
      const key = `${prefix}-${type}-${sequence}-${desc}`;
      const path = `@pages/${prefix}/components/modals/${prefix}-${type}-${sequence}-${componentName}.js`;
      setGeneratedKey(key);
      setGeneratedPath(path);
    } else {
      setGeneratedKey("");
      setGeneratedPath("");
    }
  }, [targetPrefix, modalType, nextSequence, description]);

  // Handle changes for other fields
  const handleOtherFieldChange = (e) => {
    const { name, value } = e.target;
    setOtherFields((prev) => ({ ...prev, [name]: value }));
  };

  // Handle form submission
  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setError(null);
      setIsLoading(true);
      setNeedsRebuild(false);
      setCopyPrompt("");

      if (!generatedKey || !displayName || !generatedPath || !targetPrefix) {
        setError("Prefix, Type, Description, Display Name are required.");
        setIsLoading(false);
        return;
      }

      const dataToSubmit = {
        modal_key: generatedKey,
        display_name: displayName,
        component_path: generatedPath,
        target_page_prefix: targetPrefix,
        ...otherFields,
        is_legacy: false,
      };

      console.log("[DuplicateModal] Submitting generated data:", dataToSubmit);

      try {
        await addModalConfiguration(dataToSubmit);
        console.log("[DuplicateModal] Configuration duplicated successfully.");
        setNeedsRebuild(true);
        setError(null);

        const sourcePath = initialData?.component_path; // Get source path from initial data
        const destinationPath = dataToSubmit.component_path;

        if (sourcePath && destinationPath && sourcePath !== destinationPath) {
          // Describe the target page generically using the prefix
          const targetPageDescription = `the main page component file for the target page (prefix: ${targetPrefix})`;

          // Generate the button code snippet using backticks and template literals
          const buttonCodeSnippet = `
<button
  type="button"
  className="A-${targetPrefix}-modal-trigger-button" {/* Adjust class if needed */}
  onClick={() =>
    openModal("${generatedKey}", { triggerPage: '${targetPrefix}' }) {/* Use targetPrefix for triggerPage? */}
  }
>
  ${displayName} {/* Use the display name */}
</button>
`.trim(); // Trim leading/trailing whitespace

          // Generate the combined prompt using backticks and markdown
          const prompt = `**Next Steps:**

1.  **Copy Component File:**
    Please copy the component file from:
    \`${sourcePath}\`
    to:
    \`${destinationPath}\`

2.  **Add Trigger Button:**
    Please add the following button code to the appropriate section (e.g., within the correct state conditional) in ${targetPageDescription}:

    \`\`\`html
    ${buttonCodeSnippet}
    \`\`\`
`; // Use markdown code block

          setCopyPrompt(prompt); // Set the combined prompt
        } else if (sourcePath && destinationPath && sourcePath === destinationPath) {
          setCopyPrompt("Note: Component path is the same as the original. Button addition instructions not generated.");
        } else {
          setCopyPrompt("Could not generate copy/button prompt (missing source or destination path).");
        }


        if (onSuccess) onSuccess(); // Call success callback if provided
      } catch (err) {
        console.error("[DuplicateModal] Error duplicating config:", err);
        setError(`Failed to duplicate: ${err.message || "Unknown error"}`);
        setNeedsRebuild(false);
      } finally {
        setIsLoading(false);
      }
    },
    [generatedKey, displayName, generatedPath, targetPrefix, otherFields, initialData, addModalConfiguration, onSuccess, closeModal]
  );

  // Handle modal close
  const handleClose = () => {
    setError(null);
    setNeedsRebuild(false);
    setCopyPrompt("");
    closeModal();
  };

  return (
    <Modal>
      <div className="modal-form-container">
        <h2>Duplicate Modal Configuration</h2>
        {initialData ? (
          <form onSubmit={handleSubmit}>
            <p>Duplicating: <strong>{initialData.display_name}</strong> (<code>{initialData.modal_key}</code>).</p>
            <p>Define properties for the new modal. Key and Path are generated.</p>

            <div className="form-group">
              <label htmlFor="target_page_prefix">Target Page*:</label>
              {pagesLoading ? (
                <input type="text" value="Loading pages..." disabled />
              ) : pagesError ? (
                <input type="text" value={`Error: ${pagesError}`} disabled style={{ color: "red" }} />
              ) : (
                <select id="target_page_prefix" name="target_page_prefix" value={targetPrefix} onChange={(e) => setTargetPrefix(e.target.value)} required disabled={pagesList.length === 0}>
                  {pagesList.length === 0 && (<option value="">No pages available</option>)}
                  {/* Display only the formatted name (page.name), use prefix (page.prefix) as the value */}
                  {pagesList.map((page) => (<option key={page.prefix} value={page.prefix}>{page.name}</option>))}
                </select>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="modalType">Modal Type*:</label>
              <select id="modalType" name="modalType" value={modalType} onChange={(e) => setModalType(e.target.value)} required>
                <option value="01">01 - Workspace</option>
                <option value="02">02 - Upsert</option>
                <option value="03">03 - Agent</option>
              </select>
            </div>

            <div className="form-group">
              <label>Next Sequence Number:</label>
              <input type="text" value={nextSequence} readOnly disabled />
              <small>Calculated based on prefix and type.</small>
            </div>

            <div className="form-group">
              <label htmlFor="description">Description*:</label>
              <input type="text" id="description" name="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g., RiskWorkspace" required />
              <small>Used for Key and Path generation.</small>
            </div>

            <div className="form-group">
              <label>Generated Modal Key:</label>
              <input type="text" value={generatedKey} readOnly disabled />
            </div>

            <div className="form-group">
              <label>Generated Component Path:</label>
              <input type="text" value={generatedPath} readOnly disabled />
              <p className="form-note">Ensure you manually create this file.</p>
            </div>

            <div className="form-group">
              <label htmlFor="display_name">Display Name*:</label>
              <input type="text" id="display_name" name="display_name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="User-friendly name" required />
            </div>

            <hr style={{ margin: "20px 0" }} />
            <p>Optional Fields:</p>

            <div className="form-group">
              <label htmlFor="target_state">Target State:</label>
              <input type="text" id="target_state" name="target_state" value={otherFields.target_state || ""} onChange={handleOtherFieldChange} placeholder="e.g., editingItem" />
            </div>
            <div className="form-group">
              <label htmlFor="chatbot_id">Chatbot ID:</label>
              <input type="text" id="chatbot_id" name="chatbot_id" value={otherFields.chatbot_id || ""} onChange={handleOtherFieldChange} />
            </div>
            <div className="form-group">
              <label htmlFor="integration_type">Integration Type:</label>
              <select id="integration_type" name="integration_type" value={otherFields.integration_type || "None"} onChange={handleOtherFieldChange}>
                <option value="None">None</option> <option value="Flowise">Flowise</option> <option value="n8n">n8n</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="interaction_style">Interaction Style:</label>
              <select id="interaction_style" name="interaction_style" value={otherFields.interaction_style || "Input Form"} onChange={handleOtherFieldChange}>
                <option value="Input Form">Input Form</option> <option value="No Input Form">No Input Form</option>
              </select>
            </div>

            {error && <p className="error-message">{error}</p>}

            {needsRebuild && (
              <div className="success-message" style={{ marginTop: '15px', padding: '10px', border: '1px solid green', backgroundColor: '#e8f5e9' }}>
                <p><strong>Success!</strong> Config saved.</p>
                {copyPrompt && (
                  <>
                    <p><strong>Next Step:</strong></p>
                    <p>Ask me to create the component file:</p>
                    <pre style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word', backgroundColor: '#f0f0f0', padding: '8px', borderRadius: '4px', marginTop: '5px' }}>
                      <code>{copyPrompt}</code>
                    </pre>
                  </>
                )}
                 <p style={{marginTop: '10px'}}>A <strong>rebuild</strong> is required.</p>
              </div>
            )}

            <div className="form-actions">
              <button type="submit" disabled={isLoading || needsRebuild}>
                {isLoading ? "Duplicating..." : "Confirm Duplicate"}
              </button>
              <button type="button" onClick={handleClose} disabled={isLoading}>
                {needsRebuild ? "Close" : "Cancel"}
              </button>
            </div>
          </form>
        ) : (
          <p>Loading original modal data...</p>
        )}
      </div>
    </Modal>
  );
};

export default DuplicateModal;
