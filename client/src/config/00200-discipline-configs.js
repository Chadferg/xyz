// Discipline-specific configurations for the unified file uploader
// This allows easy copying of the modal across different disciplines

export const disciplineConfigs = {
  contracts: {
    department: 'Contracts',
    disciplineCode: '00435',
    acceptedFileTypes: [
      '.pdf', '.doc', '.docx', '.txt', '.csv', '.json', 
      '.xlsx', '.xls', '.pptx', '.ppt', '.jpg', '.jpeg', 
      '.png', '.gif', '.bmp', '.tiff'
    ],
    documentTypes: [
      'Contract Agreement',
      'Variation Notice',
      'Site Instruction',
      'Correspondence',
      'Invoice',
      'Purchase Order',
      'Tender Document',
      'Specification',
      'Drawing',
      'Report'
    ],
    customFields: {
      contract_number: { 
        type: 'text', 
        required: true,
        label: 'Contract Number',
        placeholder: 'Enter contract number'
      },
      contract_type: { 
        type: 'select', 
        required: true,
        label: 'Contract Type',
        options: [
          'Main Contract',
          'Subcontract',
          'Supply Contract',
          'Service Contract',
          'Framework Agreement'
        ]
      },
      contract_value: {
        type: 'number',
        required: false,
        label: 'Contract Value',
        placeholder: 'Enter contract value'
      },
      contractor_name: {
        type: 'text',
        required: false,
        label: 'Contractor Name',
        placeholder: 'Enter contractor name'
      }
    },
    processingOptions: {
      legal_analysis: true,
      compliance_check: true,
      contract_clause_extraction: true,
      risk_assessment: true
    }
  },

  civilEngineering: {
    department: 'Civil Engineering',
    disciplineCode: '00850',
    acceptedFileTypes: [
      '.pdf', '.dwg', '.dxf', '.doc', '.docx', '.xlsx', 
      '.csv', '.txt', '.jpg', '.jpeg', '.png', '.tiff',
      '.mp4', '.avi', '.mov' // Video files for site inspections
    ],
    documentTypes: [
      'Technical Drawing',
      'Calculation Sheet',
      'Site Survey',
      'Progress Report',
      'Method Statement',
      'Risk Assessment',
      'Material Certificate',
      'Test Report',
      'As-Built Drawing',
      'Site Inspection Report'
    ],
    customFields: {
      drawing_number: { 
        type: 'text', 
        required: true,
        label: 'Drawing Number',
        placeholder: 'Enter drawing number'
      },
      revision: { 
        type: 'text', 
        required: false,
        label: 'Revision',
        placeholder: 'Enter revision (e.g., A, B, C)'
      },
      discipline_code: { 
        type: 'select', 
        required: true,
        label: 'Discipline Code',
        options: [
          'CIV - Civil',
          'STR - Structural', 
          'GEO - Geotechnical',
          'HYD - Hydraulic',
          'SUR - Survey'
        ]
      },
      design_stage: {
        type: 'select',
        required: false,
        label: 'Design Stage',
        options: [
          'Concept',
          'Preliminary',
          'Detailed',
          'For Construction',
          'As-Built'
        ]
      }
    },
    processingOptions: {
      technical_analysis: true,
      drawing_recognition: true,
      calculation_extraction: true,
      specification_compliance: true
    }
  },

  electrical: {
    department: 'Electrical',
    disciplineCode: '00860',
    acceptedFileTypes: [
      '.pdf', '.dwg', '.dxf', '.doc', '.docx', '.xlsx', 
      '.csv', '.txt', '.jpg', '.jpeg', '.png'
    ],
    documentTypes: [
      'Electrical Drawing',
      'Load Schedule',
      'Cable Schedule',
      'Panel Schedule',
      'Specification',
      'Test Certificate',
      'Commissioning Report',
      'Method Statement',
      'Risk Assessment',
      'Material Submittal'
    ],
    customFields: {
      drawing_number: { 
        type: 'text', 
        required: true,
        label: 'Drawing Number',
        placeholder: 'Enter drawing number'
      },
      voltage_level: { 
        type: 'select', 
        required: false,
        label: 'Voltage Level',
        options: [
          'LV - Low Voltage',
          'MV - Medium Voltage',
          'HV - High Voltage',
          'EHV - Extra High Voltage'
        ]
      },
      system_type: {
        type: 'select',
        required: false,
        label: 'System Type',
        options: [
          'Power Distribution',
          'Lighting',
          'Fire Alarm',
          'Security',
          'Communications',
          'Control Systems'
        ]
      }
    },
    processingOptions: {
      technical_analysis: true,
      drawing_recognition: true,
      load_calculation_extraction: true,
      code_compliance_check: true
    }
  },

  mechanical: {
    department: 'Mechanical',
    disciplineCode: '00870',
    acceptedFileTypes: [
      '.pdf', '.dwg', '.dxf', '.doc', '.docx', '.xlsx', 
      '.csv', '.txt', '.jpg', '.jpeg', '.png'
    ],
    documentTypes: [
      'P&ID',
      'Equipment Schedule',
      'Piping Drawing',
      'HVAC Drawing',
      'Specification',
      'Data Sheet',
      'Test Certificate',
      'Commissioning Report',
      'Method Statement',
      'Material Certificate'
    ],
    customFields: {
      drawing_number: { 
        type: 'text', 
        required: true,
        label: 'Drawing Number',
        placeholder: 'Enter drawing number'
      },
      system_type: { 
        type: 'select', 
        required: false,
        label: 'System Type',
        options: [
          'HVAC',
          'Piping',
          'Fire Protection',
          'Plumbing',
          'Process',
          'Utilities'
        ]
      },
      equipment_tag: {
        type: 'text',
        required: false,
        label: 'Equipment Tag',
        placeholder: 'Enter equipment tag number'
      }
    },
    processingOptions: {
      technical_analysis: true,
      drawing_recognition: true,
      equipment_extraction: true,
      specification_compliance: true
    }
  },

  procurement: {
    department: 'Procurement',
    disciplineCode: '00440',
    acceptedFileTypes: [
      '.pdf', '.doc', '.docx', '.xlsx', '.csv', '.txt', 
      '.jpg', '.jpeg', '.png'
    ],
    documentTypes: [
      'Purchase Order',
      'Quotation',
      'Invoice',
      'Delivery Note',
      'Material Certificate',
      'Vendor Document',
      'Specification',
      'Technical Bid',
      'Commercial Bid',
      'Contract'
    ],
    customFields: {
      po_number: { 
        type: 'text', 
        required: false,
        label: 'PO Number',
        placeholder: 'Enter purchase order number'
      },
      vendor_name: { 
        type: 'text', 
        required: false,
        label: 'Vendor Name',
        placeholder: 'Enter vendor name'
      },
      material_code: {
        type: 'text',
        required: false,
        label: 'Material Code',
        placeholder: 'Enter material code'
      },
      delivery_date: {
        type: 'date',
        required: false,
        label: 'Delivery Date'
      }
    },
    processingOptions: {
      commercial_analysis: true,
      vendor_compliance_check: true,
      specification_matching: true,
      cost_extraction: true
    }
  },

  qualityAssurance: {
    department: 'Quality Assurance',
    disciplineCode: '00890',
    acceptedFileTypes: [
      '.pdf', '.doc', '.docx', '.xlsx', '.csv', '.txt', 
      '.jpg', '.jpeg', '.png', '.mp4', '.avi', '.mov'
    ],
    documentTypes: [
      'Inspection Report',
      'Test Certificate',
      'Non-Conformance Report',
      'Corrective Action',
      'Quality Plan',
      'Procedure',
      'Checklist',
      'Audit Report',
      'Material Certificate',
      'Calibration Certificate'
    ],
    customFields: {
      inspection_type: { 
        type: 'select', 
        required: false,
        label: 'Inspection Type',
        options: [
          'Visual Inspection',
          'Dimensional Check',
          'Material Test',
          'Functional Test',
          'Final Inspection'
        ]
      },
      test_standard: { 
        type: 'text', 
        required: false,
        label: 'Test Standard',
        placeholder: 'Enter applicable standard (e.g., ASTM, BS, ISO)'
      },
      pass_fail_status: {
        type: 'select',
        required: false,
        label: 'Status',
        options: [
          'Pass',
          'Fail',
          'Conditional Pass',
          'Pending',
          'Not Applicable'
        ]
      }
    },
    processingOptions: {
      quality_analysis: true,
      compliance_check: true,
      defect_detection: true,
      standard_verification: true
    }
  },

  hse: {
    department: 'Health, Safety & Environment',
    disciplineCode: '00895',
    acceptedFileTypes: [
      '.pdf', '.doc', '.docx', '.xlsx', '.csv', '.txt', 
      '.jpg', '.jpeg', '.png', '.mp4', '.avi', '.mov'
    ],
    documentTypes: [
      'Risk Assessment',
      'Method Statement',
      'Incident Report',
      'Safety Inspection',
      'Environmental Report',
      'Permit to Work',
      'Safety Data Sheet',
      'Training Record',
      'Emergency Procedure',
      'Audit Report'
    ],
    customFields: {
      risk_level: { 
        type: 'select', 
        required: false,
        label: 'Risk Level',
        options: [
          'Low',
          'Medium',
          'High',
          'Critical'
        ]
      },
      incident_type: { 
        type: 'select', 
        required: false,
        label: 'Incident Type',
        options: [
          'Near Miss',
          'First Aid',
          'Medical Treatment',
          'Lost Time Injury',
          'Environmental Incident',
          'Property Damage'
        ]
      },
      permit_type: {
        type: 'select',
        required: false,
        label: 'Permit Type',
        options: [
          'Hot Work',
          'Confined Space',
          'Working at Height',
          'Excavation',
          'Electrical Work',
          'General Work'
        ]
      }
    },
    processingOptions: {
      safety_analysis: true,
      risk_assessment: true,
      compliance_check: true,
      incident_classification: true
    }
  }
};

// Helper function to get configuration for a discipline
export const getDisciplineConfig = (disciplineCode) => {
  const config = Object.values(disciplineConfigs).find(
    config => config.disciplineCode === disciplineCode
  );
  
  if (!config) {
    console.warn(`No configuration found for discipline code: ${disciplineCode}`);
    return disciplineConfigs.contracts; // Fallback to contracts
  }
  
  return config;
};

// Helper function to get all available disciplines
export const getAvailableDisciplines = () => {
  return Object.keys(disciplineConfigs).map(key => ({
    key,
    ...disciplineConfigs[key]
  }));
};

// Helper function to validate discipline configuration
export const validateDisciplineConfig = (config) => {
  const requiredFields = ['department', 'disciplineCode', 'documentTypes'];
  const missingFields = requiredFields.filter(field => !config[field]);
  
  if (missingFields.length > 0) {
    throw new Error(`Missing required fields in discipline config: ${missingFields.join(', ')}`);
  }
  
  return true;
};

export default disciplineConfigs;
