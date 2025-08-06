import React from 'react';
import { useDraggable } from '@dnd-kit/core';

const DraggableComponent = ({ id, label, description, icon, defaultConfig }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id,
    data: {
      type: 'palette-item',
      label,
      defaultConfig
    }
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    opacity: isDragging ? 0.5 : 1,
  } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`palette-component ${isDragging ? 'dragging' : ''}`}
      title={description}
    >
      <div className="component-icon">{icon}</div>
      <div className="component-label">{label}</div>
      <div className="component-description">{description}</div>
    </div>
  );
};

const PathComponentPalette = ({ onAddComponent }) => {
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
      title: 'Core Document Components',
      components: [
        {
          id: 'document-type',
          label: 'Document Type',
          description: 'Full document type name folder (e.g., "Contracts")',
          icon: '📄',
          defaultConfig: {}
        },
        {
          id: 'document-type-code',
          label: 'Document Type Code',
          description: 'Abbreviated document type folder (e.g., "CON")',
          icon: '🏷️',
          defaultConfig: {}
        },
        {
          id: 'discipline-code',
          label: 'Discipline Code',
          description: 'Numerical discipline code folder (e.g., "00435")',
          icon: '🔢',
          defaultConfig: {}
        },
        {
          id: 'discipline-name',
          label: 'Discipline Name',
          description: 'Full discipline name folder (e.g., "Contracts")',
          icon: '📋',
          defaultConfig: {}
        }
      ]
    },
    {
      title: 'Organizational Components',
      components: [
        {
          id: 'organization-id',
          label: 'Organization ID',
          description: 'UUID format organization identifier folder',
          icon: '🏢',
          defaultConfig: { format: 'uuid' }
        },
        {
          id: 'organization-name',
          label: 'Organization Name',
          description: 'Full organization name folder',
          icon: '🏛️',
          defaultConfig: {}
        },
        {
          id: 'organization-code',
          label: 'Organization Code',
          description: 'Short organization code folder',
          icon: '🏪',
          defaultConfig: {}
        }
      ]
    },
    {
      title: 'Company Components',
      components: [
        {
          id: 'company-id',
          label: 'Company ID',
          description: 'UUID format company identifier folder',
          icon: '🏭',
          defaultConfig: { format: 'uuid' }
        },
        {
          id: 'company-name',
          label: 'Company Name',
          description: 'Full company name folder',
          icon: '🏢',
          defaultConfig: {}
        }
      ]
    },
    {
      title: 'Project Components',
      components: [
        {
          id: 'project-number',
          label: 'Project Number',
          description: 'Unique project identifier folder',
          icon: '🚧',
          defaultConfig: {}
        },
        {
          id: 'project-name',
          label: 'Project Name',
          description: 'Full project name folder',
          icon: '📊',
          defaultConfig: {}
        },
        {
          id: 'project-stage',
          label: 'Project Stage',
          description: 'Current project phase folder',
          icon: '🎯',
          defaultConfig: {}
        }
      ]
    },
    {
      title: 'Date & Time Components',
      components: [
        {
          id: 'year',
          label: 'Year',
          description: 'Current year folder in various formats',
          icon: '📅',
          defaultConfig: { 
            format: 'YYYY' // Options: YY, YYYY
          }
        },
        {
          id: 'month',
          label: 'Month',
          description: 'Current month folder in various formats',
          icon: '📆',
          defaultConfig: { 
            format: 'MM' // Options: MM, MMM, full
          }
        },
        {
          id: 'day',
          label: 'Day',
          description: 'Current day folder',
          icon: '📋',
          defaultConfig: { 
            format: 'DD'
          }
        }
      ]
    },
    {
      title: 'Contextual Components',
      components: [
        {
          id: 'package-number',
          label: 'Package Number',
          description: 'Work package identifier folder',
          icon: '📦',
          defaultConfig: {}
        },
        {
          id: 'contract-number',
          label: 'Contract Number',
          description: 'Contract reference number folder',
          icon: '📜',
          defaultConfig: {}
        },
        {
          id: 'unique-document-id',
          label: 'Unique Document ID',
          description: 'Globally unique document identifier folder',
          icon: '🆔',
          defaultConfig: { 
            format: 'uuid' // Options: uuid, timestamp, custom
          }
        },
        {
          id: 'revision-number',
          label: 'Revision Number',
          description: 'Document revision counter folder',
          icon: '🔄',
          defaultConfig: { 
            format: 'numeric', // Options: numeric, alphabetic, roman
            startFrom: 1
          }
        }
      ]
    },
    {
      title: 'Storage Components',
      components: [
        {
          id: 'bucket-name',
          label: 'Bucket Name',
          description: 'Supabase storage bucket identifier',
          icon: '🗄️',
          defaultConfig: {}
        },
        {
          id: 'storage-path',
          label: 'Storage Path',
          description: 'Custom storage path segment',
          icon: '📂',
          defaultConfig: {}
        },
        {
          id: 'custom-folder',
          label: 'Custom Folder',
          description: 'Custom folder name',
          icon: '📁',
          defaultConfig: { name: 'folder' }
        }
      ]
    },
    {
      title: 'Numbering Components',
      components: [
        {
          id: 'auto-increment',
          label: 'Auto-increment Number',
          description: 'Sequential number folder with configurable padding',
          icon: '🔢',
          defaultConfig: { 
            padding: 4,
            startFrom: 1,
            prefix: '',
            suffix: ''
          }
        }
      ]
    },
    {
      title: 'Separator Options',
      components: [
        {
          id: 'separator',
          label: 'Separator',
          description: 'Path separator (always "/" for Supabase)',
          icon: '/',
          defaultConfig: { 
            type: 'slash', // Fixed to slash for Supabase paths
            customChar: '/'
          }
        }
      ]
    }
  ];

  return (
    <div className="component-palette" key={renderKey}>
      <div className="palette-header">
        <h3>Path Component Palette</h3>
        <p>Drag components to build your storage path pattern</p>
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
          <strong>💡 Tip:</strong> Drag components to the path builder in the order you want them to appear in your Supabase storage paths. Use "/" separators to create folder hierarchies.
        </div>
      </div>
    </div>
  );
};

export default PathComponentPalette;
