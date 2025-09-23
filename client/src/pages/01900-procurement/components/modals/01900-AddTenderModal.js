import React, { useState, useEffect, useCallback } from "react";
import Modal from "@components/modal/components/00170-Modal";
import { useModal } from "@components/modal/hooks/00170-useModal";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

const AddTenderModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const [supabaseClient, setSupabaseClient] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    tender_number: '',
    title: '',
    description: '',
    tender_type: 'goods',
    procurement_method: 'open',
    estimated_value: '',
    currency: 'USD',
    bid_submission_deadline: '',
    location: '',
    scope_of_work: '',
    technical_specifications: '',
    evaluation_criteria: ''
  });

  // Initialize Supabase Client
  useEffect(() => {
    let isMounted = true;
    const initializeClient = async () => {
      try {
        console.log("[AddTenderModal] Attempting to get Supabase client...");
        const client = await supabaseClientModule.getSupabase();
        if (client && typeof client.from === "function" && isMounted) {
          console.log("[AddTenderModal] Setting Supabase client state.");
          setSupabaseClient(client);
        } else if (isMounted) {
          console.error("[AddTenderModal] Failed to get valid Supabase client instance.");
        }
      } catch (error) {
        console.error("[AddTenderModal] Error initializing Supabase client:", error);
      }
    };
    initializeClient();
    return () => {
      isMounted = false;
    };
  }, []);

  // Style Definitions
  const styles = {
    formContainer: {
      maxWidth: "800px",
      margin: "0 auto",
      padding: "20px",
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    },
    sectionHeader: {
      fontSize: "1.3rem",
      fontWeight: "bold",
      color: "#000000",
      marginBottom: "15px",
      paddingBottom: "5px",
      borderBottom: "2px solid #FFDAB9",
      marginTop: "30px"
    },
    formRow: {
      display: "flex",
      flexWrap: "wrap",
      gap: "15px",
      marginBottom: "20px"
    },
    formCol: {
      flex: "1 1 300px",
      minWidth: "250px"
    },
    label: {
      display: "block",
      marginBottom: "5px",
      fontWeight: "600",
      color: "#000000",
      fontSize: "0.9rem"
    },
    input: {
      width: "100%",
      padding: "10px 12px",
      border: "1px solid #ddd",
      borderRadius: "4px",
      fontSize: "14px",
      backgroundColor: "#ffffff",
      color: "#000000",
      boxSizing: "border-box"
    },
    textarea: {
      width: "100%",
      padding: "10px 12px",
      border: "1px solid #ddd",
      borderRadius: "4px",
      fontSize: "14px",
      backgroundColor: "#ffffff",
      color: "#000000",
      boxSizing: "border-box",
      resize: "vertical",
      minHeight: "80px"
    },
    select: {
      width: "100%",
      padding: "10px 12px",
      border: "1px solid #ddd",
      borderRadius: "4px",
      fontSize: "14px",
      backgroundColor: "#ffffff",
      color: "#000000",
      boxSizing: "border-box"
    },
    buttonGroup: {
      display: "flex",
      justifyContent: "flex-end",
      gap: "12px",
      marginTop: "30px",
      paddingTop: "20px",
      borderTop: "1px solid #eee"
    },
    buttonSecondary: {
      padding: "10px 20px",
      border: "1px solid #6c757d",
      borderRadius: "4px",
      backgroundColor: "#6c757d",
      color: "white",
      cursor: "pointer",
      fontSize: "14px",
      fontWeight: "500"
    },
    buttonPrimary: {
      padding: "10px 20px",
      border: "1px solid #007bff",
      borderRadius: "4px",
      backgroundColor: "#007bff",
      color: "white",
      cursor: "pointer",
      fontSize: "14px",
      fontWeight: "500"
    },
    buttonDisabled: {
      backgroundColor: "#cccccc",
      borderColor: "#cccccc",
      cursor: "not-allowed",
      opacity: 0.6
    },
    required: {
      color: "#dc3545"
    }
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle form submission
  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();

    if (!supabaseClient) {
      alert("Database connection not available. Please try again.");
      return;
    }

    // Validation
    if (!formData.tender_number.trim()) {
      alert("Tender number is required.");
      return;
    }
    if (!formData.title.trim()) {
      alert("Tender title is required.");
      return;
    }
    if (!formData.bid_submission_deadline) {
      alert("Bid submission deadline is required.");
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare tender data with defaults
      const tenderData = {
        tender_number: formData.tender_number.trim(),
        title: formData.title.trim(),
        description: formData.description.trim(),
        tender_type: formData.tender_type,
        procurement_method: formData.procurement_method,
        status: 'draft',
        priority: 'medium',
        estimated_value: formData.estimated_value ? parseFloat(formData.estimated_value) : null,
        currency: formData.currency,
        bid_submission_deadline: formData.bid_submission_deadline,
        location: formData.location.trim(),
        scope_of_work: formData.scope_of_work.trim(),
        technical_specifications: formData.technical_specifications.trim(),
        evaluation_criteria: formData.evaluation_criteria.trim(),
        approval_status: 'pending',
        current_approval_level: 0,
        number_of_bids: 0,
        version: 1,
        is_active: true,
        tags: [],
        notes: '',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      console.log("[AddTenderModal] Submitting tender data:", tenderData);

      const { data, error } = await supabaseClient
        .from('tenders')
        .insert([tenderData])
        .select();

      if (error) {
        console.error("[AddTenderModal] Supabase insert error:", error);
        throw error;
      }

      console.log("[AddTenderModal] Tender created successfully:", data);
      alert("Tender created successfully!");

      // Reset form
      setFormData({
        tender_number: '',
        title: '',
        description: '',
        tender_type: 'goods',
        procurement_method: 'open',
        estimated_value: '',
        currency: 'USD',
        bid_submission_deadline: '',
        location: '',
        scope_of_work: '',
        technical_specifications: '',
        evaluation_criteria: ''
      });

      closeModal();

    } catch (error) {
      console.error("[AddTenderModal] Error creating tender:", error);
      alert(`Error creating tender: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  }, [supabaseClient, formData, closeModal]);

  return (
    <Modal>
      <div style={styles.formContainer}>
        <h2 style={{ color: "#000000", marginBottom: "10px" }}>
          Add New Tender
        </h2>
        <p style={{ color: "#666", marginBottom: "20px" }}>
          Create a new tender with basic information. You can edit additional details after creation.
        </p>

        <form onSubmit={handleSubmit}>

          {/* Basic Information */}
          <div style={styles.sectionHeader}>Basic Information</div>

          <div style={styles.formRow}>
            <div style={styles.formCol}>
              <label style={styles.label}>
                Tender Number <span style={styles.required}>*</span>
              </label>
              <input
                type="text"
                name="tender_number"
                value={formData.tender_number}
                onChange={handleInputChange}
                style={styles.input}
                placeholder="Enter tender number"
                required
              />
            </div>
            <div style={styles.formCol}>
              <label style={styles.label}>
                Title <span style={styles.required}>*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                style={styles.input}
                placeholder="Enter tender title"
                required
              />
            </div>
          </div>

          <div style={styles.formRow}>
            <div style={styles.formCol}>
              <label style={styles.label}>Tender Type</label>
              <select
                name="tender_type"
                value={formData.tender_type}
                onChange={handleInputChange}
                style={styles.select}
              >
                <option value="goods">Goods</option>
                <option value="services">Services</option>
                <option value="works">Works</option>
              </select>
            </div>
            <div style={styles.formCol}>
              <label style={styles.label}>Procurement Method</label>
              <select
                name="procurement_method"
                value={formData.procurement_method}
                onChange={handleInputChange}
                style={styles.select}
              >
                <option value="open">Open Tender</option>
                <option value="restricted">Restricted Tender</option>
                <option value="negotiated">Negotiated Tender</option>
              </select>
            </div>
          </div>

          <div style={styles.formRow}>
            <div style={styles.formCol}>
              <label style={styles.label}>Estimated Value</label>
              <input
                type="number"
                name="estimated_value"
                value={formData.estimated_value}
                onChange={handleInputChange}
                style={styles.input}
                placeholder="Enter estimated value"
                min="0"
                step="0.01"
              />
            </div>
            <div style={styles.formCol}>
              <label style={styles.label}>Currency</label>
              <select
                name="currency"
                value={formData.currency}
                onChange={handleInputChange}
                style={styles.select}
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="ZAR">ZAR</option>
              </select>
            </div>
          </div>

          <div style={styles.formRow}>
            <div style={styles.formCol}>
              <label style={styles.label}>
                Bid Submission Deadline <span style={styles.required}>*</span>
              </label>
              <input
                type="datetime-local"
                name="bid_submission_deadline"
                value={formData.bid_submission_deadline}
                onChange={handleInputChange}
                style={styles.input}
                required
              />
            </div>
            <div style={styles.formCol}>
              <label style={styles.label}>Location</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                style={styles.input}
                placeholder="Enter location"
              />
            </div>
          </div>

          <div style={{ marginBottom: "20px" }}>
            <label style={styles.label}>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              style={styles.textarea}
              placeholder="Enter tender description"
              rows="3"
            />
          </div>

          {/* Detailed Information */}
          <div style={styles.sectionHeader}>Detailed Information</div>

          <div style={{ marginBottom: "20px" }}>
            <label style={styles.label}>Scope of Work</label>
            <textarea
              name="scope_of_work"
              value={formData.scope_of_work}
              onChange={handleInputChange}
              style={styles.textarea}
              placeholder="Describe the scope of work"
              rows="4"
            />
          </div>

          <div style={{ marginBottom: "20px" }}>
            <label style={styles.label}>Technical Specifications</label>
            <textarea
              name="technical_specifications"
              value={formData.technical_specifications}
              onChange={handleInputChange}
              style={styles.textarea}
              placeholder="Enter technical specifications"
              rows="4"
            />
          </div>

          <div style={{ marginBottom: "20px" }}>
            <label style={styles.label}>Evaluation Criteria</label>
            <textarea
              name="evaluation_criteria"
              value={formData.evaluation_criteria}
              onChange={handleInputChange}
              style={styles.textarea}
              placeholder="Enter evaluation criteria"
              rows="4"
            />
          </div>

          {/* Action Buttons */}
          <div style={styles.buttonGroup}>
            <button
              type="button"
              style={styles.buttonSecondary}
              onClick={closeModal}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{...styles.buttonPrimary, ...(isSubmitting ? styles.buttonDisabled : {})}}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Creating..." : "Create Tender"}
            </button>
          </div>

        </form>
      </div>
    </Modal>
  );
};

export default AddTenderModal;
