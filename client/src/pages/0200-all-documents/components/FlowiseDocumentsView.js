import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Chip, 
  TextField, 
  MenuItem, 
  FormControl, 
  InputLabel, 
  Select,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  Grid,
  Button
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';

const FlowiseDocumentsView = ({ onViewDocument, onOpenAgentsModal }) => {
  const [documents, setDocuments] = useState([]);
  const [stores, setStores] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [storeFilter, setStoreFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');

  // Fetch data on component mount
  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Fetch documents, stores, and stats in parallel
      const [documentsRes, storesRes, statsRes] = await Promise.all([
      ]);

      if (!documentsRes.ok || !storesRes.ok || !statsRes.ok) {
        throw new Error('Failed to fetch data from server');
      }

      const [documentsData, storesData, statsData] = await Promise.all([
        documentsRes.json(),
        storesRes.json(),
        statsRes.json()
      ]);

      if (documentsData.success) {
        setDocuments(documentsData.documents);
      } else {
        throw new Error(documentsData.error || 'Failed to fetch documents');
      }

      if (storesData.success) {
        setStores(storesData.stores);
      } else {
        throw new Error(storesData.error || 'Failed to fetch stores');
      }

      if (statsData.success) {
        setStats(statsData.stats);
      } else {
        console.warn('Failed to fetch stats:', statsData.error);
      }

    } catch (err) {
      console.error('[FlowiseDocumentsView] Error fetching data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Get unique departments from documents
  const departments = React.useMemo(() => {
    const depts = new Set(['all']);
    documents.forEach(doc => {
      if (doc.department) {
        depts.add(doc.department);
      }
    });
    return Array.from(depts).map(dept => ({
      value: dept,
      label: dept === 'all' ? 'All Departments' : dept.charAt(0).toUpperCase() + dept.slice(1)
    }));
  }, [documents]);

  // Get unique statuses from documents
  const statuses = React.useMemo(() => {
    const stats = new Set(['all']);
    documents.forEach(doc => {
      if (doc.status) {
        stats.add(doc.status);
      }
    });
    return Array.from(stats).map(status => ({
      value: status,
      label: status === 'all' ? 'All Statuses' : status.toUpperCase()
    }));
  }, [documents]);

  // Filter documents based on search and filters
  const filteredDocuments = React.useMemo(() => {
    return documents.filter(doc => {
      const matchesSearch = searchTerm === '' || 
        doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.store_name.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStore = storeFilter === 'all' || doc.store_name === storeFilter;
      const matchesStatus = statusFilter === 'all' || doc.status === statusFilter;
      const matchesDepartment = departmentFilter === 'all' || doc.department === departmentFilter;
      
      return matchesSearch && matchesStore && matchesStatus && matchesDepartment;
    });
  }, [documents, searchTerm, storeFilter, statusFilter, departmentFilter]);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'upserted': return 'success';
      case 'sync': return 'info';
      case 'empty': return 'default';
      case 'error': return 'error';
      default: return 'default';
    }
  };

  const columns = [
    { 
      field: 'title', 
      headerName: 'Document Name', 
      width: 300,
      renderCell: (params) => (
        <Box>
          <Typography variant="body2" fontWeight="medium">
            {params.value}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {params.row.original_filename || 'No filename'}
          </Typography>
        </Box>
      )
    },
    { 
      field: 'store_name', 
      headerName: 'Document Store', 
      width: 250,
      renderCell: (params) => (
        <Chip 
          label={params.value} 
          size="small" 
          variant="outlined"
          color="primary"
        />
      )
    },
    { 
      field: 'department', 
      headerName: 'Department', 
      width: 130,
      renderCell: (params) => (
        <Chip 
          label={params.value || 'Other'} 
          size="small" 
          variant="outlined"
        />
      )
    },
    { 
      field: 'status', 
      headerName: 'Status', 
      width: 120,
      renderCell: (params) => (
        <Chip 
          label={params.value} 
          size="small" 
          color={getStatusColor(params.value)}
        />
      )
    },
    { 
      field: 'fileType', 
      headerName: 'Type', 
      width: 80,
      renderCell: (params) => (
        <Typography variant="caption" fontWeight="medium">
          {params.value}
        </Typography>
      )
    },
    { 
      field: 'size', 
      headerName: 'Size', 
      width: 100,
      renderCell: (params) => (
        <Typography variant="caption">
          {params.value}
        </Typography>
      )
    },
    { 
      field: 'chunks', 
      headerName: 'Chunks', 
      width: 80,
      renderCell: (params) => (
        <Typography variant="caption" color="primary">
          {params.value || 0}
        </Typography>
      )
    },
    { 
      field: 'characters', 
      headerName: 'Characters', 
      width: 100,
      renderCell: (params) => (
        <Typography variant="caption" color="primary">
          {params.value?.toLocaleString() || 0}
        </Typography>
      )
    },
    { 
      field: 'lastModified', 
      headerName: 'Last Modified', 
      width: 130,
      renderCell: (params) => (
        <Typography variant="caption">
          {params.value ? new Date(params.value).toLocaleDateString() : 'Unknown'}
        </Typography>
      )
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 200,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="contained"
            color="primary"
            size="small"
            onClick={() => onViewDocument && onViewDocument(params.row)}
          >
            View
          </Button>
          <Button
            variant="contained"
            color="secondary"
            size="small"
            onClick={() => onOpenAgentsModal && onOpenAgentsModal(params.row)}
          >
            AI Tools
          </Button>
        </Box>
      ),
    },
  ];

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>Loading Flowise documents...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        <Typography variant="h6">Error loading documents</Typography>
        <Typography>{error}</Typography>
        <Button onClick={fetchAllData} sx={{ mt: 1 }}>
          Retry
        </Button>
      </Alert>
    );
  }

  return (
    <Box>
      {/* Statistics Cards */}
      {stats && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Total Documents
                </Typography>
                <Typography variant="h4">
                  {stats.total_documents}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Total Chunks
                </Typography>
                <Typography variant="h4">
                  {stats.total_chunks.toLocaleString()}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Total Characters
                </Typography>
                <Typography variant="h4">
                  {stats.total_characters.toLocaleString()}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Document Stores
                </Typography>
                <Typography variant="h4">
                  {stores.length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Filters Section */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap', alignItems: 'center' }}>
        <TextField
          label="Search Documents"
          variant="outlined"
          size="small"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{ minWidth: 200 }}
        />
        
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel>Document Store</InputLabel>
          <Select
            value={storeFilter}
            label="Document Store"
            onChange={(e) => setStoreFilter(e.target.value)}
          >
            <MenuItem value="all">All Stores</MenuItem>
            {stores.map((store) => (
              <MenuItem key={store.id} value={store.name}>
                {store.name} ({store.document_count})
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Department</InputLabel>
          <Select
            value={departmentFilter}
            label="Department"
            onChange={(e) => setDepartmentFilter(e.target.value)}
          >
            {departments.map((dept) => (
              <MenuItem key={dept.value} value={dept.value}>
                {dept.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Status</InputLabel>
          <Select
            value={statusFilter}
            label="Status"
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {statuses.map((status) => (
              <MenuItem key={status.value} value={status.value}>
                {status.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Typography variant="body2" color="text.secondary">
          Showing {filteredDocuments.length} of {documents.length} documents
        </Typography>
      </Box>

      {/* Documents Table */}
      <Box sx={{ height: 600, width: '100%' }}>
        <DataGrid
          rows={filteredDocuments}
          columns={columns}
          pageSize={25}
          rowsPerPageOptions={[10, 25, 50, 100]}
          checkboxSelection
          disableSelectionOnClick
          density="compact"
          getRowId={(row) => row.id}
        />
      </Box>
    </Box>
  );
};

export default FlowiseDocumentsView;
