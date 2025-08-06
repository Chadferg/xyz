import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Grid,
  Card,
  CardContent,
  Chip,
  IconButton,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress
} from '@mui/material';
// Using text symbols instead of @mui/icons-material
const SearchIcon = () => '🔍';
const ClearIcon = () => '✕';
const FilterIcon = () => '⚙️';
const AIIcon = () => '🤖';
const ViewIcon = () => '👁️';
const DownloadIcon = () => '⬇️';

const DocumentSearchView = ({ documents }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState('semantic');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const searchTypes = [
    { value: 'semantic', label: 'AI Semantic Search', description: 'Find documents by meaning and context' },
    { value: 'keyword', label: 'Keyword Search', description: 'Find exact words and phrases' },
    { value: 'content', label: 'Content Search', description: 'Search within document content' },
    { value: 'metadata', label: 'Metadata Search', description: 'Search by title, author, department' }
  ];

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setHasSearched(true);

    try {
      // Simulate AI search processing
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Mock search results based on search type
      let mockResults = [];
      
      if (searchType === 'semantic') {
        mockResults = [
          {
            id: 1,
            document: documents[0],
            relevanceScore: 0.95,
            matchType: 'Semantic Match',
            snippet: 'This document contains information highly relevant to your query about project management and resource allocation strategies...',
            highlights: ['project management', 'resource allocation', 'timeline planning']
          },
          {
            id: 2,
            document: documents[1],
            relevanceScore: 0.87,
            matchType: 'Contextual Match',
            snippet: 'Safety protocols and risk management procedures are outlined in detail, covering implementation strategies...',
            highlights: ['safety protocols', 'risk management', 'implementation']
          },
          {
            id: 3,
            document: documents[2],
            relevanceScore: 0.73,
            matchType: 'Related Content',
            snippet: 'Financial planning and budget allocation methods discussed in the context of project execution...',
            highlights: ['financial planning', 'budget allocation', 'project execution']
          }
        ];
      } else if (searchType === 'keyword') {
        mockResults = documents
          .filter(doc => 
            doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            doc.description.toLowerCase().includes(searchQuery.toLowerCase())
          )
          .map((doc, index) => ({
            id: index + 1,
            document: doc,
            relevanceScore: 1.0,
            matchType: 'Keyword Match',
            snippet: `Found "${searchQuery}" in document content...`,
            highlights: [searchQuery]
          }));
      } else {
        // For other search types, return filtered results
        mockResults = documents.slice(0, 3).map((doc, index) => ({
          id: index + 1,
          document: doc,
          relevanceScore: 0.8 - (index * 0.1),
          matchType: searchType === 'content' ? 'Content Match' : 'Metadata Match',
          snippet: `Relevant content found in ${doc.title}...`,
          highlights: [searchQuery]
        }));
      }

      setSearchResults(mockResults);
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
    setHasSearched(false);
  };

  const getRelevanceColor = (score) => {
    if (score >= 0.9) return 'success';
    if (score >= 0.7) return 'warning';
    return 'default';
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

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        AI-Powered Document Search
      </Typography>
      <Typography variant="body2" color="text.secondary" paragraph>
        Use advanced AI search to find documents by meaning, context, or specific content.
      </Typography>

      {/* Search Controls */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Search Query"
              placeholder="Enter your search query..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
                endAdornment: searchQuery && (
                  <InputAdornment position="end">
                    <IconButton onClick={handleClearSearch} size="small">
                      <ClearIcon />
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />
          </Grid>
          
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Search Type</InputLabel>
              <Select
                value={searchType}
                label="Search Type"
                onChange={(e) => setSearchType(e.target.value)}
              >
                {searchTypes.map((type) => (
                  <MenuItem key={type.value} value={type.value}>
                    <Box>
                      <Typography variant="body2">{type.label}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {type.description}
                      </Typography>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} md={2}>
            <Button
              fullWidth
              variant="contained"
              onClick={handleSearch}
              disabled={!searchQuery.trim() || isSearching}
              startIcon={isSearching ? <CircularProgress size={20} /> : <AIIcon />}
            >
              {isSearching ? 'Searching...' : 'Search'}
            </Button>
          </Grid>
        </Grid>

        {searchType === 'semantic' && (
          <Alert severity="info" sx={{ mt: 2 }}>
            <Typography variant="body2">
              <strong>AI Semantic Search:</strong> This search understands context and meaning, 
              not just keywords. Try queries like "budget planning documents" or "safety compliance procedures".
            </Typography>
          </Alert>
        )}
      </Paper>

      {/* Search Results */}
      {isSearching && (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <Box sx={{ textAlign: 'center' }}>
            <CircularProgress size={40} />
            <Typography variant="body2" sx={{ mt: 2 }}>
              AI is analyzing documents...
            </Typography>
          </Box>
        </Box>
      )}

      {hasSearched && !isSearching && (
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">
              Search Results ({searchResults.length})
            </Typography>
            {searchResults.length > 0 && (
              <Typography variant="body2" color="text.secondary">
                Query: "{searchQuery}" | Type: {searchTypes.find(t => t.value === searchType)?.label}
              </Typography>
            )}
          </Box>

          {searchResults.length === 0 ? (
            <Paper sx={{ p: 4, textAlign: 'center' }}>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No results found
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Try adjusting your search query or using a different search type.
              </Typography>
            </Paper>
          ) : (
            <Grid container spacing={2}>
              {searchResults.map((result) => (
                <Grid item xs={12} key={result.id}>
                  <Card sx={{ '&:hover': { elevation: 4 } }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="h6" gutterBottom>
                            {result.document.title}
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 1, mb: 1, flexWrap: 'wrap' }}>
                            <Chip 
                              label={`${Math.round(result.relevanceScore * 100)}% match`}
                              size="small" 
                              color={getRelevanceColor(result.relevanceScore)}
                            />
                            <Chip 
                              label={result.matchType}
                              size="small" 
                              variant="outlined"
                            />
                            <Chip 
                              label={result.document.status}
                              size="small" 
                              color={getStatusColor(result.document.status)}
                            />
                            <Chip 
                              label={result.document.department}
                              size="small" 
                              variant="outlined"
                            />
                          </Box>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <IconButton size="small" title="View Document">
                            <ViewIcon />
                          </IconButton>
                          <IconButton size="small" title="Download">
                            <DownloadIcon />
                          </IconButton>
                        </Box>
                      </Box>

                      <Typography variant="body2" color="text.secondary" paragraph>
                        {result.snippet}
                      </Typography>

                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        <Typography variant="caption" color="text.secondary">
                          Highlights:
                        </Typography>
                        {result.highlights.map((highlight, index) => (
                          <Chip 
                            key={index}
                            label={highlight}
                            size="small"
                            variant="outlined"
                            color="primary"
                          />
                        ))}
                      </Box>

                      <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="caption" color="text.secondary">
                          {result.document.author} • {result.document.lastModified} • {result.document.size}
                        </Typography>
                        <Button size="small" variant="outlined">
                          Open Document
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      )}

      {!hasSearched && (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <AIIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Ready to Search
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Enter a search query above to find documents using AI-powered search capabilities.
          </Typography>
        </Paper>
      )}
    </Box>
  );
};

export default DocumentSearchView;
