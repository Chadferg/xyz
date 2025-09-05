import React, { useState, useCallback, useEffect } from "react";
import { getSupabase } from "@common/js/auth/00175-supabase-client.js";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import ApprovalWorkflowPalette from "./components/ApprovalWorkflowPalette.js";
import WorkflowBuilder from "./components/WorkflowBuilder.js";
import WorkflowPreview from "./components/WorkflowPreview.js";
import "./css/01300-approval-workflow-builder.css";

const ApprovalWorkflowBuilderPage = ({ selectedWorkflow }) => {
  const [components, setComponents] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [templateName, setTemplateName] = useState("");
  const [templateDescription, setTemplateDescription] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedDocumentType, setSelectedDocumentType] = useState("");
  const [departments, setDepartments] = useState([]);
  const [documentTypes, setDocumentTypes] = useState([]);
  const [routingTemplates, setRoutingTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  // Initialize data on component mount
  useEffect(() => {
    const initializeData = async () => {
      try {
        await Promise.all([
          loadDepartments(),
          loadDocumentTypes(),
          loadRoutingTemplates(),
        ]);
      } catch (error) {
        console.error("Error initializing workflow builder:", error);
      } finally {
        setLoading(false);
      }
    };

    initializeData();
  }, []);

  // Load selected workflow for editing
  useEffect(() => {
    if (selectedWorkflow) {
      console.log("Loading workflow for editing:", selectedWorkflow.name);

      // Load workflow metadata
      setTemplateName(selectedWorkflow.name || "");
      setTemplateDescription(selectedWorkflow.description || "");

      // Load department (find by name or set to empty if not found)
      const deptOption = departments.find(
        (dept) => dept.name === selectedWorkflow.department
      );
      if (deptOption) {
        setSelectedDepartment(deptOption.id);
        // Try to match document type to selected department
        const docTypeOption = documentTypes.find(
          (dt) => dt.discipline_name === selectedWorkflow.department
        );
        if (docTypeOption) {
          setSelectedDocumentType(docTypeOption.id);
        }
      }

      // Load components with proper structure
      if (
        selectedWorkflow.components &&
        Array.isArray(selectedWorkflow.components)
      ) {
        const loadedComponents = selectedWorkflow.components.map(
          (comp, index) => ({
            id: comp.id || `${comp.type || "unknown"}-${Date.now()}-${index}`,
            type: comp.type || "unknown",
            label: comp.label || getComponentLabel(comp.type),
            config: comp.config || {},
            validationErrors: comp.validationErrors || [],
          })
        );

        console.log("Loaded components:", loadedComponents);
        setComponents(loadedComponents);
      }

      // Scroll to show the loaded workflow
      setTimeout(() => {
        const builderElement = document.querySelector(
          ".workflow-builder-container"
        );
        if (builderElement) {
          builderElement.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 500);
    }
  }, [selectedWorkflow, departments, documentTypes]);

  // Helper function to get component labels
  const getComponentLabel = (type) => {
    const labelMap = {
      "manager-approval": "Manager Approval",
      "director-approval": "Director Approval",
      "officer-approval": "Officer Approval",
      "legal-review": "Legal Review",
      "procurement-manager-approval": "Procurement Manager Approval",
      "amount-threshold": "Amount Threshold",
      "department-filter": "Department Filter",
      "parallel-approval": "Parallel Approval",
      "escalation-trigger": "Escalation Trigger",
      "reminder-notification": "Reminder Notification",
    };
    return labelMap[type] || `${type} Component`;
  };

  // Load departments from database
  const loadDepartments = async () => {
    try {
      const supabase = await getSupabase();
      const { data, error } = await supabase
        .from("document_types_by_discipline")
        .select("id, discipline_name, discipline_code")
        .order("discipline_name");

      if (error) throw error;

      // Transform to match expected format
      const transformedDepartments = (data || []).map((item) => ({
        id: item.id,
        name: item.discipline_name,
        code: item.discipline_code,
      }));

      // Remove duplicates by name
      const uniqueDepartments = transformedDepartments.filter(
        (item, index, self) =>
          index ===
          self.findIndex((t) => t.name === item.name && t.code === item.code)
      );

      setDepartments(uniqueDepartments);
    } catch (error) {
      console.error("Error loading departments:", error);
      setDepartments([]);
    }
  };

  // Load document types from database
  const loadDocumentTypes = async () => {
    try {
      const supabase = await getSupabase();
      const { data, error } = await supabase
        .from("document_types_by_discipline")
        .select("id, document_type, document_type_code, discipline_name")
        .order("document_type");

      if (error) throw error;

      // Transform to match expected format
      const transformedDocTypes = (data || []).map((item) => ({
        id: item.id,
        name: item.document_type,
        code: item.document_type_code,
        discipline_name: item.discipline_name,
      }));

      setDocumentTypes(transformedDocTypes);
    } catch (error) {
      console.error("Error loading document types:", error);
      setDocumentTypes([]);
    }
  };

  // Load routing templates from our routing API
  const loadRoutingTemplates = async () => {
    try {
      console.log("[FRONTEND] Loading routing templates...");
      const response = await fetch("/api/routing/templates");

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.success && data.templates) {
        console.log(
          `[FRONTEND] Loaded ${data.templates.length} routing templates:`,
          data.templates
        );
        setRoutingTemplates(data.templates);
      } else {
        console.log("[FRONTEND] Using sample templates...");
        // Provide sample templates when API is not available
        const sampleTemplates = [
          {
            id: 1,
            template_name: "Contract Standard Approval",
            document_type: "Contract",
            step_count: 3,
            is_active: true,
            created_at: new Date().toISOString(),
          },
          {
            id: 2,
            template_name: "Engineering Document Review",
            document_type: "Technical",
            step_count: 2,
            is_active: true,
            created_at: new Date().toISOString(),
          },
          {
            id: 3,
            template_name: "Quick Document Review",
            document_type: "Contract",
            step_count: 1,
            is_active: true,
            created_at: new Date().toISOString(),
          },
        ];
        setRoutingTemplates(sampleTemplates);
      }
    } catch (error) {
      console.error("[FRONTEND] Error loading routing templates:", error);
      console.log("[FRONTEND] Using sample templates as fallback...");
      // Provide sample templates when API fails
      const sampleTemplates = [
        {
          id: 1,
          template_name: "Contract Standard Approval",
          document_type: "Contract",
          step_count: 3,
          is_active: true,
          created_at: new Date().toISOString(),
        },
        {
          id: 2,
          template_name: "Basic Document Review",
          document_type: "Contract",
          step_count: 1,
          is_active: true,
          created_at: new Date().toISOString(),
        },
      ];
      setRoutingTemplates(sampleTemplates);
    }
  };

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Handle drag start
  const handleDragStart = useCallback((event) => {
    setActiveId(event.active.id);
  }, []);

  // Handle drag end - add components to workflow
  const handleDragEnd = useCallback(
    async (event) => {
      const { active, over } = event;
      setActiveId(null);

      if (!over) return;

      // Handle dropping from palette to workflow builder
      if (
        active.data.current?.type === "palette-item" &&
        over.id === "workflow-builder"
      ) {
        const newComponent = {
          id: `${active.id}-${Date.now()}`,
          type: active.id,
          label: active.data.current.label,
          config: active.data.current.defaultConfig || {},
          validationErrors: [],
        };

        setComponents((prevComponents) => [...prevComponents, newComponent]);
        return;
      }

      // Handle reordering within workflow
      if (
        active.data.current?.type === "workflow-step" &&
        over.data.current?.type === "workflow-step"
      ) {
        const oldIndex = components.findIndex((item) => item.id === active.id);
        const newIndex = components.findIndex((item) => item.id === over.id);

        if (oldIndex !== newIndex) {
          const updatedComponents = arrayMove(components, oldIndex, newIndex);
          setComponents(updatedComponents);
        }
      }
    },
    [components]
  );

  // Update component configuration
  const handleUpdateComponent = useCallback((id, updatedConfig) => {
    setComponents((prevComponents) =>
      prevComponents.map((component) =>
        component.id === id
          ? { ...component, config: updatedConfig, validationErrors: [] }
          : component
      )
    );
  }, []);

  // Remove component from workflow
  const handleRemoveComponent = useCallback((id) => {
    setComponents((prevComponents) =>
      prevComponents.filter((component) => component.id !== id)
    );
  }, []);

  // Clear entire workflow
  const handleClearWorkflow = useCallback(() => {
    setComponents([]);
  }, []);

  // Validate workflow configuration
  const handleValidateWorkflow = useCallback(() => {
    const updatedComponents = components.map((component) => {
      const errors = validateComponent(component);
      return { ...component, validationErrors: errors };
    });

    setComponents(updatedComponents);

    const hasErrors = updatedComponents.some(
      (comp) => comp.validationErrors.length > 0
    );
    if (hasErrors) {
      alert("Workflow validation failed. Please fix the highlighted issues.");
    } else {
      alert("Workflow validation passed!");
    }
  }, [components]);

  // Validate individual component
  const validateComponent = (component) => {
    const errors = [];

    switch (component.type) {
      case "amount-threshold":
        if (!component.config?.threshold || component.config.threshold <= 0) {
          errors.push("Amount threshold must be greater than 0");
        }
        if (!component.config?.condition) {
          errors.push("Condition must be specified");
        }
        break;

      case "department-filter":
        if (!component.config?.departments?.length) {
          errors.push("At least one department must be selected");
        }
        break;

      case "escalation-trigger":
        if (
          !component.config?.triggerHours ||
          component.config.triggerHours <= 0
        ) {
          errors.push("Escalation trigger hours must be greater than 0");
        }
        break;

      case "parallel-approval":
        if (component.config?.minimumApprovals <= 0) {
          errors.push("Minimum approvals must be greater than 0");
        }
        break;

      case "reminder-notification":
        if (!component.config?.channels?.length) {
          errors.push("At least one notification channel must be selected");
        }
        break;

      default:
        // Validate approver roles
        if (
          component.type.includes("manager") ||
          component.type.includes("director") ||
          component.type.includes("officer")
        ) {
          if (component.config?.required && !component.config?.timeoutHours) {
            errors.push("Required approvals must have a timeout");
          }
        }
        break;
    }

    return errors;
  };

  // Save workflow template
  const handleSaveWorkflow = async () => {
    if (!templateName.trim()) {
      alert("Please enter a template name");
      return;
    }

    if (components.length === 0) {
      alert("Please add at least one component to the workflow");
      return;
    }

    setSaving(true);

    try {
      const workflowConfig = {
        name: templateName.trim(),
        description: templateDescription.trim(),
        department: selectedDepartment,
        documentType: selectedDocumentType,
        components: components,
        metadata: {
          createdBy: "governance-user", // Should come from auth context
          createdAt: new Date().toISOString(),
          version: 1,
        },
      };

      const response = await fetch("/api/approval-workflows/templates", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(workflowConfig),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to save template");
      }

      const result = await response.json();
      alert("Workflow template saved successfully!");
      console.log("Saved template:", result);

      // Reset form
      setTemplateName("");
      setTemplateDescription("");
      setSelectedDepartment("");
      setSelectedDocumentType("");
      setComponents([]);
    } catch (error) {
      console.error("Error saving workflow:", error);
      alert("Failed to save workflow: " + error.message);
    } finally {
      setSaving(false);
    }
  };

  // Export workflow configuration
  const handleExportWorkflow = () => {
    const exportData = {
      name: templateName || "Unnamed Workflow",
      description: templateDescription,
      department: selectedDepartment,
      documentType: selectedDocumentType,
      components: components,
      exportDate: new Date().toISOString(),
      version: "1.0",
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${exportData.name.replace(/\s+/g, "_")}_workflow.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Get unique document types for selected department
  const getDocumentTypesForDepartment = (departmentId) => {
    const selectedDept = departments.find((dept) => dept.id === departmentId);
    if (!selectedDept) return [];

    return documentTypes.filter(
      (dt) => dt.discipline_name === selectedDept.name
    );
  };

  if (loading) {
    return (
      <div className="approval-workflow-builder-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading workflow builder...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="approval-workflow-builder-page"
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        gap: "16px",
      }}
    >
      {/* Professional Header with Actions */}
      <div
        className="builder-header-section"
        style={{
          background: "white",
          borderRadius: "12px",
          padding: "20px",
          border: "1px solid #e9ecef",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "16px",
          }}
        >
          <h3
            style={{
              margin: "0",
              color: "var(--dark-gray)",
              fontSize: "20px",
              fontWeight: "600",
            }}
          >
            <span style={{ marginRight: "8px" }}>⚙️</span>
            Approval Workflow Builder
          </h3>
          <div
            style={{
              display: "flex",
              gap: "12px",
              alignItems: "center",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <span
                style={{
                  fontSize: "18px",
                  color: components.length > 0 ? "#28a745" : "#6c757d",
                }}
              >
                {components.length > 0 ? "🟢" : "⚪"}
              </span>
              <small style={{ color: "var(--secondary-color)" }}>
                {components.length} component
                {components.length !== 1 ? "s" : ""} added
              </small>
            </div>
          </div>
        </div>

        {/* Configuration Row */}
        <div
          style={{
            display: "flex",
            gap: "16px",
            alignItems: "flex-end",
            flexWrap: "wrap",
          }}
        >
          {/* Template Name */}
          <div style={{ flex: "1", minWidth: "250px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "6px",
                fontSize: "13px",
                fontWeight: "600",
                color: "var(--dark-gray)",
              }}
            >
              Template Name *
            </label>
            <input
              type="text"
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder="e.g., Procurement Approval Matrix"
              style={{
                width: "100%",
                padding: "10px 12px",
                border: "2px solid #e9ecef",
                borderRadius: "8px",
                fontSize: "14px",
                outline: "none",
                transition: "border-color 0.2s ease",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#007bff")}
              onBlur={(e) => (e.target.style.borderColor = "#e9ecef")}
            />
          </div>

          {/* Department */}
          <div style={{ flex: "1", minWidth: "200px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "6px",
                fontSize: "13px",
                fontWeight: "600",
                color: "var(--dark-gray)",
              }}
            >
              Department
            </label>
            <select
              value={selectedDepartment}
              onChange={(e) => {
                setSelectedDepartment(e.target.value);
                setSelectedDocumentType(""); // Reset document type
              }}
              style={{
                width: "100%",
                padding: "10px 12px",
                border: "2px solid #e9ecef",
                borderRadius: "8px",
                fontSize: "14px",
                outline: "none",
                transition: "border-color 0.2s ease",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#007bff")}
              onBlur={(e) => (e.target.style.borderColor = "#e9ecef")}
            >
              <option value="">Select Department</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name} ({dept.code})
                </option>
              ))}
            </select>
          </div>

          {/* Document Type - Only show if department selected */}
          {selectedDepartment && (
            <div style={{ flex: "1", minWidth: "200px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "6px",
                  fontSize: "13px",
                  fontWeight: "600",
                  color: "var(--dark-gray)",
                }}
              >
                Document Type
              </label>
              <select
                value={selectedDocumentType}
                onChange={(e) => setSelectedDocumentType(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  border: "2px solid #e9ecef",
                  borderRadius: "8px",
                  fontSize: "14px",
                  outline: "none",
                  transition: "border-color 0.2s ease",
                }}
                onFocus={(e) => (e.target.style.borderColor = "#007bff")}
                onBlur={(e) => (e.target.style.borderColor = "#e9ecef")}
              >
                <option value="">Select Document Type</option>
                {getDocumentTypesForDepartment(selectedDepartment).map(
                  (docType) => (
                    <option key={docType.id} value={docType.id}>
                      {docType.name} ({docType.code})
                    </option>
                  )
                )}
              </select>
            </div>
          )}

          {/* Action Buttons */}
          <div
            style={{
              display: "flex",
              gap: "8px",
              alignSelf: "flex-end",
            }}
          >
            <button
              onClick={handleExportWorkflow}
              disabled={components.length === 0}
              style={{
                padding: "10px 16px",
                border: "2px solid #17a2b8",
                borderRadius: "8px",
                background: components.length === 0 ? "#f8f9fa" : "#17a2b8",
                color: components.length === 0 ? "#6c757d" : "white",
                fontSize: "14px",
                fontWeight: "600",
                cursor: components.length === 0 ? "not-allowed" : "pointer",
                transition: "all 0.2s ease",
              }}
              onMouseOver={(e) => {
                if (components.length > 0) {
                  e.target.style.transform = "translateY(-1px)";
                  e.target.style.boxShadow =
                    "0 4px 12px rgba(23, 162, 184, 0.3)";
                }
              }}
              onMouseOut={(e) => {
                e.target.style.transform = "translateY(0)";
                e.target.style.boxShadow = "none";
              }}
            >
              📊 Export
            </button>
            <button
              onClick={handleSaveWorkflow}
              disabled={
                !templateName.trim() || saving || components.length === 0
              }
              style={{
                padding: "10px 16px",
                border: "2px solid #28a745",
                borderRadius: "8px",
                background:
                  !templateName.trim() || saving || components.length === 0
                    ? "#f8f9fa"
                    : "#28a745",
                color:
                  !templateName.trim() || saving || components.length === 0
                    ? "#6c757d"
                    : "white",
                fontSize: "14px",
                fontWeight: "600",
                cursor:
                  !templateName.trim() || saving || components.length === 0
                    ? "not-allowed"
                    : "pointer",
                transition: "all 0.2s ease",
              }}
              onMouseOver={(e) => {
                if (templateName.trim() && !saving && components.length > 0) {
                  e.target.style.transform = "translateY(-1px)";
                  e.target.style.boxShadow =
                    "0 4px 12px rgba(40, 167, 69, 0.3)";
                }
              }}
              onMouseOut={(e) => {
                e.target.style.transform = "translateY(0)";
                e.target.style.boxShadow = "none";
              }}
            >
              {saving ? "💾 Saving..." : "💾 Save Template"}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        modifiers={[restrictToVerticalAxis]}
      >
        <div
          className="workflow-builder-container"
          style={{
            flex: "1",
            display: "grid",
            gridTemplateColumns: "280px 1fr 450px",
            gap: "16px",
            minHeight: "500px",
            width: "100%",
            boxSizing: "border-box",
          }}
        >
          {/* Left Panel - Component Palette */}
          <div
            className="left-panel"
            style={{
              background: "white",
              borderRadius: "12px",
              border: "1px solid #e9ecef",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
              overflow: "auto",
              scrollbarWidth: "thin",
              scrollbarColor: "#6c757d transparent",
            }}
          >
            <div
              style={{
                padding: "16px",
                background: "linear-gradient(135deg, #f8f9fa, #e9ecef)",
                borderBottom: "1px solid #dee2e6",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <span style={{ fontSize: "18px" }}>🎨</span>
              <h5
                style={{
                  margin: "0",
                  color: "var(--dark-gray)",
                  fontWeight: "600",
                }}
              >
                Component Palette
              </h5>
            </div>
            <ApprovalWorkflowPalette />
          </div>

          {/* Center Panel - Builder Area */}
          <div
            className="center-panel"
            style={{
              background: "white",
              borderRadius: "12px",
              border: "2px dashed #dee2e6",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
              overflow: "visible",
              transition: "border-color 0.2s ease",
              height: "100%"
            }}
          >
            <div
              style={{
                padding: "16px",
                background: "linear-gradient(135deg, #f8f9fa, #e9ecef)",
                borderBottom: "1px solid #dee2e6",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <span style={{ fontSize: "18px" }}>⚙️</span>
              <h5
                style={{
                  margin: "0",
                  color: "var(--dark-gray)",
                  fontWeight: "600",
                }}
              >
                Workflow Builder
              </h5>
              <div style={{ marginLeft: "auto" }}>
                <span
                  style={{
                    fontSize: "12px",
                    color: "var(--secondary-color)",
                    background: "rgba(255, 255, 255, 0.8)",
                    padding: "4px 8px",
                    borderRadius: "4px",
                    fontWeight: "500",
                  }}
                >
                  {components.length} components
                </span>
              </div>
            </div>
            <SortableContext
              items={components.map((comp) => comp.id)}
              strategy={verticalListSortingStrategy}
            >
              <WorkflowBuilder
                components={components}
                onUpdateComponent={handleUpdateComponent}
                onRemoveComponent={handleRemoveComponent}
                onClearWorkflow={handleClearWorkflow}
                onValidateWorkflow={handleValidateWorkflow}
              />
            </SortableContext>
          </div>

          {/* Right Panel - Preview */}
          <div
            className="right-panel"
            style={{
              background: "white",
              borderRadius: "12px",
              border: "1px solid #e9ecef",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
              overflow: "auto",
              scrollbarWidth: "thin",
              scrollbarColor: "#6c757d transparent",
            }}
          >
            <div
              style={{
                padding: "16px",
                background: "linear-gradient(135deg, #f8f9fa, #e9ecef)",
                borderBottom: "1px solid #dee2e6",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <span style={{ fontSize: "18px" }}>👁️</span>
              <h5
                style={{
                  margin: "0",
                  color: "var(--dark-gray)",
                  fontWeight: "600",
                }}
              >
                Workflow Preview
              </h5>
            </div>
            <WorkflowPreview
              components={components}
              workflowConfig={{
                name: templateName,
                department: selectedDepartment,
                documentType: selectedDocumentType,
              }}
              onExport={handleExportWorkflow}
              onSave={handleSaveWorkflow}
            />
          </div>
        </div>
      </DndContext>

      {/* Professional Footer */}
      <div
        style={{
          background: "white",
          borderRadius: "12px",
          padding: "16px",
          border: "1px solid #e9ecef",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
          textAlign: "center",
        }}
      >
        <div
          style={{
            color: "var(--secondary-color)",
            fontSize: "13px",
          }}
        >
          <p style={{ margin: "0 0 4px 0", fontWeight: "500" }}>
            ✉️ Drag components from the palette to build your approval workflow
          </p>
          <small style={{ opacity: "0.8" }}>
            Built with advanced drag-and-drop workflow builder technology
          </small>
        </div>
      </div>
    </div>
  );
};

export default ApprovalWorkflowBuilderPage;
