import React, { useState } from 'react';
import { Button, Card, CardContent, CardHeader, Typography, Alert, CircularProgress, Box } from '@mui/material';

const FormCompletionsSetup = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const executeFormCompletionsSetup = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // Fetch the form completions table SQL
      const sqlResponse = await fetch('/api/form-completions/setup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      const data = await sqlResponse.json();

      if (!sqlResponse.ok) {
        throw new Error(data.error || 'Failed to setup form completions table');
      }

      setResult(data.message || 'Form completions table setup completed successfully!');
    } catch (err) {
      console.error('Error setting up form completions:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card sx={{ maxWidth: 600, mx: 'auto', mt: 4 }}>
      <CardHeader
        title="Form Completions Table Setup"
        subheader="Execute SQL to create and populate form_completions table"
      />
      <CardContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          This will create the form_completions table with all necessary columns,
          indexes, and RLS policies, then insert sample data for testing.
        </Typography>

        <Button
          variant="contained"
          color="primary"
          onClick={executeFormCompletionsSetup}
          disabled={loading}
          fullWidth
          sx={{ mb: 2 }}
        >
          {loading ? (
            <>
              <CircularProgress size={20} sx={{ mr: 1 }} />
              Setting up table...
            </>
          ) : (
            'Execute Form Completions Setup'
          )}
        </Button>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {result && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {result}
          </Alert>
        )}

        <Box sx={{ mt: 2 }}>
          <Typography variant="h6" color="text.primary" sx={{ mb: 1 }}>
            What this setup includes:
          </Typography>
          <Typography variant="body2" component="ul" sx={{ pl: 2 }}>
            <li>Creates form_completions table with UUID primary key</li>
            <li>Adds columns for title, description, status, priority, project reference, dates, and metadata</li>
            <li>Creates performance indexes on status, priority, and created_at</li>
            <li>Enables Row Level Security with basic policies</li>
            <li>Inserts 3 sample form completion records</li>
            <li>Verifies the table creation with a count query</li>
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default FormCompletionsSetup;
