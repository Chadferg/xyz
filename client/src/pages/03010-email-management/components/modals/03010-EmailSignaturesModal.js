import React, { useState, useEffect } from "react";
import { Modal, Button, Form, Alert, Tab, Tabs } from "react-bootstrap";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

const EmailSignaturesModal = ({ show, onHide, currentUser }) => {
  const [signatures, setSignatures] = useState([]);
  const [activeTab, setActiveTab] = useState("personal");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [supabaseClient, setSupabaseClient] = useState(null);

  // Initialize Supabase client
  useEffect(() => {
    const initializeClient = async () => {
      console.log("[EmailSignatures] Initializing Supabase client...");
      try {
        const client = await supabaseClientModule.getSupabase();
        console.log("[EmailSignatures] Supabase client obtained:", !!client);
        console.log("[EmailSignatures] Client methods available:", {
          from: typeof client?.from,
          auth: typeof client?.auth,
          rpc: typeof client?.rpc,
        });
        setSupabaseClient(client);
      } catch (err) {
        console.error(
          "[EmailSignatures] Error initializing Supabase client:",
          err
        );
        setError("Failed to initialize database connection");
      }
    };
    initializeClient();
  }, []);

  // Load signatures
  useEffect(() => {
    console.log("[EmailSignatures] Load effect triggered:", {
      supabaseClient: !!supabaseClient,
      currentUser: !!currentUser,
      userId: currentUser?.id,
      show,
    });

    if (!supabaseClient) {
      console.log("[EmailSignatures] Missing Supabase client");
      return;
    }

    // Create development user if none exists
    const developmentUser = currentUser || {
      id: "12345678-1234-1234-1234-123456789012", // UUID format for user_id
      email: "dev@example.com",
      user_metadata: {
        full_name: "Development User",
      },
    };

    console.log("[EmailSignatures] Using user for signatures:", {
      id: developmentUser.id,
      email: developmentUser.email,
      isDevelopment: !currentUser,
    });

    const loadSignatures = async () => {
      console.log("[EmailSignatures] Starting to load signatures...");
      setIsLoading(true);
      setError(null);

      try {
        console.log(
          "[EmailSignatures] Querying email_signatures table for user:",
          developmentUser.id
        );

        const { data, error } = await supabaseClient
          .from("email_signatures")
          .select("*")
          .eq("user_id", developmentUser.id);

        console.log("[EmailSignatures] Query result:", { data, error });

        if (error) {
          console.error("[EmailSignatures] Database error:", error);
          throw error;
        }

        console.log(
          "[EmailSignatures] Successfully loaded signatures:",
          data?.length || 0
        );

        // If no signatures exist for development user, create default ones
        if (!data || data.length === 0) {
          console.log(
            "[EmailSignatures] No signatures found, creating development defaults..."
          );
          const defaultSignatures = [
            {
              user_id: developmentUser.id,
              type: "personal",
              content: `Best regards,\n${developmentUser.user_metadata?.full_name || "Development User"}\nSoftware Developer\nConstruct AI`,
              is_default: true,
            },
            {
              user_id: developmentUser.id,
              type: "company",
              content:
                "Construct AI\nInnovative Construction Technology\ninfo@constructai.com | www.constructai.com",
              is_default: false,
            },
          ];

          try {
            const { data: insertedData, error: insertError } =
              await supabaseClient
                .from("email_signatures")
                .insert(defaultSignatures)
                .select();

            if (insertError) {
              // Check if it's an expected RLS or constraint error
              if (
                insertError.code === "42501" ||
                insertError.code === "23503" ||
                insertError.code === "23514"
              ) {
                console.log(
                  "[EmailSignatures] Database access restricted, using local signatures (expected in development)"
                );
              } else {
                console.error(
                  "[EmailSignatures] Unexpected database error:",
                  insertError
                );
              }
              throw insertError;
            }

            console.log(
              "[EmailSignatures] Created default signatures:",
              insertedData
            );
            setSignatures(insertedData);
          } catch (insertError) {
            // Suppress expected errors, only log unexpected ones
            if (
              insertError.code !== "42501" &&
              insertError.code !== "23503" &&
              insertError.code !== "23514"
            ) {
              console.error(
                "[EmailSignatures] Unexpected database error:",
                insertError
              );
            }
            // Fall back to local signatures if database insert fails
            setSignatures(
              defaultSignatures.map((sig, index) => ({
                ...sig,
                id: `local-${sig.type}-${Date.now()}-${index}`, // Use timestamp to avoid UUID conflicts
                isLocal: true, // Mark as local-only
              }))
            );
          }
        } else {
          setSignatures(data);
        }
      } catch (err) {
        // Suppress expected errors, only log unexpected ones
        if (
          err.code !== "42501" &&
          err.code !== "23503" &&
          err.code !== "23514"
        ) {
          console.error(
            "[EmailSignatures] Unexpected error loading signatures:",
            err
          );
          console.error("[EmailSignatures] Error details:", {
            message: err.message,
            code: err.code,
            details: err.details,
            hint: err.hint,
          });
        } else {
          console.log(
            "[EmailSignatures] Database access restricted, using local mode (expected in development)"
          );
        }

        // Even if database fails, provide default signatures so UI works
        console.log("[EmailSignatures] Providing fallback signatures...");
        const fallbackSignatures = [
          {
            id: "fallback-personal",
            user_id: developmentUser.id,
            type: "personal",
            content: `Best regards,\n${developmentUser.user_metadata?.full_name || "Development User"}\nSoftware Developer\nConstruct AI`,
            is_default: true,
            isLocal: true,
          },
          {
            id: "fallback-company",
            user_id: developmentUser.id,
            type: "company",
            content:
              "Construct AI\nInnovative Construction Technology\ninfo@constructai.com | www.constructai.com",
            is_default: false,
            isLocal: true,
          },
        ];

        setSignatures(fallbackSignatures);
        setError(
          `Database connection failed. Using local signatures only. Error: ${err.message}`
        );
      } finally {
        setIsLoading(false);
      }
    };

    if (show) {
      console.log("[EmailSignatures] Modal is shown, loading signatures...");
      loadSignatures();
    }
  }, [show, supabaseClient, currentUser]);

  const handleSaveSignature = async (signature) => {
    console.log("[EmailSignatures] Starting to save signature:", signature);
    console.log("[EmailSignatures] Current user:", currentUser?.id);
    console.log(
      "[EmailSignatures] Supabase client available:",
      !!supabaseClient
    );

    setIsLoading(true);
    setError(null);
    setSuccess(null);

    // Use development user if no current user
    const userToSave = currentUser || {
      id: "12345678-1234-1234-1234-123456789012", // UUID format for user_id
      email: "dev@example.com",
    };

    console.log("[EmailSignatures] Saving for user:", userToSave.id);

    // Only skip database if no client available
    if (!supabaseClient) {
      console.log(
        "[EmailSignatures] Saving locally only (no database connection)"
      );
      setTimeout(() => {
        const localResult = {
          id: signature.id || `local-${signature.type}-${Date.now()}`,
          content: signature.content,
          is_default: signature.is_default,
          type: signature.type,
          user_id: userToSave.id,
          isLocal: true,
        };

        if (signature.id) {
          setSignatures(
            signatures.map((s) => (s.id === signature.id ? localResult : s))
          );
        } else {
          setSignatures([...signatures, localResult]);
        }

        setSuccess("Signature saved locally (database unavailable)");
        setTimeout(() => setSuccess(null), 3000);
        setIsLoading(false);
      }, 500);
      return;
    }

    try {
      let result;

      // Check if this is a real database ID or a local ID
      const isLocalId = !signature.id || signature.id.startsWith("local-") || signature.id.startsWith("fallback-");
      
      if (signature.id && !isLocalId) {
        console.log(
          "[EmailSignatures] Updating existing signature with ID:",
          signature.id
        );

        const updateData = {
          content: signature.content,
          is_default: signature.is_default,
          type: signature.type,
        };

        console.log("[EmailSignatures] Update data:", updateData);

        const { data, error } = await supabaseClient
          .from("email_signatures")
          .update(updateData)
          .eq("id", signature.id)
          .eq("user_id", userToSave.id) // Ensure user can only update their own signatures
          .select();

        console.log("[EmailSignatures] Update result:", { data, error });

        if (error) {
          console.error("[EmailSignatures] Update error:", error);
          throw error;
        }

        if (!data || data.length === 0) {
          throw new Error(
            "No signature was updated. You may not have permission to update this signature."
          );
        }

        result = data[0];
        console.log("[EmailSignatures] Updated signature:", result);
        setSignatures(
          signatures.map((s) => (s.id === signature.id ? result : s))
        );
      } else {
        console.log("[EmailSignatures] Creating new signature");

        const insertData = {
          content: signature.content,
          is_default: signature.is_default,
          type: signature.type,
          user_id: userToSave.id,
        };

        console.log("[EmailSignatures] Insert data:", insertData);

        const { data, error } = await supabaseClient
          .from("email_signatures")
          .insert([insertData])
          .select();

        console.log("[EmailSignatures] Insert result:", { data, error });

        if (error) {
          console.error("[EmailSignatures] Insert error:", error);
          console.error("[EmailSignatures] Insert error details:", {
            message: error.message,
            code: error.code,
            details: error.details,
            hint: error.hint,
          });
          console.error("[EmailSignatures] Full error object:", JSON.stringify(error, null, 2));
          throw error;
        }

        if (!data || data.length === 0) {
          throw new Error("No signature was created.");
        }

        result = data[0];
        console.log("[EmailSignatures] Created signature:", result);
        
        // If we're replacing a local signature, update it; otherwise add new
        if (signature.id && isLocalId) {
          setSignatures(signatures.map((s) => (s.id === signature.id ? result : s)));
        } else {
          setSignatures([...signatures, result]);
        }
      }

      console.log("[EmailSignatures] Signature saved successfully");
      setSuccess("Signature saved successfully");
      setTimeout(() => setSuccess(null), 3000);
      return result;
    } catch (err) {
      console.error("[EmailSignatures] Error saving signature:", err);
      console.error("[EmailSignatures] Error stack:", err.stack);

      // Fall back to local save if database fails
      console.log(
        "[EmailSignatures] Database save failed, falling back to local save"
      );
      const localResult = {
        id: signature.id || `local-${signature.type}-${Date.now()}`,
        content: signature.content,
        is_default: signature.is_default,
        type: signature.type,
        user_id: userToSave.id,
        isLocal: true,
      };

      if (signature.id) {
        setSignatures(
          signatures.map((s) => (s.id === signature.id ? localResult : s))
        );
      } else {
        setSignatures([...signatures, localResult]);
      }

      setSuccess("Signature saved locally (database save failed)");
      setTimeout(() => setSuccess(null), 3000);

      let errorMessage = "Database save failed, saved locally instead";
      if (err.message) {
        errorMessage += `: ${err.message}`;
      }
      setError(errorMessage);
      setTimeout(() => setError(null), 5000);

      return localResult;
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteSignature = async (id) => {
    console.log("[EmailSignatures] Attempting to delete signature:", id);

    if (!window.confirm("Are you sure you want to delete this signature?")) {
      console.log("[EmailSignatures] Delete cancelled by user");
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccess(null);

    // Use development user if no current user
    const userToDelete = currentUser || {
      id: "12345678-1234-1234-1234-123456789012", // UUID format for user_id
      email: "dev@example.com",
    };

    console.log("[EmailSignatures] Deleting for user:", userToDelete.id);

    // Check if this is a local-only signature or if database is unavailable
    const signatureToDelete = signatures.find((s) => s.id === id);
    if (
      !supabaseClient ||
      signatureToDelete?.isLocal ||
      (id && id.startsWith("local-"))
    ) {
      console.log(
        "[EmailSignatures] Deleting locally only (no database connection or local signature)"
      );
      setTimeout(() => {
        setSignatures(signatures.filter((s) => s.id !== id));
        setSuccess("Signature deleted locally");
        setTimeout(() => setSuccess(null), 3000);
        setIsLoading(false);
      }, 300);
      return;
    }

    try {
      console.log("[EmailSignatures] Deleting signature from database...");

      const { error } = await supabaseClient
        .from("email_signatures")
        .delete()
        .eq("id", id)
        .eq("user_id", userToDelete.id); // Ensure user can only delete their own signatures

      console.log("[EmailSignatures] Delete result:", { error });

      if (error) {
        console.error("[EmailSignatures] Delete error:", error);
        throw error;
      }

      console.log("[EmailSignatures] Signature deleted successfully");
      setSignatures(signatures.filter((s) => s.id !== id));
      setSuccess("Signature deleted successfully");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error("[EmailSignatures] Error deleting signature:", err);
      console.error("[EmailSignatures] Error details:", {
        message: err.message,
        code: err.code,
        details: err.details,
        hint: err.hint,
      });

      // Fall back to local delete if database fails
      console.log(
        "[EmailSignatures] Database delete failed, falling back to local delete"
      );
      setSignatures(signatures.filter((s) => s.id !== id));
      setSuccess("Signature deleted locally (database delete failed)");
      setTimeout(() => setSuccess(null), 3000);

      setError(`Database delete failed, deleted locally: ${err.message}`);
      setTimeout(() => setError(null), 5000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectSignature = (signature) => {
    // Dispatch event to insert signature into draft
    window.postMessage({
      type: 'INSERT_EMAIL_SIGNATURE',
      content: signature.content,
      timestamp: Date.now()
    }, '*');
    onHide();
  };

  return (
    <Modal show={show} onHide={onHide} size="lg">
      <style>{`
        /* Email Signatures Modal - Black text and light orange buttons */
        .modal-content {
          color: #000000 !important;
          background-color: #ffffff !important;
        }
        .modal-header,
        .modal-body,
        .modal-footer {
          color: #000000 !important;
          background-color: #ffffff !important;
        }
        .modal-title {
          color: #000000 !important;
        }
        .modal .btn {
          background: #ffa500 !important; /* Light orange */
          border-color: #ffa500 !important;
          color: #000000 !important; /* Black text */
          font-weight: 600 !important;
        }
        .modal .btn:hover {
          background: #ffb733 !important; /* Slightly lighter orange on hover */
          border-color: #ffa500 !important;
          color: #000000 !important;
          box-shadow: 0 4px 8px rgba(255, 165, 0, 0.3) !important;
        }
        .modal .btn-secondary {
          background: rgba(255, 255, 255, 0.9) !important;
          border: 1px solid #ffa500 !important;
          color: #000000 !important;
        }
        .modal .btn-secondary:hover {
          background: #fff0e6 !important;
          border-color: #ffa500 !important;
          color: #000000 !important;
        }
        .modal .btn-outline-danger {
          background: rgba(255, 255, 255, 0.9) !important;
          border: 1px solid #dc3545 !important;
          color: #000000 !important;
        }
        .modal .btn-outline-danger:hover {
          background: #f8d7da !important;
          border-color: #dc3545 !important;
          color: #000000 !important;
        }
        .modal .btn-primary {
          background: #ffa500 !important;
          border-color: #ffa500 !important;
          color: #000000 !important;
        }
        .modal .btn-primary:hover {
          background: #ffb733 !important;
          border-color: #ffa500 !important;
          color: #000000 !important;
        }
        
        /* Ensure all text in modal is black */
        .modal * {
          color: #000000 !important;
        }
        
        /* Tab styling */
        .modal .nav-tabs .nav-link {
          color: #000000 !important;
          border: 1px solid #ffa500 !important;
          background: rgba(255, 255, 255, 0.9) !important;
        }
        .modal .nav-tabs .nav-link.active {
          background: #ffa500 !important;
          border-color: #ffa500 !important;
          color: #000000 !important;
        }
        .modal .nav-tabs .nav-link:hover {
          background: #fff0e6 !important;
          border-color: #ffa500 !important;
          color: #000000 !important;
        }
        
        /* Form elements */
        .modal .form-control,
        .modal .form-select {
          color: #000000 !important;
          background-color: #ffffff !important;
          border-color: #dee2e6 !important;
        }
        .modal .form-control:focus,
        .modal .form-select:focus {
          color: #000000 !important;
          background-color: #ffffff !important;
          border-color: #ffa500 !important;
          box-shadow: 0 0 0 0.2rem rgba(255, 165, 0, 0.25) !important;
        }
        
        /* Form labels and text */
        .modal .form-label,
        .modal .form-check-label {
          color: #000000 !important;
        }
        
        /* Alert styling */
        .modal .alert {
          color: #000000 !important;
        }
        .modal .alert-info {
          background-color: #d1ecf1 !important;
          border-color: #bee5eb !important;
        }
        .modal .alert-success {
          background-color: #d4edda !important;
          border-color: #c3e6cb !important;
        }
        .modal .alert-danger {
          background-color: #f8d7da !important;
          border-color: #f5c6cb !important;
        }
      `}</style>
      <Modal.Header closeButton style={{ color: '#000000', backgroundColor: 'rgba(255, 255, 255, 0.95)' }}>
        <Modal.Title style={{ color: '#000000' }}>
          <i className="bi bi-pen me-2"></i>Email Signatures
        </Modal.Title>
      </Modal.Header>
      <Modal.Body style={{ color: '#000000', backgroundColor: 'rgba(255, 255, 255, 0.95)' }}>
        {!currentUser && (
          <Alert variant="info" className="mb-3">
            <i className="bi bi-info-circle me-2"></i>
            <strong>Development Mode:</strong> Using development user
            (12345678-1234-1234-1234-123456789012). Changes will be saved to the
            database.
          </Alert>
        )}

        {error && <Alert variant="danger">{error}</Alert>}
        {success && <Alert variant="success">{success}</Alert>}

        <Tabs
          activeKey={activeTab}
          onSelect={(k) => setActiveTab(k)}
          className="mb-3"
        >
          <Tab eventKey="personal" title="Personal Signature">
            <SignatureEditor
              signature={signatures.find((s) => s.type === "personal")}
              onSave={handleSaveSignature}
              onDelete={handleDeleteSignature}
              type="personal"
              isLoading={isLoading}
            />
          </Tab>
          <Tab eventKey="company" title="Company Signature">
            <SignatureEditor
              signature={signatures.find((s) => s.type === "company")}
              onSave={handleSaveSignature}
              onDelete={handleDeleteSignature}
              type="company"
              isLoading={isLoading}
            />
          </Tab>
        </Tabs>
      </Modal.Body>
      <Modal.Footer style={{ color: '#000000', backgroundColor: 'rgba(255, 255, 255, 0.95)' }}>
        <Button variant="secondary" onClick={onHide}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

const SignatureEditor = ({ signature, onSave, onDelete, type, isLoading }) => {
  const [content, setContent] = useState(signature?.content || "");
  const [isDefault, setIsDefault] = useState(signature?.is_default || false);

  // Update local state when signature prop changes
  useEffect(() => {
    setContent(signature?.content || "");
    setIsDefault(signature?.is_default || false);
  }, [signature]);

  const handleSave = async () => {
    const result = await onSave({
      id: signature?.id,
      content,
      is_default: isDefault,
      type,
    });
    if (result) {
      setContent(result.content);
      setIsDefault(result.is_default);
    }
  };

  return (
    <div className="signature-editor">
      <Form.Group className="mb-3">
        <Form.Label>Signature Content</Form.Label>
        <Form.Control
          as="textarea"
          rows={6}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={`Enter your ${type} signature...`}
        />
      </Form.Group>
      <Form.Group className="mb-3">
        <Form.Check
          type="checkbox"
          label="Set as default signature"
          checked={isDefault}
          onChange={(e) => setIsDefault(e.target.checked)}
        />
      </Form.Group>
      <div className="d-flex justify-content-between">
        <div>
          {signature?.id && (
            <Button
              variant="outline-danger"
              onClick={() => onDelete(signature.id)}
              disabled={isLoading}
            >
              <i className="bi bi-trash me-1"></i>Delete
            </Button>
          )}
        </div>
        <Button variant="primary" onClick={handleSave} disabled={isLoading}>
          {isLoading ? "Saving..." : "Save Signature"}
        </Button>
      </div>
    </div>
  );
};

export default EmailSignaturesModal;
