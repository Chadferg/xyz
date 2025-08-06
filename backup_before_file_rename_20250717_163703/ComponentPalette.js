import React from "react";
import { useDraggable } from "@dnd-kit/core";

const DraggableComponent = ({
  id,
  label,
  description,
  icon,
  defaultConfig,
}) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: `palette-${id}`,
      data: {
        type: "palette-item",
        componentType: id,
        label,
        defaultConfig,
      },
    });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        opacity: isDragging ? 0.5 : 1,
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`palette-component ${isDragging ? "dragging" : ""}`}
      title={description}
    >
      <div className="component-icon">{icon}</div>
      <div className="component-label">{label}</div>
      <div className="component-description">{description}</div>
    </div>
  );
};

const ComponentPalette = () => {
  const [renderKey, setRenderKey] = React.useState(0);
  
  // Force re-render after each drag to create new draggable instances
  React.useEffect(() => {
    const handleDragEnd = () => {
      setRenderKey(prev => prev + 1);
    };
    
    document.addEventListener('dragend', handleDragEnd);
    return () => document.removeEventListener('dragend', handleDragEnd);
  }, []);

  const componentCategories = [
    {
      title: "Core Document Components",
      components: [
        {
          id: "document-type",
          label: "Document Type",
          description: 'Full document type name (e.g., "Contract")',
          icon: "📄",
          defaultConfig: {},
        },
        {
          id: "document-type-code",
          label: "Document Type Code",
          description: 'Abbreviated document type (e.g., "CON")',
          icon: "🏷️",
          defaultConfig: {},
        },
        {
          id: "discipline-code",
          label: "Discipline Code",
          description: 'Numerical discipline code (e.g., "00435")',
          icon: "🔢",
          defaultConfig: {},
        },
        {
          id: "discipline-name",
          label: "Discipline Name",
          description: 'Full discipline name (e.g., "Contracts")',
          icon: "📋",
          defaultConfig: {},
        },
      ],
    },
    {
      title: "Organizational Components",
      components: [
        {
          id: "organization-id",
          label: "Organization ID",
          description: "UUID format organization identifier",
          icon: "🏢",
          defaultConfig: { format: "uuid" },
        },
        {
          id: "organization-name",
          label: "Organization Name",
          description: "Full organization name",
          icon: "🏛️",
          defaultConfig: {},
        },
        {
          id: "organization-code",
          label: "Organization Code",
          description: "Short organization code",
          icon: "🏪",
          defaultConfig: {},
        },
      ],
    },
    {
      title: "Project Components",
      components: [
        {
          id: "project-number",
          label: "Project Number",
          description: "Unique project identifier",
          icon: "🚧",
          defaultConfig: {},
        },
        {
          id: "project-name",
          label: "Project Name",
          description: "Full project name",
          icon: "📊",
          defaultConfig: {},
        },
        {
          id: "project-stage",
          label: "Project Stage",
          description: "Current project phase",
          icon: "🎯",
          defaultConfig: {},
        },
      ],
    },
    {
      title: "Numbering Components",
      components: [
        {
          id: "auto-increment",
          label: "Auto-increment Number",
          description: "Sequential number with configurable padding",
          icon: "🔢",
          defaultConfig: {
            padding: 4,
            startFrom: 1,
            prefix: "",
            suffix: "",
          },
        },
        {
          id: "year",
          label: "Year",
          description: "Current year in various formats",
          icon: "📅",
          defaultConfig: {
            format: "YYYY", // Options: YY, YYYY
          },
        },
        {
          id: "month",
          label: "Month",
          description: "Current month in various formats",
          icon: "📆",
          defaultConfig: {
            format: "MM", // Options: MM, MMM, full
          },
        },
      ],
    },
    {
      title: "Contextual Components",
      components: [
        {
          id: "package-number",
          label: "Package Number",
          description: "Work package identifier",
          icon: "📦",
          defaultConfig: {},
        },
        {
          id: "contract-number",
          label: "Contract Number",
          description: "Contract reference number",
          icon: "📜",
          defaultConfig: {},
        },
        {
          id: "unique-document-id",
          label: "Unique Document ID",
          description: "Globally unique document identifier",
          icon: "🆔",
          defaultConfig: {
            format: "uuid", // Options: uuid, timestamp, custom
          },
        },
        {
          id: "revision-number",
          label: "Revision Number",
          description: "Document revision counter",
          icon: "🔄",
          defaultConfig: {
            format: "numeric", // Options: numeric, alphabetic, roman
            startFrom: 1,
          },
        },
      ],
    },
    {
      title: "Separator Options",
      components: [
        {
          id: "separator",
          label: "Separator",
          description: "Character to separate components",
          icon: "➖",
          defaultConfig: {
            type: "hyphen", // Options: hyphen, underscore, slash, dot, space, custom
            customChar: "",
          },
        },
      ],
    },
  ];

  return (
    <div className="component-palette" key={renderKey}>
      <div className="palette-header">
        <h3>Component Palette</h3>
        <p>Drag components to build your numbering pattern</p>
      </div>

      <div className="palette-content">
        {componentCategories.map((category, categoryIndex) => (
          <div key={categoryIndex} className="component-category">
            <h4 className="category-title">{category.title}</h4>
            <div className="category-components">
              {category.components.map((component) => (
                <DraggableComponent
                  key={`${component.id}-${renderKey}`}
                  id={component.id}
                  label={component.label}
                  description={component.description}
                  icon={component.icon}
                  defaultConfig={component.defaultConfig}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="palette-footer">
        <div className="usage-hint">
          <strong>💡 Tip:</strong> Drag components to the pattern builder in the
          order you want them to appear in your document numbers.
        </div>
      </div>
    </div>
  );
};

export default ComponentPalette;
