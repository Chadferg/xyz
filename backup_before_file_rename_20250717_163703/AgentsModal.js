import React from 'react';
import { Modal, Box, Typography, Button, TextField, Grid } from '@mui/material';
import { useModalContext } from '../../../../components/modal/context/00170-ModalContext.js';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 800,
  bgcolor: 'background.paper',
  border: '2px solid #000',
  boxShadow: 24,
  p: 4,
};

const AgentsModal = ({ email, onClose }) => {
  const { isModalOpen } = useModalContext();

  if (!email) {
    return null;
  }

  return (
    <Modal
      open={isModalOpen('agentsModal')}
      onClose={onClose}
      aria-labelledby="agents-modal-title"
      aria-describedby="agents-modal-description"
    >
      <Box sx={style}>
        <Typography id="agents-modal-title" variant="h6" component="h2" gutterBottom>
          Agents Interaction for Email: {email.subject}
        </Typography>
        <Typography id="agents-modal-description" sx={{ mt: 2, mb: 3 }}>
          Sender: {email.sender} <br />
          Date: {email.date} <br />
          Snippet: {email.snippet}
        </Typography>

        <Grid container spacing={2}>
          <Grid item xs={12}>
            <Typography variant="subtitle1" gutterBottom>
              Provide Documents or Metadata to Agents
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={4}
              placeholder="Paste metadata or document references here..."
              variant="outlined"
              sx={{ mb: 2 }}
            />
            <Button variant="outlined" component="label">
              Upload Document
              <input type="file" hidden />
            </Button>
          </Grid>
          <Grid item xs={12}>
            <Typography variant="subtitle1" gutterBottom>
              Agent Actions
            </Typography>
            <Button variant="contained" sx={{ mr: 1, mb: 1 }}>
              Summarize Email
            </Button>
            <Button variant="contained" sx={{ mr: 1, mb: 1 }}>
              Search Vector Store
            </Button>
            <Button variant="contained" sx={{ mr: 1, mb: 1 }}>
              Draft Response
            </Button>
            {/* Add more agent action buttons as needed */}
          </Grid>
        </Grid>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
          <Button variant="contained" onClick={onClose}>
            Close
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default AgentsModal;
