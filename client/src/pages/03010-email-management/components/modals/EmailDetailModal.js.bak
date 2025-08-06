import React from 'react';
import { Modal, Box, Typography, Button } from '@mui/material';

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

const EmailDetailModal = ({ email, onClose }) => {
  if (!email) return null;

  return (
    <Modal
      open={true}
      onClose={onClose}
      aria-labelledby="email-detail-modal-title"
      aria-describedby="email-detail-modal-description"
    >
      <Box sx={style}>
        <Typography id="email-detail-modal-title" variant="h6" component="h2">
          Subject: {email.subject}
        </Typography>
        <Typography sx={{ mt: 2 }}>
          From: {email.sender}
        </Typography>
        <Typography sx={{ mt: 1 }}>
          Date: {email.date}
        </Typography>
        <Typography id="email-detail-modal-description" sx={{ mt: 2 }}>
          {/* Full email body will be loaded here */}
          {email.snippet} {/* Placeholder for full body */}
        </Typography>
        <Button onClick={onClose} sx={{ mt: 3 }}>
          Close
        </Button>
      </Box>
    </Modal>
  );
};

export default EmailDetailModal;
