import React, { useState, useEffect } from 'react';
import Modal from '@components/modal/components/00170-Modal';
import { useModal } from '@components/modal/hooks/00170-useModal';

// --- Style Definitions (Following established UI patterns) ---
const formStyle = {
  maxHeight: '70vh',
  overflowY: 'auto',
  padding: '20px',
  color: '#000000',
};

const sectionStyle = {
  marginBottom: '30px',
  paddingBottom: '20px',
  borderBottom: '1px solid #ddd',
};

const sectionTitleStyle = {
  color: '#000000',
  fontSize: '1.3rem',
  marginBottom: '15px',
  fontWeight: 'bold',
  borderBottom: '2px solid #FFDAB9',
  paddingBottom: '5px',
};

const labelStyle = {
  display: 'block',
  marginBottom: '5px',
  fontWeight: '600',
  color: '#000000',
  fontSize: '0.9rem',
};

const inputBaseStyle = {
  width: '100%',
  padding: '10px',
  border: '1px solid #ccc',
  borderRadius: '5px',
  fontSize: '0.9rem',
  color: '#000000',
  backgroundColor: '#ffffff',
  boxSizing: 'border-box',
  marginBottom: '15px',
};

const textareaStyle = {
  ...inputBaseStyle,
  minHeight: '80px',
  resize: 'vertical',
};

const selectStyle = {
  ...inputBaseStyle,
  height: '40px',
};

const buttonBaseStyle = {
  padding: '10px 20px',
  border: 'none',
  borderRadius: '5px',
  cursor: 'pointer',
  fontSize: '0.9rem',
  fontWeight: '600',
  margin: '5px',
};

const primaryButtonStyle = {
  ...buttonBaseStyle,
  backgroundColor: '#FFA500',
  color: '#000000',
};

const secondaryButtonStyle = {
  ...buttonBaseStyle,
  backgroundColor: '#e0e0e0',
  color: '#000000',
};

const dangerButtonStyle = {
  ...buttonBaseStyle,
  backgroundColor: '#f4a4a4',
  color: '#000000',
};

const footerStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  marginTop: '20px',
  paddingTop: '20px',
  borderTop: '1px solid #ddd',
};

const buttonGroupStyle = {
  display: 'flex',
  gap: '10px',
};

// Modal Actions Component
const ModalActions = ({ onAction, onSubmit, onDelete, isEditing, isSubmitting }) => (
  <div style={footerStyle}>
    <div style={buttonGroupStyle}>
      <button
        type="button"
        style={secondaryButtonStyle}
        id="copy-btn"
        onClick={() => onAction('copy')}
        disabled={isSubmitting}
      >
        📋 Copy
      </button>
      <button
        type="button"
        style={secondaryButtonStyle}
        id="print-btn"
        onClick={() => onAction('print')}
        disabled={isSubmitting}
      >
        🖨️ Print
      </button>
      <button
        type="button"
        style={secondaryButtonStyle}
        id="download-btn"
        onClick={() => onAction('download')}
        disabled={isSubmitting}
      >
        💾 Download
      </button>
      <button
        type="button"
        style={secondaryButtonStyle}
        id="pdf-btn"
        onClick={() => onAction('pdf')}
        disabled={isSubmitting}
      >
        📄 PDF
      </button>
    </div>
    <div style={buttonGroupStyle}>
      {isEditing && (
        <button
          type="button"
          style={dangerButtonStyle}
          onClick={onDelete}
          disabled={isSubmitting}
        >
          🗑️ Delete
        </button>
      )}
      <button
        type="button"
        style={primaryButtonStyle}
        onClick={onSubmit}
        disabled={isSubmitting}
      >
        {isSubmitting ? '⏳ Submitting...' : '✅ Submit'}
      </button>
    </div>
  </div>
);

