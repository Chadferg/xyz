import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Chip,
  IconButton,
  Collapse
} from '@mui/material';
// Using text symbols instead of @mui/icons-material
const ExpandMoreIcon = () => '▼';
const ExpandLessIcon = () => '▲';
const DownloadIcon = () => '⬇️';
const ViewIcon = () => '👁️';
const CompareIcon = () => '⚖️';

const DocumentVersionsView = ({ documents }) => {
  const [expandedDocument, setExpandedDocument] = useState(null);

  // Group documents by title to show versions
  const documentGroups = documents.reduce((groups, doc) => {
    const baseTitle = doc.title.replace(/\sv\d+\.\d+$/, ''); // Remove version from title
    if (!groups[baseTitle]) {
      groups[baseTitle] = [];
    }
    groups[baseTitle].push(doc);
    return groups;
  }, {});

  // Sort versions within each group
  Object.keys(documentGroups).forEach(title => {
    documentGroups[title].sort((a, b) => {
      const versionA = parseFloat(a.version);
      const versionB = parseFloat(b.version);
      return versionB - versionA; // Latest first
    });
  });

  const handleExpandClick = (title) => {
    setExpandedDocument(expandedDocument === title ? null : title);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'success';
      case 'review': return 'warning';
      case 'draft': return 'info';
      case 'archived': return 'default';
      case 'superseded': return 'error';
      default: return 'default';
    }
  };

  const mockVersionHistory = (baseDoc) => [
    {
      version: '2.1',
      date: '2024-01-15',
      author: baseDoc.author,
      changes: 'Updated project timeline and added new risk assessment section',
      status: 'approved',
      size: baseDoc.size
    },
    {
      version: '2.0',
      date: '2024-01-10',
      author: 'Previous Author',
      changes: 'Major revision with restructured content and new compliance requirements',
      status: 'superseded',
      size: '2.1 MB'
    },
    {
      version: '1.5',
      date: '2024-01-05',
      author: 'Previous Author',
      changes: 'Minor updates to formatting and corrected typos',
      status: 'superseded',
      size: '2.0 MB'
    },
    {
      version: '1.0',
      date: '2024-01-01',
      author: 'Original Author',
      changes: 'Initial document creation',
      status: 'superseded',
      size: '1.8 MB'
    }
  ];

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Document Version History
      </Typography>
      <Typography variant="body2" color="text.secondary" paragraph>
        View and manage different versions of your documents. Click on a document to see its version history.
      </Typography>

      {Object.entries(documentGroups).map(([title, docs]) => {
        const latestDoc = docs[0];
        const isExpanded = expandedDocument === title;
        
        return (
          <Paper key={title} sx={{ mb: 2 }}>
            <Box
              sx={{
                p: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                '&:hover': {
                  backgroundColor: 'action.hover'
                }
              }}
              onClick={() => handleExpandClick(title)}
            >
              <Box sx={{ flex: 1 }}>
                <Typography variant="h6" gutterBottom>
                  {title}
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                  <Chip 
                    label={`Latest: v${latestDoc.version}`} 
                    size="small" 
                    color="primary"
                  />
                  <Chip 
                    label={latestDoc.status} 
                    size="small" 
                    color={getStatusColor(latestDoc.status)}
                  />
                  <Typography variant="body2" color="text.secondary">
                    {docs.length} version{docs.length !== 1 ? 's' : ''}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Last updated: {latestDoc.lastModified}
                  </Typography>
                </Box>
              </Box>
              <IconButton>
                {isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              </IconButton>
            </Box>

            <Collapse in={isExpanded}>
              <Box sx={{ p: 2, pt: 0 }}>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Version</TableCell>
                        <TableCell>Date</TableCell>
                        <TableCell>Author</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Changes</TableCell>
                        <TableCell>Size</TableCell>
                        <TableCell>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {mockVersionHistory(latestDoc).map((version) => (
                        <TableRow key={version.version}>
                          <TableCell>
                            <Typography variant="body2" fontWeight="medium">
                              v{version.version}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {version.date}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {version.author}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip 
                              label={version.status} 
                              size="small" 
                              color={getStatusColor(version.status)}
                            />
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" sx={{ maxWidth: 300 }}>
                              {version.changes}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {version.size}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: 'flex', gap: 0.5 }}>
                              <IconButton size="small" title="View">
                                <ViewIcon fontSize="small" />
                              </IconButton>
                              <IconButton size="small" title="Download">
                                <DownloadIcon fontSize="small" />
                              </IconButton>
                              {version.version !== mockVersionHistory(latestDoc)[0].version && (
                                <IconButton size="small" title="Compare with latest">
                                  <CompareIcon fontSize="small" />
                                </IconButton>
                              )}
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>

                <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                  <Button variant="outlined" size="small">
                    Upload New Version
                  </Button>
                  <Button variant="outlined" size="small">
                    Compare Versions
                  </Button>
                  <Button variant="outlined" size="small">
                    Version Analytics
                  </Button>
                </Box>
              </Box>
            </Collapse>
          </Paper>
        );
      })}

      {Object.keys(documentGroups).length === 0 && (
        <Paper sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="body1" color="text.secondary">
            No documents found. Upload some documents to see version history.
          </Typography>
        </Paper>
      )}
    </Box>
  );
};

export default DocumentVersionsView;
