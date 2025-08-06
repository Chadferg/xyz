import React from "react";
import LocalFileModal from "./LocalFileModal.js";
// Future imports:
// import CloudUploadModal from "./CloudUploadModal.js";
// import UnstructuredDataModal from "./UnstructuredDataModal.js";

/**
 * Modal Service Factory
 * Creates appropriate modal components based on type and configuration
 */
class ModalService {
  /**
   * Create a modal component based on type
   * @param {string} type - Modal type ('local', 'cloud', 'unstructured')
   * @param {object} config - Modal configuration
   * @returns {React.Component} Modal component
   */
  static createModal(type, config = {}) {
    const defaultConfig = {
      contractsTheme: {
        primary: "#000000",
        secondary: "#F0F8FF",
        success: "#155724",
        danger: "#721c24",
        warning: "#856404",
        orange: "#FF8C00",
        lightOrange: "#FFE4B5",
      },
      disciplineCode: "00435",
      department: "Contracts",
      ...config
    };

    switch (type.toLowerCase()) {
      case 'local':
      case 'localfile':
      case 'upload':
        return <LocalFileModal {...defaultConfig} />;
      
      case 'cloud':
      case 'cloudupload':
      case 'bulk':
        // TODO: Implement CloudUploadModal
        console.warn('CloudUploadModal not yet implemented, falling back to LocalFileModal');
        return <LocalFileModal {...defaultConfig} />;
      
      case 'unstructured':
      case 'data':
      case 'text':
        // TODO: Implement UnstructuredDataModal
        console.warn('UnstructuredDataModal not yet implemented, falling back to LocalFileModal');
        return <LocalFileModal {...defaultConfig} />;
      
      default:
        console.warn(`Unknown modal type: ${type}, falling back to LocalFileModal`);
        return <LocalFileModal {...defaultConfig} />;
    }
  }

  /**
   * Get available modal types
   * @returns {Array<string>} Available modal types
   */
  static getAvailableTypes() {
    return [
      'local',      // Local file upload
      'cloud',      // Cloud storage bulk import (planned)
      'unstructured' // Unstructured data input (planned)
    ];
  }

  /**
   * Get modal type capabilities
   * @param {string} type - Modal type
   * @returns {object} Capabilities object
   */
  static getCapabilities(type) {
    const capabilities = {
      local: {
        fileUpload: true,
        dragDrop: true,
        multipleFiles: true,
        fileValidation: true,
        metadataCapture: true,
        processingOptions: true,
        documentNumbering: true,
        pathGeneration: true,
        ocrSupport: true,
        aiProcessing: true,
        userAccessControl: true,
        implemented: true
      },
      cloud: {
        fileUpload: false,
        cloudSync: true,
        bulkImport: true,
        providerAuth: true,
        asyncTransfer: true,
        metadataCapture: true,
        processingOptions: true,
        implemented: false // TODO
      },
      unstructured: {
        textInput: true,
        jsonInput: true,
        schemaValidation: true,
        formatConversion: true,
        metadataCapture: true,
        processingOptions: true,
        implemented: false // TODO
      }
    };

    return capabilities[type.toLowerCase()] || {};
  }

  /**
   * Validate modal configuration
   * @param {string} type - Modal type
   * @param {object} config - Configuration object
   * @returns {object} Validation result
   */
  static validateConfig(type, config) {
    const errors = [];
    const warnings = [];

    // Check required props
    if (!config.onClose && !config.closeModal) {
      errors.push('Modal must have onClose or closeModal prop');
    }

    // Type-specific validation
    switch (type.toLowerCase()) {
      case 'local':
        if (!config.supabaseClient && !config.supabase) {
          warnings.push('Supabase client not provided, may cause upload issues');
        }
        break;
      
      case 'cloud':
        if (!config.cloudProvider) {
          warnings.push('Cloud provider not specified');
        }
        break;
      
      case 'unstructured':
        if (!config.dataSchema) {
          warnings.push('Data schema not provided for validation');
        }
        break;
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Create modal with validation
   * @param {string} type - Modal type
   * @param {object} config - Configuration object
   * @returns {object} Result with modal component or errors
   */
  static createValidatedModal(type, config) {
    const validation = this.validateConfig(type, config);
    
    if (!validation.isValid) {
      return {
        success: false,
        errors: validation.errors,
        warnings: validation.warnings,
        modal: null
      };
    }

    const modal = this.createModal(type, config);
    
    return {
      success: true,
      errors: [],
      warnings: validation.warnings,
      modal
    };
  }
}

/**
 * Legacy compatibility wrapper for existing UpsertFileModal usage
 * @param {object} props - Modal props
 * @returns {React.Component} LocalFileModal component
 */
export const UpsertFileModal = (props) => {
  return ModalService.createModal('local', {
    ...props,
    disciplineCode: props.disciplineCode || '00435',
    department: props.department || 'Contracts'
  });
};

/**
 * Convenience functions for specific modal types
 */
export const createLocalFileModal = (config) => ModalService.createModal('local', config);
export const createCloudUploadModal = (config) => ModalService.createModal('cloud', config);
export const createUnstructuredDataModal = (config) => ModalService.createModal('unstructured', config);

/**
 * Hook for using modal service in functional components
 * @param {string} defaultType - Default modal type
 * @returns {object} Modal service functions
 */
export const useModalService = (defaultType = 'local') => {
  const createModal = (type = defaultType, config = {}) => {
    return ModalService.createModal(type, config);
  };

  const createValidatedModal = (type = defaultType, config = {}) => {
    return ModalService.createValidatedModal(type, config);
  };

  const getCapabilities = (type = defaultType) => {
    return ModalService.getCapabilities(type);
  };

  return {
    createModal,
    createValidatedModal,
    getCapabilities,
    getAvailableTypes: ModalService.getAvailableTypes,
    validateConfig: ModalService.validateConfig
  };
};

export default ModalService;