// HSSE Supplier Evaluation Modal Component
const HSSESupplierEvaluationModal = ({ modalProps }) => {
  const { closeModal } = useModal();

  // Form state
  const [formData, setFormData] = useState({
    // General Information
    supplierName: '',
    evaluationDate: new Date().toISOString().split('T')[0],
    evaluatorName: '',
    notes: '',

    // Section 1
    q1_involvement_management: '',
    q1_treatement_hazards: '',
    q1_positive_culture_hse: '',

    // Section 2
    q2_has_hse_policy: '',
    q2_policy_req_mine_quarry: '',
    q2_communicate_policy: '',
    q2_methods_communicate_policy: '',
    q2_notifications_policy_changes: '',
    q2_strategic_hse_objectives: '',
    q2_communicate_strategic_goals: '',

    // Section 3
    q3_organizational_structure_hse: '',
    q3_meetings_promote_hse: '',
    q3_customers_partners_meeting: '',
    q3_hse_communication_meetings: '',
    q3_managers_supervisors_training: '',
    q3_hse_training_content: '',
    q3_higher_risks_activity: '',
    q3_specialized_hse_resources: '',
    q3_specialized_hse_training: '',
    q3_employees_aware_standards: '',
    q3_employees_aware_company_practices: '',
    q3_training_cover_road_safety: '',
    q3_training_cover_firefighting: '',
    q3_employees_aware_specific_risks: '',
    q3_company_skills_system: '',
    q3_current_hse_knowledge: '',
    q3_contractor_management_system: '',
    q3_contractor_management_process: '',
    q3_evaluate_contractors_hse: '',
    q3_company_requirements_contractors: '',
    q3_verify_requirements: '',
    q3_manage_machines_remotely: '',
    q3_gps_tracking_system: '',
    q3_gps_indicators: '',

    // Section 4
    q4_hazard_identification: '',
    q4_specific_health_risks: '',
    q4_health_risks_types: '',
    q4_control_health_risks: '',
    q4_monitor_exposure_workers: '',
    q4_safety_risks_types: '',
    q4_control_safety_risks: '',
    q4_logistical_risks_types: '',
    q4_control_logistical_risks: '',
    q4_environmental_risks_types: '',
    q4_control_environmental_risks: '',
    q4_security_risks_types: '',
    q4_control_security_risks: '',
    q4_community_liability_risks_types: '',
    q4_control_community_liability_risks: '',

    // Section 5
    q5_hse_operations_manual: '',
    q5_infrastructure_equipment_integrity: '',
    q5_change_management: '',
    q5_emergency_planning: '',
    q5_emergency_situations: '',

    // Section 6
    q6_hse_ms_implementation: '',
    q6_professional_procedures: '',
    q6_monitor_employee_performances: '',
    q6_active_hse_control: '',
    q6_report_correct_deficiencies: '',
    q6_communicate_performance: '',
    q6_security_performance_indicators: '',
    q6_hygiene_performance: '',
    q6_environmental_performance: '',
    q6_safety_performance: '',
    q6_near_miss_reporting: '',
    q6_performance_monitoring_frequency: '',
    q6_logistics_performance: '',
    q6_vehicle_incidents: '',
    q6_hse_incidents_investigated: '',
    q6_hse_incident_investigation_process: '',
    q6_incident_investigation_leader: '',
    q6_investigation_findings_followup: '',
    q6_lessons_learned_communication: '',
    q6_reportable_incidents: '',

    // Section 7
    q7_hse_audit_procedure: '',
    q7_audits_involved_persons: '',
    q7_hse_audit_planning: '',
    q7_management_followup_audit_findings: '',
    q7_management_review_procedure: '',
    q7_management_reviews_frequency: '',
    q7_measures_improvement_followup: '',

    // Section 8
    q8_hse_ms_certifications: '',
    q8_associations_membership: '',
    q8_additional_hse_functions: '',

    // Section 9
    q9_additional_company_information: '',

    // Approval
    preparedBy: '',
    preparedDate: '',
    reviewedBy: '',
    reviewedDate: '',
    approvedBy: '',
    approvedDate: '',
    distributionList: '',
  });

  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formStatus, setFormStatus] = useState('draft');
  const [evaluationId, setEvaluationId] = useState(null);

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    const fieldValue = type === 'checkbox' ? checked : value;

    setFormData(prev => ({
      ...prev,
      [name]: fieldValue
    }));
  };

  // Handle modal actions (copy, print, download, pdf)
  const handleAction = async (actionType) => {
    switch (actionType) {
      case 'copy':
        try {
          await navigator.clipboard.writeText(JSON.stringify(formData, null, 2));
          alert('Form data copied to clipboard!');
        } catch (err) {
          alert('Failed to copy: ' + err.message);
        }
        break;
      case 'print':
        window.print();
        break;
      case 'download':
        const dataStr = JSON.stringify(formData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `hsse-evaluation-${evaluationId || 'draft'}.json`;
        link.click();
        URL.revokeObjectURL(url);
        break;
      case 'pdf':
        alert('PDF functionality will be implemented with a PDF generation library');
        break;
    }
  };

  // Save form data to localStorage (temporary solution until Supabase integration)
  const saveFormData = () => {
    try {
      const dataToSave = {
        ...formData,
        lastModified: new Date().toISOString(),
        evaluationId: evaluationId || `HSSE-EV-${Date.now()}`,
        status: formStatus
      };
      localStorage.setItem('hsse-evaluation-form', JSON.stringify(dataToSave));
      alert('Form saved successfully!');
    } catch (err) {
      alert('Failed to save form: ' + err.message);
    }
  };

  // Submit form
  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      saveFormData(); // Save to localStorage for now
      setFormStatus('submitted');
      alert('Form submitted successfully!');
      closeModal();
    } catch (err) {
      alert('Failed to submit form: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete evaluation
  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this evaluation?')) {
      try {
        localStorage.removeItem('hsse-evaluation-form');
        alert('Evaluation deleted successfully!');
        closeModal();
      } catch (err) {
        alert('Failed to delete evaluation: ' + err.message);
      }
    }
  };

  // Load existing form data
  useEffect(() => {
    const savedForm = localStorage.getItem('hsse-evaluation-form');
    if (savedForm) {
      try {
        const savedData = JSON.parse(savedForm);
        setFormData(savedData);
        setEvaluationId(savedData.evaluationId);
        setFormStatus(savedData.status);
        setIsEditing(true);
      } catch (err) {
        console.error('Error loading saved form data:', err);
      }
    }
  }, []);

  return (
    <Modal>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <h2 style={{ color: '#000000', marginBottom: '20px', fontSize: '1.5rem' }}>
          {isEditing ? 'Edit HSSE Supplier Evaluation' : 'New HSSE Supplier Evaluation'}
        </h2>

        <form onSubmit={(e) => e.preventDefault()} style={formStyle}>

          {/* General Information */}
          <div style={sectionStyle}>
            <h3 style={sectionTitleStyle}>1. General Information</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div>
                <label htmlFor="supplierName" style={labelStyle}>
                  Supplier / Contractor Name *
                </label>
                <input
                  type="text"
                  id="supplierName"
                  name="supplierName"
                  value={formData.supplierName}
                  onChange={handleInputChange}
                  style={inputBaseStyle}
                  required
                />
              </div>
              <div>
                <label htmlFor="evaluationDate" style={labelStyle}>
                  Evaluation Date *
                </label>
                <input
                  type="date"
                  id="evaluationDate"
                  name="evaluationDate"
                  value={formData.evaluationDate}
                  onChange={handleInputChange}
                  style={inputBaseStyle}
                  required
                />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div>
                <label htmlFor="evaluatorName" style={labelStyle}>
                  Evaluator Name *
                </label>
                <input
                  type="text"
                  id="evaluatorName"
                  name="evaluatorName"
                  value={formData.evaluatorName}
                  onChange={handleInputChange}
                  style={inputBaseStyle}
                  required
                />
              </div>
              <div>
                <label htmlFor="notes" style={labelStyle}>
                  General Notes
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  style={{...textareaStyle, height: '60px'}}
                  placeholder="General observations about the supplier/contractor"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Organization Structure (Sample - would expand to all questions) */}
          <div style={sectionStyle}>
            <h3 style={sectionTitleStyle}>3. Company Organization for HSE</h3>

            <div>
              <label htmlFor="q3_organizational_structure_hse" style={labelStyle}>
                3.1 What is the structure of your company for effective HSE management and communication? *
              </label>
              <textarea
                id="q3_organizational_structure_hse"
                name="q3_organizational_structure_hse"
                value={formData.q3_organizational_structure_hse}
                onChange={handleInputChange}
                style={textareaStyle}
                required
              />
            </div>

            <div>
              <label htmlFor="q3_meetings_promote_hse" style={labelStyle}>
                3.2 Do HSE meetings promote HSE awareness? *
              </label>
              <select
                id="q3_meetings_promote_hse"
                name="q3_meetings_promote_hse"
                value={formData.q3_meetings_promote_hse}
                onChange={handleInputChange}
                style={selectStyle}
                required
              >
                <option value="">Select</option>
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </div>

            <div>
              <label htmlFor="q3_evaluate_contractors_hse" style={labelStyle}>
                3.5 How do you evaluate entrepreneurs, HSE skills or HSE performance? *
              </label>
              <textarea
                id="q3_evaluate_contractors_hse"
                name="q3_evaluate_contractors_hse"
                value={formData.q3_evaluate_contractors_hse}
                onChange={handleInputChange}
                style={textareaStyle}
                required
              />
            </div>
          </div>

          {/* Section 4: Risk Management (Sample) */}
          <div style={sectionStyle}>
            <h3 style={sectionTitleStyle}>4. Risk Management</h3>

            <div>
              <label htmlFor="q4_hazard_identification" style={labelStyle}>
                4.1 How does your company identify hazards, assess risks, control and mitigate consequences? *
              </label>
              <textarea
                id="q4_hazard_identification"
                name="q4_hazard_identification"
                value={formData.q4_hazard_identification}
                onChange={handleInputChange}
                style={textareaStyle}
                required
              />
            </div>

            <div>
              <label htmlFor="q4_safety_risks_types" style={labelStyle}>
                4.3 What types of safety risks are associated with the scope of your services? *
              </label>
              <textarea
                id="q4_safety_risks_types"
                name="q4_safety_risks_types"
                value={formData.q4_safety_risks_types}
                onChange={handleInputChange}
                style={textareaStyle}
                required
              />
            </div>
          </div>

          {/* Section 6: Performance Monitoring (Sample) */}
          <div style={sectionStyle}>
            <h3 style={sectionTitleStyle}>6. Implementation and Performance Monitoring</h3>

            <div>
              <label htmlFor="q6_safety_performance" style={labelStyle}>
                6.3 How is safety performance monitored and recorded? *
              </label>
              <textarea
                id="q6_safety_performance"
                name="q6_safety_performance"
                value={formData.q6_safety_performance}
                onChange={handleInputChange}
                style={textareaStyle}
                required
              />
            </div>
          </div>

          {/* Approval Section */}
          <div style={sectionStyle}>
            <h3 style={sectionTitleStyle}>Approval and Sign-off</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div>
                <label htmlFor="preparedBy" style={labelStyle}>
                  Prepared By *
                </label>
                <input
                  type="text"
                  id="preparedBy"
                  name="preparedBy"
                  value={formData.preparedBy}
                  onChange={handleInputChange}
                  style={inputBaseStyle}
                  required
                />
              </div>
              <div>
                <label htmlFor="preparedDate" style={labelStyle}>
                  Prepared Date
                </label>
                <input
                  type="date"
                  id="preparedDate"
                  name="preparedDate"
                  value={formData.preparedDate}
                  onChange={handleInputChange}
                  style={inputBaseStyle}
                />
              </div>
            </div>
          </div>

          {/* Modal Actions */}
          <ModalActions
            onAction={handleAction}
            onSubmit={handleSubmit}
            onDelete={handleDelete}
            isEditing={isEditing}
            isSubmitting={isSubmitting}
          />

        </form>
      </div>
    </Modal>
  );
};

export default HSSESupplierEvaluationModal;
