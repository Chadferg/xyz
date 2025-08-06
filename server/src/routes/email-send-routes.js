import express from 'express';
import { sendEmail } from '../../services/emailSendService.js';
const router = express.Router();

// POST /api/email/send
router.post('/send', async (req, res) => {
  try {
    const actorId = req.user?.id || req.body.actorId; // fallback if no auth middleware
    const {
      recipients = [],
      lists = [],
      subject,
      templateId,
      body,
      documentRefs = [],
      attachMode = 'auto'
    } = req.body || {};

    if (!actorId) {
      return res.status(400).json({ error: 'actorId required' });
    }
    if (!subject) {
      return res.status(400).json({ error: 'subject required' });
    }
    if (!templateId && !body) {
      return res.status(400).json({ error: 'Either templateId or body is required' });
    }
    if (!Array.isArray(documentRefs) || documentRefs.length === 0) {
      return res.status(400).json({ error: 'documentRefs required' });
    }

    const result = await sendEmail({
      actorId,
      recipients,
      lists,
      subject,
      templateId,
      body,
      documentRefs,
      attachMode
    });

    return res.status(200).json(result);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('POST /api/email/send error:', err);
    return res.status(500).json({ error: 'Failed to send email', details: String(err.message || err) });
  }
});

export default router;
