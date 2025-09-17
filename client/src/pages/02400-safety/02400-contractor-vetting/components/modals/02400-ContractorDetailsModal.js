import React, { useState, useEffect } from "react";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

/**
 * @component ContractorDetailsModal
 * @description Modal component for viewing and editing contractor details
 * 
 * Features:
 * - Comprehensive contractor information editing
 * - Form validation with detailed feedback
 * - Integration with Supabase database
 * - Mock data support for development
 * - Detailed logging
 * - Responsive design
 */

const ContractorDetailsModal = ({ 
  show, 
  onHide, 
  contractor, 
  onSave,
  isNew = false
}) => {
  const [formData, setFormData] = useState({
    company_name: '',
    contact_person: '',
    phone: '',
    email: '',
    business_address: '',
    website: '',
    registration_number: '',
    tax_id: '',
    years_in_business: '',
    number_of_employees: '',
    insurance_coverage: '',
    bonding_capacity: '',
    specializations: '',
    certifications: '',
    safety_record: '',
    financial_rating: '',
    notes: ''
  });
  
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [supabaseClient, setSupabaseClient] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize Supabase client
  useEffect(() => {
    const initSupabase = async () => {
      try {
        console.log('[ContractorDetailsModal] Initializing Supabase client...');
        const client = await supabaseClientModule.getSupabase();
        setSupabaseClient(client);
        setIsInitialized(true);
        console.log('[ContractorDetailsModal] Supabase client initialized');
      } catch (error) {
        console.error('[ContractorDetailsModal] Failed to initialize Supabase:', error);
      }
    };

    if (show) {
      initSupabase();
    }
  }, [show]);

  // Load contractor data when modal opens
  useEffect(() => {
    if (show && contractor && !isNew) {
      console.log('[ContractorDetailsModal] Loading contractor data:', contractor);
      setFormData({
        company_name: contractor.company_name || '',
        contact_person: contractor.contact_person || '',
        phone: contractor.phone || '',
        email: contractor.email || '',
        business_address: contractor.business_address || '',
        website: contractor.website || '',
        registration_number: contractor.registration_number || '',
        tax_id: contractor.tax_id || '',
        years_in_business: contractor.years_in_business || '',
        number_of_employees: contractor.number_of_employees || '',
        insurance_coverage: contractor.insurance_coverage || '',
        bonding_capacity: contractor.bonding_capacity || '',
        specializations: contractor.specializations || '',
        certifications: contractor.certifications || '',
        safety_record: contractor.safety_record || '',
        financial_rating: contractor.financial_rating || '',
        notes: contractor.notes || ''
      });
    } else if (isNew) {
      console.log('[ContractorDetailsModal] Creating new contractor entry');
      setFormData({
        company_name: '',
        contact_person: '',
        phone: '',
        email: '',
        business_address: '',
        website: '',
        registration_number: '',
        tax_id: '',
        years_in_business: '',
        number_of_employees: '',
        insurance_coverage: '',
        bonding_capacity: '',
        specializations: '',
        certifications: '',
        safety_record: '',
        financial_rating: '',
        notes: ''
      });
    }
    
    // Clear errors when modal opens
    setErrors({});
  }, [show, contractor, isNew]);

  // Handle form input changes
  const handleInputChange = (field, value) => {
    console.log(`[ContractorDetailsModal] Field changed: ${field}`, value);
    
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error for this field if it exists
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  // Validate form data
  const validateForm = () => {
    console.log('[ContractorDetailsModal] Validating form data');
    
    const newErrors = {};
    
    // Required fields
    if (!formData.company_name.trim()) {
      newErrors.company_name = 'Company name is required';
    }
    
    if (!formData.contact_person.trim()) {
      newErrors.contact_person = 'Contact person is required';
    }
    
    // Email validation
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    // Phone validation (basic)
    if (formData.phone && !/^[+]?[\d\s\-\(\)]{10,}$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }
    
    // Numeric fields
    if (formData.years_in_business && !/^\d+$/.test(formData.years_in_business)) {
      newErrors.years_in_business = 'Please enter a valid number';
    }
    
    if (formData.number_of_employees && !/^\d+$/.test(formData.number_of_employees)) {
      newErrors.number_of_employees = 'Please enter a valid number';
    }
    
    if (formData.financial_rating && !/^\d*\.?\d*$/.test(formData.financial_rating)) {
      newErrors.financial_rating = 'Please enter a valid rating';
    }
    
    setErrors(newErrors);
    
    const isValid = Object.keys(newErrors).length === 0;
    console.log(`[ContractorDetailsModal] Form validation ${isValid ? 'passed' : 'failed'}`);
    
    return isValid;
  };

  // Save contractor data
  const saveContractor = async () => {
    if (!validateForm()) {
      console.warn('[ContractorDetailsModal] Form validation failed');
      return;
    }

    console.log('[ContractorDetailsModal] Saving contractor data');
    setIsSaving(true);

    try {
      const contractorData = {
        ...formData,
        updated_at: new Date().toISOString()
      };

      if (isInitialized && supabaseClient) {
        // Real database save
        console.log('[ContractorDetailsModal] Saving to Supabase database...');
        
        let result;
        
        if (isNew) {
          // Insert new contractor
          contractorData.created_at = new Date().toISOString();
          result = await supabaseClient
            .from('contractor_vetting')
            .insert([contractorData])
            .select();
        } else {
          // Update existing contractor
          result = await supabaseClient
            .from('contractor_vetting')
            .update(contractorData)
            .eq('id', contractor.id)
            .select();
        }

        if (result.error) {
          throw new Error(`Database operation failed: ${result.error.message}`);
        }

        console.log('[ContractorDetailsModal] Contractor saved successfully to database');
        
        // Call save callback
        if (onSave) {
          onSave(result.data[0], isNew);
        }
        
      } else {
        // Mock save for development
        console.log('[ContractorDetailsModal] Using mock save (no database connection)');
        
        const mockData = {
          ...contractorData,
          id: isNew ? `mock_${Date.now()}` : contractor.id,
          created_at: isNew ? new Date().toISOString() : contractor.created_at
        };
        
        // Call save callback
        if (onSave) {
          onSave(mockData, isNew);
        }
      }
      
      // Close modal after successful save
      handleClose();
      
    } catch (error) {
      console.error('[ContractorDetailsModal] Failed to save contractor:', error);
      
      // Show error to user
      setErrors(prev => ({
        ...prev,
        submit: error.message
      }));
    } finally {
      setIsSaving(false);
    }
  };

  // Close modal and reset state
  const handleClose = () => {
    console.log('[ContractorDetailsModal] Closing modal');
    setErrors({});
    if (onHide) onHide();
  };

  if (!show) {
    return null;
  }

  return (
    <div 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        overflowY: 'auto'
      }}
    >
      <div 
        style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          maxWidth: '800px',
          width: '95%',
          maxHeight: '95vh',
          overflowY: 'auto',
          margin: '20px'
        }}
      >
        {/* Modal Header */}
        <div 
          style={{
            padding: '16px 24px',
            borderBottom: '1px solid #eee',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <h5 style={{ margin: 0, fontSize: '18px', fontWeight: '500' }}>
            {isNew ? 'Add New Contractor' : 'Edit Contractor Details'}
          </h5>
          <button
            onClick={handleClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: '#999'
            }}
          >
            ×
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '24px' }}>
          {/* Error Message */}
          {errors.submit && (
            <div style={{
              backgroundColor: '#f8d7da',
              color: '#721c24',
              padding: '12px',
              borderRadius: '4px',
              marginBottom: '24px',
              border: '1px solid #f5c6cb'
            }}>
              {errors.submit}
            </div>
          )}

          {/* Basic Information Section */}
          <div style={{ marginBottom: '24px' }}>
            <h6 style={{ 
              margin: '0 0 16px 0', 
              fontSize: '16px', 
              color: '#333',
              borderBottom: '1px solid #eee',
              paddingBottom: '8px'
            }}>
              Basic Information
            </h6>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '4px', 
                  fontWeight: '500', 
                  color: '#333',
                  fontSize: '14px'
                }}>
                  Company Name *
                </label>
                <input
                  type="text"
                  value={formData.company_name}
                  onChange={(e) => handleInputChange('company_name', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: errors.company_name ? '1px solid #dc3545' : '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '14px',
                    backgroundColor: 'white'
                  }}
                  placeholder="Enter company name"
                />
                {errors.company_name && (
                  <div style={{ 
                    color: '#dc3545', 
                    fontSize: '12px', 
                    marginTop: '4px' 
                  }}>
                    {errors.company_name}
                  </div>
                )}
              </div>
              
              <div>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '4px', 
                  fontWeight: '500', 
                  color: '#333',
                  fontSize: '14px'
                }}>
                  Contact Person *
                </label>
                <input
                  type="text"
                  value={formData.contact_person}
                  onChange={(e) => handleInputChange('contact_person', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: errors.contact_person ? '1px solid #dc3545' : '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '14px',
                    backgroundColor: 'white'
                  }}
                  placeholder="Enter contact person name"
                />
                {errors.contact_person && (
                  <div style={{ 
                    color: '#dc3545', 
                    fontSize: '12px', 
                    marginTop: '4px' 
                  }}>
                    {errors.contact_person}
                  </div>
                )}
              </div>
              
              <div>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '4px', 
                  fontWeight: '500', 
                  color: '#333',
                  fontSize: '14px'
                }}>
                  Phone
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: errors.phone ? '1px solid #dc3545' : '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '14px',
                    backgroundColor: 'white'
                  }}
                  placeholder="Enter phone number"
                />
                {errors.phone && (
                  <div style={{ 
                    color: '#dc3545', 
                    fontSize: '12px', 
                    marginTop: '4px' 
                  }}>
                    {errors.phone}
                  </div>
                )}
              </div>
              
              <div>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '4px', 
                  fontWeight: '500', 
                  color: '#333',
                  fontSize: '14px'
                }}>
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: errors.email ? '1px solid #dc3545' : '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '14px',
                    backgroundColor: 'white'
                  }}
                  placeholder="Enter email address"
                />
                {errors.email && (
                  <div style={{ 
                    color: '#dc3545', 
                    fontSize: '12px', 
                    marginTop: '4px' 
                  }}>
                    {errors.email}
                  </div>
                )}
              </div>
            </div>
            
            <div style={{ marginTop: '16px' }}>
              <label style={{ 
                display: 'block', 
                marginBottom: '4px', 
                fontWeight: '500', 
                color: '#333',
                fontSize: '14px'
              }}>
                Business Address
              </label>
              <textarea
                value={formData.business_address}
                onChange={(e) => handleInputChange('business_address', e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px',
                  backgroundColor: 'white',
                  minHeight: '80px',
                  resize: 'vertical'
                }}
                placeholder="Enter business address"
              />
            </div>
            
            <div style={{ marginTop: '16px' }}>
              <label style={{ 
                display: 'block', 
                marginBottom: '4px', 
                fontWeight: '500', 
                color: '#333',
                fontSize: '14px'
              }}>
                Website
              </label>
              <input
                type="url"
                value={formData.website}
                onChange={(e) => handleInputChange('website', e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px',
                  backgroundColor: 'white'
                }}
                placeholder="Enter website URL"
              />
            </div>
          </div>

          {/* Business Information Section */}
          <div style={{ marginBottom: '24px' }}>
            <h6 style={{ 
              margin: '0 0 16px 0', 
              fontSize: '16px', 
              color: '#333',
              borderBottom: '1px solid #eee',
              paddingBottom: '8px'
            }}>
              Business Information
            </h6>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '4px', 
                  fontWeight: '500', 
                  color: '#333',
                  fontSize: '14px'
                }}>
                  Registration Number
                </label>
                <input
                  type="text"
                  value={formData.registration_number}
                  onChange={(e) => handleInputChange('registration_number', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '14px',
                    backgroundColor: 'white'
                  }}
                  placeholder="Enter registration number"
                />
              </div>
              
              <div>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '4px', 
                  fontWeight: '500', 
                  color: '#333',
                  fontSize: '14px'
                }}>
                  Tax ID
                </label>
                <input
                  type="text"
                  value={formData.tax_id}
                  onChange={(e) => handleInputChange('tax_id', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '14px',
                    backgroundColor: 'white'
                  }}
                  placeholder="Enter tax identification number"
                />
              </div>
              
              <div>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '4px', 
                  fontWeight: '500', 
                  color: '#333',
                  fontSize: '14px'
                }}>
                  Years in Business
                </label>
                <input
                  type="number"
                  value={formData.years_in_business}
                  onChange={(e) => handleInputChange('years_in_business', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: errors.years_in_business ? '1px solid #dc3545' : '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '14px',
                    backgroundColor: 'white'
                  }}
                  placeholder="Enter years in business"
                  min="0"
                />
                {errors.years_in_business && (
                  <div style={{ 
                    color: '#dc3545', 
                    fontSize: '12px', 
                    marginTop: '4px' 
                  }}>
                    {errors.years_in_business}
                  </div>
                )}
              </div>
              
              <div>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '4px', 
                  fontWeight: '500', 
                  color: '#333',
                  fontSize: '14px'
                }}>
                  Number of Employees
                </label>
                <input
                  type="number"
                  value={formData.number_of_employees}
                  onChange={(e) => handleInputChange('number_of_employees', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: errors.number_of_employees ? '1px solid #dc3545' : '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '14px',
                    backgroundColor: 'white'
                  }}
                  placeholder="Enter number of employees"
                  min="0"
                />
                {errors.number_of_employees && (
                  <div style={{ 
                    color: '#dc3545', 
                    fontSize: '12px', 
                    marginTop: '4px' 
                  }}>
                    {errors.number_of_employees}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Financial Information Section */}
          <div style={{ marginBottom: '24px' }}>
            <h6 style={{ 
              margin: '0 0 16px 0', 
              fontSize: '16px', 
              color: '#333',
              borderBottom: '1px solid #eee',
              paddingBottom: '8px'
            }}>
              Financial Information
            </h6>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '4px', 
                  fontWeight: '500', 
                  color: '#333',
                  fontSize: '14px'
                }}>
                  Insurance Coverage
                </label>
                <input
                  type="text"
                  value={formData.insurance_coverage}
                  onChange={(e) => handleInputChange('insurance_coverage', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '14px',
                    backgroundColor: 'white'
                  }}
                  placeholder="Enter insurance coverage details"
                />
              </div>
              
              <div>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '4px', 
                  fontWeight: '500', 
                  color: '#333',
                  fontSize: '14px'
                }}>
                  Bonding Capacity
                </label>
                <input
                  type="text"
                  value={formData.bonding_capacity}
                  onChange={(e) => handleInputChange('bonding_capacity', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '14px',
                    backgroundColor: 'white'
                  }}
                  placeholder="Enter bonding capacity"
                />
              </div>
              
              <div>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '4px', 
                  fontWeight: '500', 
                  color: '#333',
                  fontSize: '14px'
                }}>
                  Financial Rating
                </label>
                <input
                  type="number"
                  value={formData.financial_rating}
                  onChange={(e) => handleInputChange('financial_rating', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: errors.financial_rating ? '1px solid #dc3545' : '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '14px',
                    backgroundColor: 'white'
                  }}
                  placeholder="Enter financial rating (0-100)"
                  min="0"
                  max="100"
                  step="0.1"
                />
                {errors.financial_rating && (
                  <div style={{ 
                    color: '#dc3545', 
                    fontSize: '12px', 
                    marginTop: '4px' 
                  }}>
                    {errors.financial_rating}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Specializations Section */}
          <div style={{ marginBottom: '24px' }}>
            <h6 style={{ 
              margin: '0 0 16px 0', 
              fontSize: '16px', 
              color: '#333',
              borderBottom: '1px solid #eee',
              paddingBottom: '8px'
            }}>
              Specializations & Certifications
            </h6>
            
            <div style={{ marginBottom: '16px' }}>
              <label style={{ 
                display: 'block', 
                marginBottom: '4px', 
                fontWeight: '500', 
                color: '#333',
                fontSize: '14px'
              }}>
                Specializations
              </label>
              <textarea
                value={formData.specializations}
                onChange={(e) => handleInputChange('specializations', e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px',
                  backgroundColor: 'white',
                  minHeight: '60px',
                  resize: 'vertical'
                }}
                placeholder="Enter contractor specializations (one per line)"
              />
            </div>
            
            <div>
              <label style={{ 
                display: 'block', 
                marginBottom: '4px', 
                fontWeight: '500', 
                color: '#333',
                fontSize: '14px'
              }}>
                Certifications
              </label>
              <textarea
                value={formData.certifications}
                onChange={(e) => handleInputChange('certifications', e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px',
                  backgroundColor: 'white',
                  minHeight: '60px',
                  resize: 'vertical'
                }}
                placeholder="Enter certifications (one per line)"
              />
            </div>
          </div>

          {/* Safety Record Section */}
          <div style={{ marginBottom: '24px' }}>
            <h6 style={{ 
              margin: '0 0 16px 0', 
              fontSize: '16px', 
              color: '#333',
              borderBottom: '1px solid #eee',
              paddingBottom: '8px'
            }}>
              Safety Record
            </h6>
            
            <div>
              <label style={{ 
                display: 'block', 
                marginBottom: '4px', 
                fontWeight: '500', 
                color: '#333',
                fontSize: '14px'
              }}>
                Safety Record Details
              </label>
              <textarea
                value={formData.safety_record}
                onChange={(e) => handleInputChange('safety_record', e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px',
                  backgroundColor: 'white',
                  minHeight: '80px',
                  resize: 'vertical'
                }}
                placeholder="Enter safety record information"
              />
            </div>
          </div>

          {/* Notes Section */}
          <div style={{ marginBottom: '24px' }}>
            <h6 style={{ 
              margin: '0 0 16px 0', 
              fontSize: '16px', 
              color: '#333',
              borderBottom: '1px solid #eee',
              paddingBottom: '8px'
            }}>
              Additional Notes
            </h6>
            
            <div>
              <label style={{ 
                display: 'block', 
                marginBottom: '4px', 
                fontWeight: '500', 
                color: '#333',
                fontSize: '14px'
              }}>
                Notes
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px',
                  backgroundColor: 'white',
                  minHeight: '80px',
                  resize: 'vertical'
                }}
                placeholder="Enter any additional notes"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'flex-end', 
            gap: '12px',
            marginTop: '24px'
          }}>
            <button
              onClick={handleClose}
              disabled={isSaving}
              style={{
                padding: '8px 16px',
                borderRadius: '4px',
                border: '1px solid #6c757d',
                backgroundColor: '#6c757d',
                color: 'white',
                cursor: isSaving ? 'not-allowed' : 'pointer',
                fontSize: '14px'
              }}
            >
              Cancel
            </button>
            
            <button
              onClick={saveContractor}
              disabled={isSaving}
              style={{
                padding: '8px 16px',
                borderRadius: '4px',
                border: '1px solid #007bff',
                backgroundColor: isSaving ? '#6c757d' : '#007bff',
                color: 'white',
                cursor: isSaving ? 'not-allowed' : 'pointer',
                fontSize: '14px'
              }}
            >
              {isSaving ? 'Saving...' : (isNew ? 'Add Contractor' : 'Save Changes')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContractorDetailsModal;
