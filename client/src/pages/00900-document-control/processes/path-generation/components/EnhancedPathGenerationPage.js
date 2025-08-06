import React, { useState, useCallback, useEffect } from "react";
import { getSupabase } from "@common/js/auth/00175-supabase-client.js";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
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
import PathComponentPalette from "./PathComponentPalette.js";
import PathBuilder from "./PathBuilder.js";
import EnhancedPathPreview from "./EnhancedPathPreview.js";
import DisciplineDocumentPathManager from "./DisciplineDocumentPathManager.js";
import "../css/00900-path-generation.css";
import "../css/00900-path-generation-enhanced.css";

const EnhancedPathGenerationPage = () => {
  const [components, setComponents] = useState([]);
  const [generatedPath, setGeneratedPath] = useState("");
  const [activeId, setActiveId] = useState(null);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [disciplines, setDisciplines] = useState([]);
  const [documentTypes, setDocumentTypes] = useState([]);
  const [selectedDiscipline, setSelectedDiscipline] = useState("");
  const [selectedDocumentType, setSelectedDocumentType] = useState("");
  const [currentDisciplineDocPath, setCurrentDisciplineDocPath] = useState(null);
  const [viewMode, setViewMode] = useState("builder"); // 'builder' or 'manager'

  // Initialize settings manager and load data
  useEffect(() => {
    const init = async () => {
      try {
        await settingsManager.initialize();
        setIsSettingsInitialized(true);
        await loadDisciplinesAndDocumentTypes();
      } catch (error) {
        console.error("Error initializing:", error);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const loadDisciplinesAndDocumentTypes = async () => {
    const supabase = await getSupabase();
    
    // Load disciplines
    const { data: disciplinesData } = await supabase
      .from("disciplines")
      .select("id, name, code")
      .order("name");
    
    // Load document types
    const { data: documentTypesData } = await supabase
      .from("document_types_by_discipline")
      .select("id, name, code, discipline_id")
      .order("name");

    setDisciplines(disciplinesData || []);
    setDocumentTypes(documentTypesData || []);
  };

  // Listen for accordion configuration changes
  useEffect(() => {
    const handleAccordionConfigChange = (event) => {
      console.log(
        "[EnhancedPathGenerationPage] Received accordion config change:",
        event.detail
      );
      if (event.detail.type === "sector" || event.detail.type === "organization") {
        setGeneratedPath(generatePath(components));
      }
    };

    window.addEventListener("accordionConfigChanged", handleAccordionConfigChange);
    return () => {
      window.removeEventListener(
        "accordionConfigChanged",
        handleAccordionConfigChange
      );
    };
  }, [components]);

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

  const stripNumericPrefix = (str) => {
    return str.replace(/^\d+-/, "");
  };

  const fetchFromSupabase = async (component) => {
    const supabase = await getSupabase();
    const tableMapping = {
      "company-name": "companies",
      "organization-name": "organizations",
      "project-name": "projects",
      "project-stage": "project_phases",
      "discipline-name": "disciplines",
      "document-type": "document_types_by_discipline",
    };

    const tableName = tableMapping[component.type];
    if (!tableName) return null;

    const { data, error } = await supabase
      .from(tableName)
      .select("*")
      .eq("id", component.config?.id)
      .single();

    if (error) {
      console.error(`Error fetching ${component.type}:`, error);
      return null;
    }
    return data;
  };

  const generatePath = async (components) => {
    if (components.length === 0) return "";

    const componentValues = await Promise.all(
      components.map(async (component) => {
        const supabaseData = await fetchFromSupabase(component);
        
        switch (component.type) {
          case "custom-folder":
            return component.config?.name || "folder";
          case "bucket-name":
            return component.config?.name || "bucket";
          case "storage-path":
            return component.config?.path || "";
          case "year":
            return component.config?.format === "YY" ? "25" : "2025";
          case "month": {
            const monthFormat = component.config?.format || "MM";
            return monthFormat === "MM"
              ? "07"
              : monthFormat === "MMM"
                ? "Jul"
                : "July";
          }
          case "day":
            return component.config?.format === "D" ? "8" : "08";
          case "separator": {
            const sepType = component.config?.type || "slash";
            const separators = {
              slash: "/",
              hyphen: "-",
              underscore: "_",
              dot: ".",
              custom: component.config?.customChar || "|",
            };
            return separators[sepType];
          }
          case "document-type": {
            const docType = supabaseData?.name || component.config?.name || "";
            return docType.replace(/^\d+-/, "");
          }
          case "document-type-code":
            return supabaseData?.code || component.config?.code || "";
          case "discipline-code":
            return supabaseData?.code || component.config?.code || "";
          case "discipline-name":
            return stripNumericPrefix(
              supabaseData?.name || component.config?.name || ""
            );
          case "organization-id":
            return supabaseData?.id || component.config?.id || "";
          case "organization-name":
            return supabaseData?.name || component.config?.name || "";
          case "organization-code":
            return supabaseData?.code || component.config?.code || "";
          case "company-id":
            return supabaseData?.id || component.config?.id || "";
          case "company-name":
            return supabaseData?.name || component.config?.name || "";
          case "project-number":
            return supabaseData?.number || component.config?.number || "";
          case "project-name":
            return supabaseData?.name || component.config?.name || "";
          case "project-stage":
            return supabaseData?.stage || component.config?.stage || "";
          case "package-number":
            return supabaseData?.number || component.config?.number || "";
          case "contract-number":
            return supabaseData?.number || component.config?.number || "";
          case "unique-document-id":
            return supabaseData?.id || component.config?.id || "";
          case "revision-number":
            return component.config?.format === "alphabetic" ? "A" : "1";
          case "auto-increment": {
            const padding = component.config?.padding || 4;
            const prefix = component.config?.prefix || "";
            const suffix = component.config?.suffix || "";
            return `${prefix}${"1".padStart(padding, "0")}${suffix}`;
          }
          default:
            return stripNumericPrefix(component.label || "");
        }
      })
    );

    return componentValues.join("/");
  };

  const handleAddComponent = async (type) => {
    const newComponent = {
      id: `component-${Date.now()}`,
      type,
      label: getComponentLabel(type),
      config: getDefaultConfig(type),
    };

    const updatedComponents = [...components, newComponent];
    setComponents(updatedComponents);
    try {
      const path = await generatePath(updatedComponents);
      setGeneratedPath(path);
    } catch (error) {
      console.error("Error generating path:", error);
    }
  };

  const handleUpdateComponent = async (id, updatedConfig) => {
    const updatedComponents = components.map((component) =>
      component.id === id ? { ...component, config: updatedConfig } : component
    );
    setComponents(updatedComponents);
    try {
      const path = await generatePath(updatedComponents);
      setGeneratedPath(path);
    } catch (error) {
      console.error("Error generating path:", error);
    }
  };

  const handleRemoveComponent = async (id) => {
    const updatedComponents = components.filter(
      (component) => component.id !== id
    );
    setComponents(updatedComponents);
    try {
      const path = await generatePath(updatedComponents);
      setGeneratedPath(path);
    } catch (error) {
      console.error("Error generating path:", error);
    }
  };

  const handleClearPath = () => {
    setComponents([]);
    setGeneratedPath("");
  };

  const handleDragStart = useCallback((event) => {
    setActiveId(event.active.id);
  }, []);

  const handleDragEnd = useCallback(
    async (event) => {
      const { active, over } = event;
      setActiveId(null);

      if (!over) return;

      // Handle dropping from palette to path builder
      if (
        active.data.current?.type === "palette-item" &&
        over.id === "path-builder"
      ) {
        const newComponent = {
          id: `${active.id}-${Date.now()}`,
          type: active.id,
          label: active.data.current.label,
          config: active.data.current.defaultConfig || {},
        };
        const updatedComponents = [...components, newComponent];
        setComponents(updatedComponents);
        try {
          const path = await generatePath(updatedComponents);
          setGeneratedPath(path);
        } catch (error) {
          console.error("Error generating path:", error);
        }
        return;
      }

      // Handle reordering within builder
      if (
        active.data.current?.type === "path-component" &&
        over.data.current?.type === "path-component"
      ) {
        const oldIndex = components.findIndex((item) => item.id === active.id);
        const newIndex = components.findIndex((item) => item.id === over.id);

        if (oldIndex !== newIndex) {
          const updatedItems = arrayMove(components, oldIndex, newIndex);
          setComponents(updatedItems);
          try {
            const path = await generatePath(updatedItems);
            setGeneratedPath(path);
          } catch (error) {
            console.error("Error generating path:", error);
          }
        }
      }
    },
    [components]
  );

  const handleDisciplineDocPathSelect = (path) => {
    setCurrentDisciplineDocPath(path);
    if (path && path.path_configuration) {
      setComponents(path.path_configuration);
      setGeneratedPath(path.path_template);
    }
  };

  const handleSaveToDisciplineDoc = async () => {
    if (!selectedDiscipline || !selectedDocumentType) {
      alert("Please select both discipline and document type");
      return;
    }

    try {
      const response = await fetch("/api/discipline-document-paths", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          discipline_id: selectedDiscipline,
          document_type_id: selectedDocumentType,
          path_configuration: components,
          path_template: generatedPath,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (errorData.error.includes("already exists")) {
          // Update existing
          const existingPath = await fetch(
            `/api/discipline-document-paths/discipline/${selectedDiscipline}/document-type/${selectedDocumentType}`
          ).then((r) => r.json());

          if (existingPath) {
            await fetch(`/api/discipline-document-paths/${existingPath.id}`, {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                path_configuration: components,
                path_template: generatedPath,
                is_active: true,
              }),
            });
            alert("Path updated successfully!");
          }
        } else {
          throw new Error(errorData.error);
        }
      } else {
        alert("Path saved successfully!");
      }
    } catch (error) {
      console.error("Error saving to discipline-document:", error);
      alert("Error saving path: " + error.message);
    }
  };

  const getDocumentTypesForDiscipline = (disciplineId) => {
    return documentTypes.filter((dt) => dt.discipline_id === disciplineId);
  };

  const getComponentLabel = (type) => {
    switch (type) {
      case "custom-folder":
        return "Custom Folder";
      case "bucket-name":
        return "Bucket Name";
      case "storage-path":
        return "Storage Path";
      case "year":
        return "Year";
      case "month":
        return "Month";
      case "day":
        return "Day";
      case "separator":
        return "Separator";
      case "document-type":
        return "Document Type";
      case "document-type-code":
        return "Document Type Code";
      case "discipline-code":
        return "Discipline Code";
      case "discipline-name":
        return "Discipline Name";
      case "organization-id":
        return "Organization ID";
      case "organization-name":
        return "Organization Name";
      case "organization-code":
        return "Organization Code";
      case "company-id":
        return "Company ID";
      case "company-name":
        return "Company Name";
      case "project-number":
        return "Project Number";
      case "project-name":
        return "Project Name";
      case "project-stage":
        return "Project Stage";
      case "package-number":
        return "Package Number";
      case "contract-number":
        return "Contract Number";
      case "unique-document-id":
        return "Unique Document ID";
      case "revision-number":
        return "Revision Number";
      case "auto-increment":
        return "Auto Increment";
      default:
        return type.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
    }
  };

  const getDefaultConfig = (type) => {
    switch (type) {
      case "custom-folder":
        return { name: "" };
      case "bucket-name":
        return { name: "" };
      case "storage-path":
        return { path: "" };
      case "year":
        return { format: "YYYY" };
      case "month":
        return { format: "MM" };
      case "day":
        return { format: "DD" };
      case "separator":
        return { type: "slash" };
      case "auto-increment":
        return { padding: 4, startFrom: 1, prefix: "", suffix: "" };
      case "revision-number":
        return { format: "numeric", startFrom: 1 };
      case "unique-document-id":
        return { format: "uuid" };
      default:
        return {};
    }
  };

  if (loading) {
    return (
      <div className="path-generation-page">
        <h2>Document Storage Path Generator</h2>
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading path configurations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="path-generation-page">
      <h2>Document Storage Path Generator</h2>
      <p className="page-description">
        Build and configure paths for storing documents in Supabase storage by discipline and document type
      </p>

      {/* View Mode Toggle */}
      <div className="view-mode-toggle">
        <button 
          className={viewMode === "builder" ? "active" : ""}
          onClick={() => setViewMode("builder")}
        >
          Path Builder
        </button>
        <button 
          className={viewMode === "manager" ? "active" : ""}
          onClick={() => setViewMode("manager")}
        >
          Discipline-Document Manager
        </button>
      </div>

      {viewMode === "builder" ? (
        <>
          {/* Discipline and Document Type Selection */}
          <div className="discipline-doc-selector">
            <div className="form-group">
              <label>Select Discipline:</label>
              <select 
                value={selectedDiscipline} 
                onChange={(e) => setSelectedDiscipline(e.target.value)}
                className="form-control"
              >
                <option value="">-- Select Discipline --</option>
                {disciplines.map(discipline => (
                  <option key={discipline.id} value={discipline.id}>
                    {discipline.name} ({discipline.code})
                  </option>
                ))}
              </select>
            </div>

            {selectedDiscipline && (
              <div className="form-group">
                <label>Select Document Type:</label>
                <select 
                  value={selectedDocumentType} 
                  onChange={(e) => setSelectedDocumentType(e.target.value)}
                  className="form-control"
                >
                  <option value="">-- Select Document Type --</option>
                  {getDocumentTypesForDiscipline(selectedDiscipline).map(docType => (
                    <option key={docType.id} value={docType.id}>
                      {docType.name} ({docType.code})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {(selectedDiscipline && selectedDocumentType) && (
              <button 
                onClick={handleSaveToDisciplineDoc}
                className="save-discipline-doc-btn"
              >
                Save to {disciplines.find(d => d.id === selectedDiscipline)?.name} - {getDocumentTypesForDiscipline(selectedDiscipline).find(dt => dt.id === selectedDocumentType)?.name}
              </button>
            )}
          </div>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            modifiers={[restrictToVerticalAxis]}
          >
            <div className="path-generation-container">
              <PathComponentPalette onAddComponent={handleAddComponent} />

              <SortableContext
                items={components.map((comp) => comp.id)}
                strategy={verticalListSortingStrategy}
              >
                <PathBuilder
                  components={components}
                  onUpdateComponent={handleUpdateComponent}
                  onRemoveComponent={handleRemoveComponent}
                  onClearPath={handleClearPath}
                />
              </SortableContext>

              <EnhancedPathPreview
                path={generatedPath}
                components={components}
                onLoadConfiguration={(loadedComponents) => {
                  setComponents(loadedComponents);
                  generatePath(loadedComponents).then((path) => setGeneratedPath(path));
                }}
              />
            </div>
          </DndContext>
        </>
      ) : (
        <DisciplineDocumentPathManager onPathSelect={handleDisciplineDocPathSelect} />
      )}

      {/* Accordion Component */}
      {isSettingsInitialized ? (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      ) : (
        <p>Loading Accordion...</p>
      )}
    </div>
  );
};

export default EnhancedPathGenerationPage;
