/**
 * Accordion Settings Component
 * Displays and manages accordion section visibility settings
 *
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 */

import React from "react";
import logger from "@common/js/utils/00200-logger.js";
// Import Button component
import { Button } from "react-bootstrap";

// Added onActivateNewLinkClick, onDeleteClick, and onRemoveLink props
export const AccordionSettings = ({
  sections,
  onVisibilityChange,
  onActivateNewPageClick,
  onActivateNewLinkClick,
  onDeleteClick,
  onRemoveLink,
  onRestoreLink,
}) => {
  const handleVisibilityChange = async (sectionId, isVisible) => {
    try {
      logger.info(
        `🔄 Updating visibility for section ${sectionId} to ${isVisible}`
      );
      await onVisibilityChange(sectionId, isVisible);
      logger.info("✅ Visibility updated successfully"); // Use logger.info
    } catch (error) {
      logger.error("❌ Error updating visibility:", error); // Use logger.error
      throw error; // Let parent component handle the error
    }
  };

  return (
    <div className="settings-section">
      {/* Header for the settings section with title and button */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3>Navigation Settings</h3>
        {/* Button Group */}
        <div>
          <Button
            className="btn-custom btn-custom-secondary me-2"
            onClick={onActivateNewLinkClick}
          >
            Activate New Link
          </Button>
          <Button
            className="btn-custom btn-custom-primary"
            onClick={onActivateNewPageClick}
          >
            Activate New Page
          </Button>
        </div>
      </div>

      {/* 4-COLUMN TABLE LAYOUT */}
      <div
        style={{
          width: "100%",
          padding: "0 2rem",
          boxSizing: "border-box",
        }}
      >
        {/* Table Header */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "2fr 2fr 3fr 1fr",
            gap: "1rem",
            padding: "1rem",
            backgroundColor: "#f8f9fa",
            border: "1px solid #dee2e6",
            borderRadius: "8px 8px 0 0",
            fontWeight: "bold",
            fontSize: "14px",
            color: "#495057",
          }}
        >
          <div>Main Accordion Buttons</div>
          <div>Sub-buttons</div>
          <div>Pages/Links</div>
          <div>Actions</div>
        </div>

        {/* Table Body */}
        <div
          style={{
            border: "1px solid #dee2e6",
            borderTop: "none",
            borderRadius: "0 0 8px 8px",
            backgroundColor: "#ffffff",
          }}
        >
          {sections.map((section, sectionIndex) => {
            // Collect all subsections and their links
            const subsections = section.subsections
              ? Object.entries(section.subsections)
              : [];
            const sectionLinks = section.links || [];

            // Create rows for main section + subsections
            const allRows = [];

            // Main section row
            allRows.push({
              type: "main",
              section: section,
              links: sectionLinks.filter((link) => !link.isSubsectionLink), // Main section links only
            });

            // Subsection rows
            subsections.forEach(([subsectionKey, subsection]) => {
              // Find links that belong to this subsection
              const subsectionLinks = sectionLinks.filter(
                (link) =>
                  link.isSubsectionLink && link.subsectionKey === subsectionKey
              );

              allRows.push({
                type: "subsection",
                section: section,
                subsection: subsection,
                links: subsectionLinks,
              });
            });

            return (
              <div key={section.id}>
                {allRows.map((row, rowIndex) => {
                  const isMainSection = row.type === "main";
                  const subsection = row.subsection;
                  const rowLinks = row.links || [];

                  // For each row, we might need multiple sub-rows if there are multiple links
                  const maxSubRows = Math.max(1, rowLinks.length);

                  return Array.from({ length: maxSubRows }).map(
                    (_, subRowIndex) => {
                      const link = rowLinks[subRowIndex] || null;
                      const isFirstSubRow = subRowIndex === 0;
                      
                      // Determine if this is the last row of the entire section (main + all subsections)
                      const isLastRowOfSection = rowIndex === allRows.length - 1 && subRowIndex === maxSubRows - 1;
                      
                      // Alternate background colors for entire sections (main + all subsections)
                      const sectionBgColor = sectionIndex % 2 === 0 ? "#f8f9fa" : "#e9ecef";

                      return (
                        <div
                          key={`${section.id}-${rowIndex}-${subRowIndex}`}
                          style={{
                            display: "grid",
                            gridTemplateColumns: "2fr 2fr 3fr 1fr",
                            gap: "1rem",
                            padding: "1rem",
                            backgroundColor: sectionBgColor,
                            borderBottom:
                              // Add darker border between complete sections (main + all subsections)
                              isLastRowOfSection && sectionIndex < sections.length - 1
                                ? "2px solid #6c757d"
                                : // Light border for rows within the same section
                                  rowIndex < allRows.length - 1 ||
                                  subRowIndex < maxSubRows - 1
                                ? "1px solid #dee2e6"
                                : "none",
                            alignItems: "center",
                            minHeight: "60px",
                          }}
                        >
                          {/* Column 1: Main Accordion Button */}
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.5rem",
                            }}
                          >
                            {isMainSection && isFirstSubRow && (
                              <>
                                <div className="form-check form-switch">
                                  <input
                                    className="form-check-input"
                                    type="checkbox"
                                    id={`visibility-${section.optionId}`}
                                    checked={section.visible}
                                    onChange={(e) =>
                                      handleVisibilityChange(
                                        section.optionId,
                                        e.target.checked
                                      )
                                    }
                                  />
                                </div>
                                <div>
                                  <div
                                    style={{
                                      fontWeight: "600",
                                      fontSize: "14px",
                                    }}
                                  >
                                    {section.title}
                                  </div>
                                  {!section.visible && (
                                    <div
                                      style={{
                                        fontSize: "12px",
                                        color: "#6c757d",
                                      }}
                                    >
                                      (Hidden)
                                    </div>
                                  )}
                                </div>
                              </>
                            )}
                          </div>

                          {/* Column 2: Sub-buttons */}
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.5rem",
                            }}
                          >
                            {subsection && isFirstSubRow && (
                              <>
                                <div className="form-check form-switch">
                                  <input
                                    className="form-check-input"
                                    type="checkbox"
                                    id={`visibility-${subsection.optionId}`}
                                    checked={subsection.visible}
                                    onChange={(e) =>
                                      handleVisibilityChange(
                                        subsection.optionId,
                                        e.target.checked
                                      )
                                    }
                                  />
                                </div>
                                <div>
                                  <div
                                    style={{
                                      fontWeight: "500",
                                      fontSize: "13px",
                                    }}
                                  >
                                    {subsection.title}
                                  </div>
                                  {!subsection.visible && (
                                    <div
                                      style={{
                                        fontSize: "11px",
                                        color: "#6c757d",
                                      }}
                                    >
                                      (Hidden)
                                    </div>
                                  )}
                                </div>
                              </>
                            )}
                          </div>

                          {/* Column 3: Pages/Links */}
                          <div style={{ fontSize: "13px", color: "#495057" }}>
                            {link && (
                              <div
                                style={{
                                  padding: "0.25rem 0.5rem",
                                  backgroundColor: "#f8f9fa",
                                  borderRadius: "4px",
                                  border: "1px solid #e9ecef",
                                  marginBottom: "0.25rem",
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                }}
                              >
                                <div>
                                  <div style={{ fontWeight: "500" }}>
                                    {link.title}
                                  </div>
                                  <div
                                    style={{
                                      fontSize: "11px",
                                      color: "#6c757d",
                                    }}
                                  >
                                    {link.url}
                                  </div>
                                </div>
                                {/* Add remove/restore buttons for Document Control and Email Management links */}
                                {(link.linkType === "document-control" ||
                                  link.linkType === "email-management") && (
                                  <div
                                    style={{ display: "flex", gap: "0.25rem" }}
                                  >
                                    <Button
                                      variant="outline-warning"
                                      size="sm"
                                      onClick={() => {
                                        const targetSection =
                                          subsection || section;
                                        onRemoveLink(
                                          targetSection.id,
                                          link.linkType
                                        );
                                      }}
                                      aria-label={`Remove ${link.title} link`}
                                      style={{
                                        fontSize: "10px",
                                        padding: "0.125rem 0.25rem",
                                      }}
                                    >
                                      Remove
                                    </Button>
                                  </div>
                                )}
                              </div>
                            )}
                            {/* Show restore buttons for removed links */}
                            {isFirstSubRow && (
                              <div style={{ marginTop: "0.5rem" }}>
                                {/* Check for removed Document Control link */}
                                {onRestoreLink && (
                                  <>
                                    {/* Document Control restore button */}
                                    <div style={{ marginBottom: "0.25rem" }}>
                                      <Button
                                        variant="outline-success"
                                        size="sm"
                                        onClick={() => {
                                          const targetSection =
                                            subsection || section;
                                          onRestoreLink(
                                            targetSection.id,
                                            "document-control"
                                          );
                                        }}
                                        style={{
                                          fontSize: "10px",
                                          padding: "0.125rem 0.25rem",
                                          marginRight: "0.25rem",
                                        }}
                                      >
                                        + Restore Doc Control
                                      </Button>
                                      {/* Email Management restore button */}
                                      <Button
                                        variant="outline-success"
                                        size="sm"
                                        onClick={() => {
                                          const targetSection =
                                            subsection || section;
                                          onRestoreLink(
                                            targetSection.id,
                                            "email-management"
                                          );
                                        }}
                                        style={{
                                          fontSize: "10px",
                                          padding: "0.125rem 0.25rem",
                                        }}
                                      >
                                        + Restore Email Mgmt
                                      </Button>
                                    </div>
                                  </>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Column 4: Delete Actions */}
                          <div style={{ display: "flex", gap: "0.5rem" }}>
                            {isMainSection && isFirstSubRow && (
                              <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() => onDeleteClick(section.optionId)}
                                aria-label={`Delete ${section.title}`}
                                style={{
                                  fontSize: "12px",
                                  padding: "0.25rem 0.5rem",
                                }}
                              >
                                Delete
                              </Button>
                            )}
                            {subsection && isFirstSubRow && (
                              <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() =>
                                  onDeleteClick(subsection.optionId)
                                }
                                aria-label={`Delete ${subsection.title}`}
                                style={{
                                  fontSize: "12px",
                                  padding: "0.25rem 0.5rem",
                                }}
                              >
                                Delete Sub
                              </Button>
                            )}
                          </div>
                        </div>
                      );
                    }
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
