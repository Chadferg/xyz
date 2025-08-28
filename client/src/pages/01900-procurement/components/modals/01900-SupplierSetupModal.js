import React, { useState, useEffect, useCallback } from "react";
import Modal from "@components/modal/components/00170-Modal";
import { useModal } from "@components/modal/hooks/00170-useModal";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

// --- Style Definitions ---
const formStyle = {
  maxWidth: "600px",
  margin: "0 auto",
  padding: "20px",
};

const labelStyle = {
  display: "block",
  marginBottom: "5px",
  fontWeight: "bold",
  color: "#000000",
  fontSize: "0.9rem",
};

const inputBaseStyle = {
  width: "100%",
  padding: "10px",
  marginBottom: "15px",
  border: "1px solid #ccc",
  borderRadius: "4px",
  boxSizing: "border-box",
  backgroundColor: "#ffffff",
  color: "#000000",
  fontSize: "0.9rem",
};

const selectStyle = { ...inputBaseStyle };
const textareaStyle = { ...inputBaseStyle, resize: "vertical" };
const fileInputStyle = { ...inputBaseStyle };
const readOnlyInputStyle = {
  ...inputBaseStyle,
  backgroundColor: "#e9ecef",
  cursor: "not-allowed",
};
const checkboxRadioContainerStyle = { marginBottom: "15px" };
const checkRadioLabelStyle = {
  marginRight: "15px",
  fontSize: "0.9rem",
  color: "#000000",
};
const checkRadioInputStyle = { marginRight: "5px" };

const buttonBaseStyle = {
  padding: "12px 20px",
  border: "none",
  borderRadius: "4px",
  cursor: "pointer",
  fontWeight: "bold",
  fontSize: "0.9rem",
  marginRight: "10px",
};

const primaryButtonStyle = {
  ...buttonBaseStyle,
  backgroundColor: "#FFA500", // Light orange
  color: "#000000",
  border: "1px solid #FF8C00",
};

const secondaryButtonStyle = {
  ...buttonBaseStyle,
  backgroundColor: "#cccccc",
  color: "#000000",
};

const footerStyle = {
  marginTop: "30px",
  textAlign: "right",
};

const sectionHeaderStyle = {
  fontSize: "1.2rem",
  fontWeight: "bold",
  color: "#000000",
  marginBottom: "15px",
  paddingBottom: "5px",
  borderBottom: "2px solid #FFDAB9",
};

// --- End Style Definitions ---

const SupplierSetupModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const triggerPage = modalProps?.triggerPage || "Unknown Page";
  const [supabaseClient, setSupabaseClient] = useState(null);

  // State for entity type selection
  const [entityType, setEntityType] = useState("supplier"); // supplier or consultant
  
  // State for form fields
  const [supplierName, setSupplierName] = useState("");
  const [supplierContact, setSupplierContact] = useState("");
  const [supplierEmail, setSupplierEmail] = useState("");
  const [supplierPhone, setSupplierPhone] = useState("");
  const [supplierAddress, setSupplierAddress] = useState("");
  const [supplierType, setSupplierType] = useState("Materials"); // Default supplier type
  const [consultantType, setConsultantType] = useState(""); // For consultants
  const [projectId, setProjectId] = useState(""); // For consultants
  const [isActive, setIsActive] = useState(true);
  
  // State for project options (for consultants)
  const [projectOptions, setProjectOptions] = useState([]);

  console.log("SupplierSetupModal Props:", modalProps);

  // --- Initialize Supabase Client ---
  useEffect(() => {
    let isMounted = true;
    const initializeClient = async () => {
      try {
        console.log(
          "[SupplierSetupModal] Attempting to get Supabase client..."
        );
        const client = await supabaseClientModule.getSupabase();
        console.log(
          "[SupplierSetupModal] Supabase client obtained:",
          client ? "Yes" : "No",
          typeof client
        );
        if (client && typeof client.from === "function" && isMounted) {
          console.log("[SupplierSetupModal] Setting Supabase client state.");
          setSupabaseClient(client);
          
          // Load project options for consultants
          if (entityType === 'consultant') {
            loadProjectOptions(client);
          }
        } else if (isMounted) {
          console.error(
            "[SupplierSetupModal] Failed to get valid Supabase client instance or component unmounted."
          );
        }
      } catch (error) {
        console.error(
          "[SupplierSetupModal] Error initializing Supabase client:",
          error
        );
      }
    };
    initializeClient();
    return () => {
      isMounted = false;
    };
  }, [entityType]);

  // Load project options for consultant dropdown
  const loadProjectOptions = useCallback(async (client) => {
    try {
      const { data, error } = await client
        .from('projects')
        .select('id, name')
        .order('name');
      
      if (error) {
        console.error("Error loading project options:", error);
        return;
      }
      
      setProjectOptions(data || []);
    } catch (error) {
      console.error("Error loading project options:", error);
    }
  }, []);

  // --- Form Handlers ---
  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      console.log(`Submitting ${entityType} Setup Modal...`);

      if (!supabaseClient) {
        console.error("Supabase client not available for submission.");
        alert("Error: Database connection not available. Please try again.");
        return;
      }

      if (!supplierName.trim()) {
        alert(`Please enter a ${entityType} name.`);
        return;
      }

      let submissionData;
      let tableName;
      
      if (entityType === 'supplier') {
        submissionData = {
          name: supplierName.trim(),
          contact_person: supplierContact.trim() || null,
          email: supplierEmail.trim() || null,
          phone: supplierPhone.trim() || null,
          address: supplierAddress.trim() || null,
          supplier_type: supplierType,
          approval_status: "pending", // Default to pending for approval workflow
          rating: 0.0, // Default rating
          completed_projects: 0, // Default count
          registration_date: new Date().toISOString().split("T")[0], // Today's date
          last_activity: new Date().toISOString(), // Current timestamp
          compliance_status: "pending_review", // Default compliance status
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        tableName = 'suppliers';
      } else {
        submissionData = {
          name: supplierName.trim(),
          contact_person: supplierContact.trim() || null,
          email: supplierEmail.trim() || null,
          phone: supplierPhone.trim() || null,
          address: supplierAddress.trim() || null,
          consultant_type: consultantType.trim() || null,
          project_id: projectId || null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        tableName = 'consultants';
      }

      console.log(`Attempting to insert into '${tableName}':`, submissionData);

      try {
        const { data, error } = await supabaseClient
          .from(tableName)
          .insert([submissionData])
          .select();

        if (error) {
          console.error("Supabase insert error:", error);
          throw error;
        }

        console.log(`Successfully inserted ${entityType} data:`, data);
        alert(`${entityType.charAt(0).toUpperCase() + entityType.slice(1)} setup completed successfully!`);
        closeModal();
      } catch (error) {
        console.error(`Error submitting ${entityType} details:`, error.message);
        alert(`Error submitting details: ${error.message}`);
      }
    },
    [
      closeModal,
      supabaseClient,
      entityType,
      supplierName,
      supplierContact,
      supplierEmail,
      supplierPhone,
      supplierAddress,
      supplierType,
      consultantType,
      projectId,
      isActive,
    ]
  );

  return (
    <Modal>
      <h2 style={{ color: "#000000", marginBottom: "20px" }}>
        {entityType === "supplier" ? "Supplier Setup" : "Consultant Setup"}
      </h2>
      <form onSubmit={handleSubmit} style={formStyle}>
        
        {/* Entity Type Selection */}
        <div style={sectionHeaderStyle}>Entity Type</div>
        <div style={checkboxRadioContainerStyle}>
          <label style={checkRadioLabelStyle}>
            <input
              type="radio"
              name="entityType"
              value="supplier"
              checked={entityType === "supplier"}
              onChange={(e) => setEntityType(e.target.value)}
              style={checkRadioInputStyle}
            />
            Supplier
          </label>
          <label style={checkRadioLabelStyle}>
            <input
              type="radio"
              name="entityType"
              value="consultant"
              checked={entityType === "consultant"}
              onChange={(e) => setEntityType(e.target.value)}
              style={checkRadioInputStyle}
            />
            Consultant
          </label>
        </div>

        {/* Basic Information Section */}
        <div style={sectionHeaderStyle}>Basic Information</div>

        <div>
          <label htmlFor="ss-supplierName" style={labelStyle}>
            {entityType === "supplier" ? "Supplier Name *" : "Consultant Name *"}
          </label>
          <input
            type="text"
            id="ss-supplierName"
            style={inputBaseStyle}
            value={supplierName}
            onChange={(e) => setSupplierName(e.target.value)}
            required
            placeholder={`Enter ${entityType} name`}
          />
        </div>

        {entityType === "supplier" ? (
          <div>
            <label htmlFor="ss-supplierType" style={labelStyle}>
              Supplier Type
            </label>
            <select
              id="ss-supplierType"
              style={selectStyle}
              value={supplierType}
              onChange={(e) => setSupplierType(e.target.value)}
            >
              <option value="Materials">Materials</option>
              <option value="Services">Services</option>
              <option value="Equipment">Equipment</option>
              <option value="Contractor">Contractor</option>
              <option value="Professional">Professional Services</option>
              <option value="Utility">Utility</option>
              <option value="Transport">Transport</option>
            </select>
          </div>
        ) : (
          <>
            <div>
              <label htmlFor="ss-consultantType" style={labelStyle}>
                Consultant Type
              </label>
              <input
                type="text"
                id="ss-consultantType"
                style={inputBaseStyle}
                value={consultantType}
                onChange={(e) => setConsultantType(e.target.value)}
                placeholder="Enter consultant type (e.g., Engineering, Legal, etc.)"
              />
            </div>
            <div>
              <label htmlFor="ss-projectId" style={labelStyle}>
                Project
              </label>
              <select
                id="ss-projectId"
                style={selectStyle}
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
              >
                <option value="">Select a project (optional)</option>
                {projectOptions.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

        <div>
          <label style={labelStyle}>Status</label>
          <div style={checkboxRadioContainerStyle}>
            <label style={checkRadioLabelStyle}>
              <input
                type="radio"
                name="status"
                value="active"
                checked={isActive}
                onChange={() => setIsActive(true)}
                style={checkRadioInputStyle}
              />
              Active
            </label>
            <label style={checkRadioLabelStyle}>
              <input
                type="radio"
                name="status"
                value="inactive"
                checked={!isActive}
                onChange={() => setIsActive(false)}
                style={checkRadioInputStyle}
              />
              Inactive
            </label>
          </div>
        </div>

        {/* Contact Information Section */}
        <div style={sectionHeaderStyle}>Contact Information</div>

        <div>
          <label htmlFor="ss-supplierContact" style={labelStyle}>
            Contact Person
          </label>
          <input
            type="text"
            id="ss-supplierContact"
            style={inputBaseStyle}
            value={supplierContact}
            onChange={(e) => setSupplierContact(e.target.value)}
            placeholder="Enter contact person name"
          />
        </div>

        <div>
          <label htmlFor="ss-supplierEmail" style={labelStyle}>
            Email
          </label>
          <input
            type="email"
            id="ss-supplierEmail"
            style={inputBaseStyle}
            value={supplierEmail}
            onChange={(e) => setSupplierEmail(e.target.value)}
            placeholder="Enter email address"
          />
        </div>

        <div>
          <label htmlFor="ss-supplierPhone" style={labelStyle}>
            Phone
          </label>
          <input
            type="tel"
            id="ss-supplierPhone"
            style={inputBaseStyle}
            value={supplierPhone}
            onChange={(e) => setSupplierPhone(e.target.value)}
            placeholder="Enter phone number"
          />
        </div>

        <div>
          <label htmlFor="ss-supplierAddress" style={labelStyle}>
            Address
          </label>
          <textarea
            id="ss-supplierAddress"
            style={textareaStyle}
            value={supplierAddress}
            onChange={(e) => setSupplierAddress(e.target.value)}
            placeholder="Enter full address"
            rows="3"
          />
        </div>

        {/* Footer Buttons */}
        <div style={footerStyle}>
          <button
            type="button"
            style={secondaryButtonStyle}
            onClick={closeModal}
          >
            Cancel
          </button>
          <button type="submit" style={primaryButtonStyle}>
            {entityType === "supplier" ? "Save Supplier" : "Save Consultant"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default SupplierSetupModal;
