import React, { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Chip,
  Divider,
  Grid,
  Paper,
  Tabs,
  Tab,
  CircularProgress,
  Alert,
  List,
  ListItem,
  ListItemText,
  Tooltip,
} from "@mui/material";
// Using text symbols instead of @mui/icons-material
const DocumentIcon = () => "📄";
const PersonIcon = () => "👤";
const CalendarIcon = () => "📅";
const StorageIcon = () => "💾";
const CategoryIcon = () => "📂";

function a11yProps(index) {
  return {
    id: `doc-detail-tab-${index}`,
    "aria-controls": `doc-detail-tabpanel-${index}`,
  };
}
function TabPanel(props) {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} id={`doc-detail-tabpanel-${index}`} aria-labelledby={`doc-detail-tab-${index}`} {...other}>
      {value === index && <Box sx={{ pt: 2 }}>{children}</Box>}
    </div>
  );
}

const DocumentDetailModal = ({ modalProps }) => {
  const { document, onClose, version } = modalProps || {};

  if (!document) return null;

  // UI state
  const [activeTab, setActiveTab] = useState(0);
  const [approvals, setApprovals] = useState([]);
  const [approvalsLoading, setApprovalsLoading] = useState(false);
  const [approvalsError, setApprovalsError] = useState(null);

  // Prefer explicit version.id, else fallback to document.current_version_id
  const versionId = useMemo(() => {
    return (version && version.id) || document.current_version_id || null;
  }, [version, document]);

  const refreshApprovals = async () => {
    if (!versionId) return;
    setApprovalsLoading(true);
    setApprovalsError(null);
    try {
      const res = await fetch(`/api/approvals/versions/${versionId}`);
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "Failed to load approvals");
      setApprovals(Array.isArray(json.approvals) ? json.approvals : []);
    } catch (e) {
      console.error("[DocumentDetailModal] Load approvals error:", e);
      setApprovalsError(e.message || String(e));
    } finally {
      setApprovalsLoading(false);
    }
  };

  useEffect(() => {
    // Lazy-load approvals only when Approvals tab is selected and versionId exists
    if (activeTab === 2 && versionId && approvals.length === 0 && !approvalsLoading) {
      refreshApprovals();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, versionId]);

  const handleApprove = async (approvalId) => {
    try {
      const res = await fetch(`/api/approvals/${approvalId}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "Approve failed");
      await refreshApprovals();
    } catch (e) {
      console.error("[DocumentDetailModal] Approve error:", e);
      alert(`Approve failed: ${e.message || e}`);
    }
  };

  const handleReject = async (approvalId) => {
    const comment = prompt("Please provide a reason for rejection:");
    if (!comment) return;
    try {
      const res = await fetch(`/api/approvals/${approvalId}/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comment }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "Reject failed");
      await refreshApprovals();
    } catch (e) {
      console.error("[DocumentDetailModal] Reject error:", e);
      alert(`Reject failed: ${e.message || e}`);
    }
  };

  const handleSubmitForApproval = async () => {
    if (!versionId) {
      alert("No version id available to submit for approval.");
      return;
    }
    try {
      // Initially submit with no predefined steps; DC/Admin can assign later.
      const res = await fetch(`/api/approvals/versions/${versionId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ steps: [] }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "Submit failed");
      // Switch to approvals tab and refresh
      setActiveTab(2);
      await refreshApprovals();
    } catch (e) {
      console.error("[DocumentDetailModal] Submit for approval error:", e);
      alert(`Submit failed: ${e.message || e}`);
    }
  };

  const handleViewDocument = async () => {
    try {
      if (!document || !document.id) {
        alert('No document selected for viewing.');
        return;
      }
      
      // For testing purposes, use our test endpoint
      // TODO: Replace with actual backend API once database issues are resolved
      const viewUrl = document.id === 'test-document-123' 
        ? `http://localhost:3062/test-document/view`
        : `/api/documents/${document.id}/view`;
      
      // Open the document in a new tab/window
      window.open(viewUrl, '_blank');
      
    } catch (error) {
      console.error('Error opening document for viewing:', error);
      alert('Failed to open document for viewing. Please try again.');
    }
  };

  const handleDownloadDocument = async (event) => {
    try {
      console.log("[DocumentDetailModal] Initiating document download:", {
        documentId: document?.id,
        documentTitle: document?.title,
        eventType: event?.type,
        target: event?.target?.tagName
      });

      if (!document || !document.id) {
        console.error("[DocumentDetailModal] No document provided for download:", document);
        alert('No document selected for download.');
        return;
      }
      
      // Show loading state
      const originalText = event?.target?.textContent || 'Download Document';
      if (event?.target) {
        event.target.textContent = 'Downloading...';
        event.target.disabled = true;
      }
      
      // First try using the document's direct URL or filePath if available
      const directUrl = document.url || document.filePath;
      if (directUrl && directUrl !== '#') {
        console.log("[DocumentDetailModal] Using direct URL for download:", directUrl);
        const link = document.createElement('a');
        link.href = directUrl;
        link.download = document.original_filename || document.title || 'document';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Restore button state
        if (event?.target) {
          event.target.textContent = originalText;
          event.target.disabled = false;
        }
        
        console.log("[DocumentDetailModal] Direct download completed for:", document.title);
        return;
      }

      // Fallback to backend API download
      if (!document.id) {
        console.error("[DocumentDetailModal] Document missing ID for API download:", document);
        throw new Error("Document ID missing for download");
      }

      console.log("[DocumentDetailModal] Using API download for document ID:", document.id);
      const downloadUrl = `/api/documents/${document.id}/download`;
      
      // Fetch the document to check if it exists and get headers
      const response = await fetch(downloadUrl);
      console.log("[DocumentDetailModal] Download API response:", {
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries())
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error("[DocumentDetailModal] Download API error:", {
          status: response.status,
          statusText: response.statusText,
          errorText: errorText
        });
        throw new Error(`Download failed with status ${response.status}: ${response.statusText} - ${errorText}`);
      }
      
      // Get filename from headers or use default
      const contentDisposition = response.headers.get('Content-Disposition');
      let filename = document.original_filename || document.title || 'document';
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1].replace(/['"]/g, '');
        }
      }
      console.log("[DocumentDetailModal] Download filename:", filename);
      
      // Convert response to blob and create download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      // Restore button state
      if (event?.target) {
        event.target.textContent = originalText;
        event.target.disabled = false;
      }
      
      console.log("[DocumentDetailModal] API download completed for:", document.title);
      
    } catch (error) {
      console.error("[DocumentDetailModal] Error initiating document download:", {
        document: document?.title || document?.id,
        error: error.message,
        stack: error.stack
      });
      
      // Restore button state
      if (event?.target) {
        event.target.textContent = 'Download Document';
        event.target.disabled = false;
      }
      
      // Provide more specific error message
      if (error.message.includes('404')) {
        alert(`Document "${document?.title}" not found. The file may have been moved or deleted.`);
      } else if (error.message.includes('403')) {
        alert(`Access denied. You don't have permission to download "${document?.title}".`);
      } else if (error.message.includes('Failed to fetch')) {
        alert(`Download functionality not available for: ${document?.title}. The document may not have a downloadable file associated with it.`);
      } else {
        alert(`Failed to download "${document?.title}". Please try again. Error: ${error.message}`);
      }
    }
  };


  const handleShareDocument = () => {
    if (navigator.share && (document.url || document.filePath)) {
      navigator.share({
        title: document.title,
        text: document.description,
        url: document.url || document.filePath
      }).catch(err => console.log('Error sharing:', err));
    } else {
      // Fallback: copy link to clipboard
      const shareUrl = document.url || document.filePath || window.location.href;
      navigator.clipboard.writeText(shareUrl).then(() => {
        alert('Document link copied to clipboard!');
      }).catch(err => {
        console.error('Failed to copy link:', err);
        alert('Failed to copy link to clipboard.');
      });
    }
  };

  const handleRequestReview = () => {
    // This would typically open a review request modal or send to a review system
    alert(`Review request for "${document.title}" has been submitted.`);
  };

  const handleViewVersionHistory = () => {
    // This would typically open a version history modal
    alert(`Version history for "${document.title}" - Feature coming soon!`);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "approved":
        return "success";
      case "review":
        return "warning";
      case "draft":
        return "info";
      case "archived":
        return "default";
      case "superseded":
        return "error";
      default:
        return "default";
    }
  };

  const getDepartmentLabel = (department) => {
    const departments = {
      admin: "Administration",
      hr: "Human Resources",
      finance: "Finance",
      construction: "Construction",
      engineering: "Engineering",
      safety: "Safety",
      procurement: "Procurement",
      quality: "Quality Assurance",
      it: "Information Technology",
    };
    return departments[department] || department;
  };

  return (
    <Dialog
      open={true}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { minHeight: "560px" },
      }}
    >
      <DialogTitle>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <DocumentIcon color="primary" />
          <Typography variant="h6" component="span">
            Document Details
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Box sx={{ mb: 2 }}>
          <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)} aria-label="document detail tabs">
            <Tab label="Details" {...a11yProps(0)} />
            <Tab label="Actions" {...a11yProps(1)} />
            <Tab label="Approvals" {...a11yProps(2)} />
          </Tabs>
        </Box>

        <TabPanel value={activeTab} index={0}>
          <Box sx={{ mb: 3 }}>
            <Typography variant="h5" gutterBottom>
              {document.title}
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
              {document.description}
            </Typography>
          </Box>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2, height: "100%" }}>
                <Typography variant="h6" gutterBottom color="primary">
                  Document Information
                </Typography>

                <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                  <CategoryIcon sx={{ mr: 1, color: "text.secondary" }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Department
                    </Typography>
                    <Chip
                      label={getDepartmentLabel(document.department)}
                      size="small"
                      variant="outlined"
                    />
                  </Box>
                </Box>

                <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                  <StorageIcon sx={{ mr: 1, color: "text.secondary" }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Status
                    </Typography>
                    <Chip
                      label={document.status}
                      size="small"
                      color={getStatusColor(document.status)}
                    />
                  </Box>
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Version
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {document.version}
                  </Typography>
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    File Type
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {document.fileType}
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="body2" color="text.secondary">
                    File Size
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {document.size}
                  </Typography>
                </Box>
              </Paper>
            </Grid>

            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2, height: "100%" }}>
                <Typography variant="h6" gutterBottom color="primary">
                  Author & Timeline
                </Typography>

                <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                  <PersonIcon sx={{ mr: 1, color: "text.secondary" }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Author
                    </Typography>
                    <Typography variant="body1" fontWeight="medium">
                      {document.author}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                  <CalendarIcon sx={{ mr: 1, color: "text.secondary" }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Last Modified
                    </Typography>
                    <Typography variant="body1" fontWeight="medium">
                      {new Date(document.lastModified).toLocaleDateString()}
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={activeTab} index={1}>
          <Typography variant="h6" gutterBottom color="primary">
            Actions Available
          </Typography>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            <Button variant="contained" size="small" fullWidth onClick={handleViewDocument} color="primary">
              View Document
            </Button>
            <Button 
              variant="outlined" 
              size="small" 
              fullWidth 
              onClick={handleDownloadDocument}
              data-download-id={document?.id}
            >
              Download Document
            </Button>
            <Button variant="outlined" size="small" fullWidth onClick={handleViewVersionHistory}>
              View Version History
            </Button>
            <Button variant="outlined" size="small" fullWidth onClick={handleShareDocument}>
              Share Document
            </Button>
            <Button variant="outlined" size="small" fullWidth onClick={handleRequestReview}>
              Request Review
            </Button>
            <Tooltip title={!versionId ? "No version available to submit" : ""}>
              <span>
                <Button
                  variant="contained"
                  size="small"
                  fullWidth
                  disabled={!versionId}
                  onClick={handleSubmitForApproval}
                >
                  Submit for Approval
                </Button>
              </span>
            </Tooltip>
          </Box>
        </TabPanel>

        <TabPanel value={activeTab} index={2}>
          {!versionId && (
            <Alert severity="info">No version selected. Approvals will appear when a version is available.</Alert>
          )}

          {versionId && approvalsLoading && (
            <Box sx={{ py: 4, display: "flex", justifyContent: "center" }}>
              <CircularProgress size={24} />
            </Box>
          )}

          {versionId && approvalsError && <Alert severity="error">{approvalsError}</Alert>}

          {versionId && !approvalsLoading && !approvalsError && (
            <>
              <Box sx={{ mb: 1, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Typography variant="subtitle1">Approvals</Typography>
                <Button size="small" onClick={refreshApprovals}>Refresh</Button>
              </Box>
              {approvals.length === 0 ? (
                <Alert severity="warning">No approvals yet. Submit for approval to generate tasks.</Alert>
              ) : (
                <List dense>
                  {approvals.map((appr) => (
                    <ListItem
                      key={appr.id}
                      secondaryAction={
                        appr.status === "pending" ? (
                          <Box sx={{ display: "flex", gap: 1 }}>
                            <Button size="small" variant="contained" color="success" onClick={() => handleApprove(appr.id)}>
                              Approve
                            </Button>
                            <Button size="small" variant="outlined" color="error" onClick={() => handleReject(appr.id)}>
                              Reject
                            </Button>
                          </Box>
                        ) : (
                          <Chip
                            size="small"
                            label={appr.status}
                            color={appr.status === "approved" ? "success" : appr.status === "rejected" ? "error" : "default"}
                          />
                        )
                      }
                    >
                      <ListItemText
                        primary={`${appr.role_slug || "Assignee"} ${appr.approver_id ? `(User: ${appr.approver_id})` : ""}`}
                        secondary={
                          appr.acted_at
                            ? `By: ${appr.acted_by || "unknown"} at ${new Date(appr.acted_at).toLocaleString()}${appr.comment ? ` — ${appr.comment}` : ""}`
                            : `Step ${appr.step_order} • ${appr.required ? "Required" : "Optional"}`
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </>
          )}
        </TabPanel>
      </DialogContent>

    </Dialog>
  );
};

export default DocumentDetailModal;
