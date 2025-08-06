import React, { useState, useEffect } from "react";

const DisciplineDocumentPathManager = ({ onPathSelect }) => {
  const [paths, setPaths] = useState([]);
  const [groupedPaths, setGroupedPaths] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPath, setSelectedPath] = useState(null);
  const [viewMode, setViewMode] = useState("grouped"); // 'grouped' or 'list'

  useEffect(() => {
    loadPaths();
  }, []);

  const loadPaths = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load both regular paths and grouped paths
      const [pathsResponse, groupedResponse] = await Promise.all([
        fetch("/api/discipline-document-paths"),
        fetch("/api/discipline-document-paths/grouped")
      ]);

      if (!pathsResponse.ok || !groupedResponse.ok) {
        throw new Error("Failed to load paths");
      }

      const pathsData = await pathsResponse.json();
      const groupedData = await groupedResponse.json();

      setPaths(pathsData);
      setGroupedPaths(groupedData);
    } catch (err) {
      console.error("Error loading paths:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePathSelect = (path) => {
    setSelectedPath(path);
    if (onPathSelect) {
      onPathSelect(path);
    }
  };

  const handleDeletePath = async (pathId) => {
    if (!confirm("Are you sure you want to delete this path configuration?")) {
      return;
    }

    try {
      const response = await fetch(`/api/discipline-document-paths/${pathId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete path");
      }

      // Reload paths after deletion
      await loadPaths();
      
      // Clear selection if deleted path was selected
      if (selectedPath && selectedPath.id === pathId) {
        setSelectedPath(null);
        if (onPathSelect) {
          onPathSelect(null);
        }
      }
    } catch (err) {
      console.error("Error deleting path:", err);
      alert("Error deleting path: " + err.message);
    }
  };

  const togglePathActive = async (path) => {
    try {
      const response = await fetch(`/api/discipline-document-paths/${path.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          path_configuration: path.path_configuration,
          path_template: path.path_template,
          is_active: !path.is_active,
          is_default: path.is_default,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update path");
      }

      // Reload paths after update
      await loadPaths();
    } catch (err) {
      console.error("Error updating path:", err);
      alert("Error updating path: " + err.message);
    }
  };

  const renderPathCard = (path) => (
    <div
      key={path.id}
      className={`path-card ${selectedPath?.id === path.id ? "selected" : ""} ${
        !path.is_active ? "inactive" : ""
      }`}
      onClick={() => handlePathSelect(path)}
    >
      <div className="path-header">
        <div className="path-info">
          <h4>
            {path.disciplines?.name || "Unknown Discipline"} ({path.disciplines?.code || "N/A"})
          </h4>
          <p>
            {path.document_types_by_discipline?.name || "Unknown Document Type"} (
            {path.document_types_by_discipline?.code || "N/A"})
          </p>
        </div>
        <div className="path-actions">
          <button
            className={`toggle-active-btn ${path.is_active ? "active" : "inactive"}`}
            onClick={(e) => {
              e.stopPropagation();
              togglePathActive(path);
            }}
            title={path.is_active ? "Deactivate" : "Activate"}
          >
            {path.is_active ? "Active" : "Inactive"}
          </button>
          <button
            className="delete-btn"
            onClick={(e) => {
              e.stopPropagation();
              handleDeletePath(path.id);
            }}
            title="Delete Path"
          >
            ×
          </button>
        </div>
      </div>
      
      <div className="path-template">
        <strong>Path Template:</strong>
        <code>{path.path_template}</code>
      </div>
      
      <div className="path-components">
        <strong>Components:</strong> {path.path_configuration?.length || 0} components
      </div>
      
      <div className="path-meta">
        <small>
          Created: {new Date(path.created_at).toLocaleDateString()} | 
          Updated: {new Date(path.updated_at).toLocaleDateString()}
        </small>
      </div>
    </div>
  );

  const renderGroupedView = () => (
    <div className="grouped-paths">
      {Object.entries(groupedPaths).map(([disciplineName, disciplineData]) => (
        <div key={disciplineName} className="discipline-group">
          <h3 className="discipline-header">
            {disciplineData.discipline.name} ({disciplineData.discipline.code})
          </h3>
          <div className="document-types">
            {disciplineData.documentTypes.map(({ documentType, path }) => (
              <div key={`${path.discipline_id}-${path.document_type_id}`} className="document-type-item">
                {renderPathCard(path)}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  const renderListView = () => (
    <div className="paths-list">
      {paths.map(renderPathCard)}
    </div>
  );

  if (loading) {
    return (
      <div className="discipline-path-manager">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading discipline-document paths...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="discipline-path-manager">
        <div className="error-state">
          <p>Error loading paths: {error}</p>
          <button onClick={loadPaths} className="retry-btn">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="discipline-path-manager">
      <div className="manager-header">
        <h3>Discipline-Document Path Manager</h3>
        <p>Manage existing path configurations for different discipline and document type combinations.</p>
        
        <div className="manager-controls">
          <div className="view-toggle">
            <button
              className={viewMode === "grouped" ? "active" : ""}
              onClick={() => setViewMode("grouped")}
            >
              Grouped View
            </button>
            <button
              className={viewMode === "list" ? "active" : ""}
              onClick={() => setViewMode("list")}
            >
              List View
            </button>
          </div>
          
          <button onClick={loadPaths} className="refresh-btn">
            Refresh
          </button>
        </div>
      </div>

      {paths.length === 0 ? (
        <div className="empty-state">
          <p>No discipline-document paths configured yet.</p>
          <p>Use the Path Builder to create your first path configuration.</p>
        </div>
      ) : (
        <>
          <div className="paths-summary">
            <p>
              {paths.length} path configuration{paths.length !== 1 ? "s" : ""} found
              {selectedPath && (
                <span className="selected-info">
                  {" "}| Selected: {selectedPath.disciplines?.name} - {selectedPath.document_types_by_discipline?.name}
                </span>
              )}
            </p>
          </div>

          {viewMode === "grouped" ? renderGroupedView() : renderListView()}
        </>
      )}

      <style jsx>{`
        .discipline-path-manager {
          padding: 20px;
          background: #f8f9fa;
          border-radius: 8px;
          margin: 20px 0;
        }

        .manager-header {
          margin-bottom: 20px;
        }

        .manager-header h3 {
          margin: 0 0 8px 0;
          color: #333;
        }

        .manager-header p {
          margin: 0 0 15px 0;
          color: #666;
          font-size: 14px;
        }

        .manager-controls {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .view-toggle {
          display: flex;
          gap: 5px;
        }

        .view-toggle button {
          padding: 8px 16px;
          border: 1px solid #ddd;
          background: white;
          cursor: pointer;
          border-radius: 4px;
          font-size: 14px;
        }

        .view-toggle button.active {
          background: #007bff;
          color: white;
          border-color: #007bff;
        }

        .refresh-btn {
          padding: 8px 16px;
          background: #28a745;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 14px;
        }

        .refresh-btn:hover {
          background: #218838;
        }

        .paths-summary {
          margin-bottom: 20px;
          padding: 10px;
          background: white;
          border-radius: 4px;
          border-left: 4px solid #007bff;
        }

        .paths-summary p {
          margin: 0;
          font-size: 14px;
          color: #333;
        }

        .selected-info {
          color: #007bff;
          font-weight: 500;
        }

        .discipline-group {
          margin-bottom: 30px;
        }

        .discipline-header {
          margin: 0 0 15px 0;
          padding: 10px 15px;
          background: #e9ecef;
          border-radius: 4px;
          color: #495057;
          font-size: 16px;
        }

        .document-types {
          display: grid;
          gap: 15px;
        }

        .path-card {
          background: white;
          border: 2px solid #e9ecef;
          border-radius: 8px;
          padding: 15px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .path-card:hover {
          border-color: #007bff;
          box-shadow: 0 2px 8px rgba(0, 123, 255, 0.1);
        }

        .path-card.selected {
          border-color: #007bff;
          background: #f8f9ff;
          box-shadow: 0 2px 8px rgba(0, 123, 255, 0.15);
        }

        .path-card.inactive {
          opacity: 0.6;
          background: #f8f9fa;
        }

        .path-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 10px;
        }

        .path-info h4 {
          margin: 0 0 5px 0;
          color: #333;
          font-size: 16px;
        }

        .path-info p {
          margin: 0;
          color: #666;
          font-size: 14px;
        }

        .path-actions {
          display: flex;
          gap: 8px;
        }

        .toggle-active-btn {
          padding: 4px 8px;
          border: 1px solid #ddd;
          border-radius: 4px;
          cursor: pointer;
          font-size: 12px;
          min-width: 60px;
        }

        .toggle-active-btn.active {
          background: #28a745;
          color: white;
          border-color: #28a745;
        }

        .toggle-active-btn.inactive {
          background: #6c757d;
          color: white;
          border-color: #6c757d;
        }

        .delete-btn {
          padding: 4px 8px;
          background: #dc3545;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 14px;
          font-weight: bold;
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .delete-btn:hover {
          background: #c82333;
        }

        .path-template {
          margin-bottom: 10px;
        }

        .path-template strong {
          display: block;
          margin-bottom: 5px;
          color: #333;
          font-size: 14px;
        }

        .path-template code {
          display: block;
          background: #f8f9fa;
          padding: 8px;
          border-radius: 4px;
          font-family: 'Courier New', monospace;
          font-size: 13px;
          color: #495057;
          word-break: break-all;
        }

        .path-components {
          margin-bottom: 10px;
          font-size: 14px;
          color: #666;
        }

        .path-components strong {
          color: #333;
        }

        .path-meta {
          font-size: 12px;
          color: #999;
          border-top: 1px solid #eee;
          padding-top: 8px;
        }

        .loading-state,
        .error-state,
        .empty-state {
          text-align: center;
          padding: 40px 20px;
        }

        .loading-spinner {
          width: 40px;
          height: 40px;
          border: 4px solid #f3f3f3;
          border-top: 4px solid #007bff;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 20px;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .retry-btn {
          padding: 10px 20px;
          background: #007bff;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          margin-top: 10px;
        }

        .retry-btn:hover {
          background: #0056b3;
        }

        .empty-state p {
          margin: 10px 0;
          color: #666;
        }

        .paths-list {
          display: grid;
          gap: 15px;
        }
      `}</style>
    </div>
  );
};

export default DisciplineDocumentPathManager;
