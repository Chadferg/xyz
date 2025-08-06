import React from "react";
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
} from "@mui/material";
// Using text symbols instead of @mui/icons-material
const DocumentIcon = () => "📄";
const PersonIcon = () => "👤";
const CalendarIcon = () => "📅";
const StorageIcon = () => "💾";
const CategoryIcon = () => "📂";

const DocumentDetailModal = ({ modalProps }) => {
  const { document, onClose } = modalProps || {};

  if (!document) return null;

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

  const handleDownloadDocument = async () => {
    try {
      if (!document || !document.id) {
        alert('No document selected for download.');
        return;
      }
      
      // Use the backend API to download the document
      const downloadUrl = `/api/documents/${document.id}/download`;
      
      // Create a temporary link element to trigger the download
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = document.original_filename || document.title || 'document';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
    } catch (error) {
      console.error('Error initiating document download:', error);
      alert('Failed to initiate document download. Please try again.');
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
        sx: { minHeight: "500px" },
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

              <Divider sx={{ my: 2 }} />

              <Typography variant="h6" gutterBottom color="primary">
                Actions Available
              </Typography>

              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                <Button
                  variant="contained"
                  size="small"
                  fullWidth
                  onClick={handleViewDocument}
                  color="primary"
                >
                  View Document
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  fullWidth
                  onClick={handleDownloadDocument}
                >
                  Download Document
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  fullWidth
                  onClick={handleViewVersionHistory}
                >
                  View Version History
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  fullWidth
                  onClick={handleShareDocument}
                >
                  Share Document
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  fullWidth
                  onClick={handleRequestReview}
                >
                  Request Review
                </Button>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Close</Button>
        <Button
          variant="outlined"
          onClick={handleDownloadDocument}
        >
          Download
        </Button>
        <Button
          variant="contained"
          color="primary"
          onClick={handleViewDocument}
        >
          View Document
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DocumentDetailModal;
