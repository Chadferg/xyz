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
  color: "#000000", // Black text
  border: "1px solid #FF8C00",
};

const secondaryButtonStyle = {
  ...buttonBaseStyle,
  backgroundColor: "#cccccc",
  color: "#000000", // Black text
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

const ContractSetupModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const triggerPage = modalProps?.triggerPage || "Unknown Page";
  const [supabaseClient, setSupabaseClient] = useState(null);

  // State for entity type selection
  const [entityType, setEntityType] = useState("contractor"); // contractor or consultant
  
  // State for form fields
  const [contractorName, setContractorName] = useState("");
  const [contractorRegistration, setContractorRegistration] = useState("");
  const [contractorContact, setContractorContact] = useState("");
  const [contractorEmail, setContractorEmail] = useState("");
  const [contractorPhone, setContractorPhone] = useState("");
  const [contractorAddress, setContractorAddress] = useState("");
  const [contractorType, setContractorType] = useState("Main Contractor");
  const [consultantType, setConsultantType] = useState(""); // For consultants
  const [projectId, setProjectId] = useState(""); // For consultants
  const [isActive, setIsActive] = useState(true);
  
  // State for project options (for consultants)
  const [projectOptions, setProjectOptions] = useState([]);

  console.log("ContractSetupModal Props:", modalProps);

  // --- Initialize Supabase Client ---
  useEffect(() => {
    let isMounted = true;
    const initializeClient = async () => {
      try {
        console.log(
          "[ContractSetupModal] Attempting to get Supabase client..."
        );
        const client = await supabaseClientModule.getSupabase();
        console.log(
          "[ContractSetupModal] Supabase client obtained:",
          client ? "Yes" : "No",
          typeof client
        );
        if (client && typeof client.from === "function" && isMounted) {
          console.log("[ContractSetupModal] Setting Supabase client state.");
          setSupabaseClient(client);
          
          // Load project options for consultants
          if (entityType === 'consultant') {
            loadProjectOptions(client);
          }
        } else if (isMounted) {
          console.error(
            "[ContractSetupModal] Failed to get valid Supabase client instance or component unmounted."
          );
        }
      } catch (error) {
        console.error(
          "[ContractSetupModal] Error initializing Supabase client:",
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

      if (!contractorName.trim()) {
        alert(`Please enter a ${entityType} name.`);
        return;
      }

      let submissionData;
      let tableName;
      
      if (entityType === 'contractor') {
        submissionData = {
          name: contractorName.trim(),
          registration_number: contractorRegistration.trim() || null,
          contact_person: contractorContact.trim() || null,
          email: contractorEmail.trim() || null,
          phone: contractorPhone.trim() || null,
          address: contractorAddress.trim() || null,
          contractor_type: contractorType,
          is_active: isActive,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        tableName = 'contractors';
      } else {
        submissionData = {
          name: contractorName.trim(),
          contact_person: contractorContact.trim() || null,
          email: contractorEmail.trim() || null,
          phone: contractorPhone.trim() || null,
          address: contractorAddress.trim() || null,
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
      contractorName,
      contractorRegistration,
      contractorContact,
      contractorEmail,
      contractorPhone,
      contractorAddress,
      contractorType,
      consultantType,
      projectId,
      isActive,
    ]
  );

  return (
    <Modal>
      <h2 style={{ color: "#000000", marginBottom: "20px" }}>
        {entityType === "contractor" ? "Contractor Setup" : "Consultant Setup"}
      </h2>
      <form onSubmit={handleSubmit} style={formStyle}>
        
        {/* Entity Type Selection */}
        <div style={sectionHeaderStyle}>Entity Type</div>
        <div style={checkboxRadioContainerStyle}>
          <label style={checkRadioLabelStyle}>
            <input
              type="radio"
              name="entityType"
              value="contractor"
              checked={entityType === "contractor"}
              onChange={(e) => setEntityType(e.target.value)}
              style={checkRadioInputStyle}
            />
            Contractor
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
          <label htmlFor="cs-contractorName" style={labelStyle}>
            {entityType === "contractor" ? "Contractor Name *" : "Consultant Name *"}
          </label>
          <input
            type="text"
            id="cs-contractorName"
            style={inputBaseStyle}
            value={contractorName}
            onChange={(e) => setContractorName(e.target.value)}
            required
            placeholder={`Enter ${entityType} name`}
          />
        </div>

        {entityType === "contractor" && (
          <div>
            <label htmlFor="cs-contractorRegistration" style={labelStyle}>
              Registration Number
            </label>
            <input
              type="text"
              id="cs-contractorRegistration"
              style={inputBaseStyle}
              value={contractorRegistration}
              onChange={(e) => setContractorRegistration(e.target.value)}
              placeholder="Enter registration number"
            />
          </div>
        )}

        {entityType === "contractor" ? (
          <div>
            <label htmlFor="cs-contractorType" style={labelStyle}>
              Contractor Type
            </label>
            <select
              id="cs-contractorType"
              style={selectStyle}
              value={contractorType}
              onChange={(e) => setContractorType(e.target.value)}
            >
              <option value="Main Contractor">Main Contractor</option>
              <option value="Sub Contractor">Sub Contractor</option>
              <option value="Supplier">Supplier</option>
            </select>
          </div>
        ) : (
          <>
            <div>
              <label htmlFor="cs-consultantType" style={labelStyle}>
                Consultant Type
              </label>
              <input
                type="text"
                id="cs-consultantType"
                style={inputBaseStyle}
                value={consultantType}
                onChange={(e) => setConsultantType(e.target.value)}
                placeholder="Enter consultant type (e.g., Engineering, Legal, etc.)"
              />
            </div>
            <div>
              <label htmlFor="cs-projectId" style={labelStyle}>
                Project
              </label>
              <select
                id="cs-projectId"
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
          <label htmlFor="cs-contractorContact" style={labelStyle}>
            Contact Person
          </label>
          <input
            type="text"
            id="cs-contractorContact"
            style={inputBaseStyle}
            value={contractorContact}
            onChange={(e) => setContractorContact(e.target.value)}
            placeholder="Enter contact person name"
          />
        </div>

        <div>
          <label htmlFor="cs-contractorEmail" style={labelStyle}>
            Email
          </label>
          <input
            type="email"
            id="cs-contractorEmail"
            style={inputBaseStyle}
            value={contractorEmail}
            onChange={(e) => setContractorEmail(e.target.value)}
            placeholder="Enter email address"
          />
        </div>

        <div>
          <label htmlFor="cs-contractorPhone" style={labelStyle}>
            Phone
          </label>
          <input
            type="tel"
            id="cs-contractorPhone"
            style={inputBaseStyle}
            value={contractorPhone}
            onChange={(e) => setContractorPhone(e.target.value)}
            placeholder="Enter phone number"
          />
        </div>

        <div>
          <label htmlFor="cs-contractorAddress" style={labelStyle}>
            Address
          </label>
          <textarea
            id="cs-contractorAddress"
            style={textareaStyle}
            value={contractorAddress}
            onChange={(e) => setContractorAddress(e.target.value)}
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
            {entityType === "contractor" ? "Save Contractor" : "Save Consultant"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ContractSetupModal;
