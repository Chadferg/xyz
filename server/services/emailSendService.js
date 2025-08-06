import { v4 as uuidv4 } from 'uuid';

// Thresholds and defaults (can be moved to config/env)
const ATTACH_THRESHOLD_BYTES = Number(process.env.EMAIL_ATTACH_THRESHOLD_BYTES || 5 * 1024 * 1024); // 5MB
const SIGNED_URL_EXPIRY_DAYS = Number(process.env.SIGNED_URL_EXPIRY_DAYS || 7);

// Stub provider: replace with real provider integration per 1300_03010
const emailProvider = {
  async send({ subject, html, text, to, attachments }) {
    // eslint-disable-next-line no-console
    console.log('[emailProviderStub] send:', { subject, toCount: (to || []).length, attachmentsCount: (attachments || []).length });
    return { messageId: uuidv4() };
  },
};

// TODO: replace with real metadata lookup from your documents store
async function getFileMetadata(docRef) {
  // Expect docRef = { docId, versionId?, fileKey? }
  // Return { sizeBytes, storageKey, fileName, contentType }
  return {
    sizeBytes: docRef.sizeBytes ?? 1024,
    storageKey: docRef.fileKey || `documents/${docRef.docId}/${docRef.versionId || 'latest'}`,
    fileName: docRef.fileName || `doc-${docRef.docId}.pdf`,
    contentType: docRef.contentType || 'application/pdf',
  };
}

// TODO: replace with real Supabase signed URL generation
async function getSignedUrl(storageKey, expiresInDays) {
  // eslint-disable-next-line no-console
  console.log('[emailSendService] getSignedUrl for', storageKey, 'exp', expiresInDays, 'days');
  // Return a fake signed URL for MVP
  return `https://storage.example.com/${encodeURIComponent(storageKey)}?token=${uuidv4()}`;
}

// TODO: replace with real DB client (e.g., pg or Supabase client). For now, assume a helper is available on req context when wired.
async function insertEmailSend(db, payload) {
  const {
    actorId, recipients, lists, subject, mode, providerMessageId,
  } = payload;
  const sql = `
    insert into public.email_sends (actor_id, recipients_json, lists_json, subject, mode, sent_at, provider_message_id)
    values ($1, $2::jsonb, $3::jsonb, $4, $5, now(), $6)
    returning id
  `;
  const params = [actorId, JSON.stringify(recipients || []), JSON.stringify(lists || []), subject, mode, providerMessageId || null];
  const { rows } = await db.query(sql, params);
  return rows[0].id;
}

async function insertEmailSendAttachment(db, payload) {
  const {
    emailSendId, docId, versionId, fileKey, deliveryMode, signedUrl, expiresAt, sizeBytes,
  } = payload;
  const sql = `
    insert into public.email_send_attachments
      (email_send_id, doc_id, version_id, file_key, delivery_mode, signed_url, expires_at, size_bytes)
    values ($1, $2, $3, $4, $5, $6, $7, $8)
    returning id
  `;
  const params = [
    emailSendId, docId, versionId || null, fileKey || null, deliveryMode, signedUrl || null, expiresAt || null, sizeBytes || null,
  ];
  await db.query(sql, params);
}

function buildEmailBody({ templateId, body, linkItems }) {
  // Minimal: if templateId present, just include links block for MVP; else use provided body + links appended.
  const linksBlock = linkItems && linkItems.length
    ? '\n\n' + linkItems.map((li) => `- ${li.fileName}: ${li.signedUrl}`).join('\n')
    : '';

  if (templateId) {
    return {
      text: `Template ${templateId}${linksBlock}`,
      html: `<p>Template ${templateId}</p>${linksBlock ? `<ul>${linkItems.map(li => `<li>${li.fileName}: <a href="${li.signedUrl}">link</a></li>`).join('')}</ul>` : ''}`,
    };
  }
  return {
    text: `${body || ''}${linksBlock}`,
    html: `<div>${(body || '').replace(/\n/g, '<br/>')}</div>${linksBlock ? `<ul>${linkItems.map(li => `<li>${li.fileName}: <a href="${li.signedUrl}">link</a></li>`).join('')}</ul>` : ''}`,
  };
}

async function decideDelivery({ documentRefs, attachMode }) {
  const results = [];
  for (const ref of documentRefs) {
    const meta = await getFileMetadata(ref);
    const decision = { ref, meta, deliveryMode: 'link', signedUrl: null, expiresAt: null }; // default link
    if (attachMode === 'attach') {
      if (meta.sizeBytes <= ATTACH_THRESHOLD_BYTES) {
        decision.deliveryMode = 'attach';
      } else {
        throw new Error(`File ${meta.fileName} exceeds attach threshold (${ATTACH_THRESHOLD_BYTES} bytes)`);
      }
    } else if (attachMode === 'link') {
      decision.deliveryMode = 'link';
    } else {
      // auto mode
      decision.deliveryMode = meta.sizeBytes <= ATTACH_THRESHOLD_BYTES ? 'attach' : 'link';
    }
    results.push(decision);
  }
  return results;
}

async function sendEmail({ actorId, recipients, lists, subject, templateId, body, documentRefs, attachMode }) {
  // TODO: inject DB client (pg/Pool) via a module or import from a shared connection.
  const dbModule = await import('../services/db.js'); // expects server/services/db.js providing query()
  const db = dbModule;
  const mode = attachMode || 'auto';

  // 1) Decide delivery mode per document
  const decisions = await decideDelivery({ documentRefs, attachMode: mode });

  // 2) Prepare attachments (bytes) and link items
  const attachmentsForProvider = [];
  const linkItems = [];
  for (const d of decisions) {
    if (d.deliveryMode === 'attach') {
      // TODO: fetch file bytes by storageKey; for MVP, skip bytes and attach empty content placeholder
      attachmentsForProvider.push({
        filename: d.meta.fileName,
        contentType: d.meta.contentType,
        content: Buffer.from('MVP placeholder'), // replace with real bytes
      });
    } else {
      const signedUrl = await getSignedUrl(d.meta.storageKey, SIGNED_URL_EXPIRY_DAYS);
      d.signedUrl = signedUrl;
      d.expiresAt = new Date(Date.now() + SIGNED_URL_EXPIRY_DAYS * 24 * 60 * 60 * 1000);
      linkItems.push({ fileName: d.meta.fileName, signedUrl });
    }
  }

  // 3) Build body with links if any
  const { text, html } = buildEmailBody({ templateId, body, linkItems });

  // 4) Call provider
  const toAddresses = (recipients || []).map(String);
  const providerResp = await emailProvider.send({
    subject,
    text,
    html,
    to: toAddresses,
    attachments: attachmentsForProvider,
  });

  // 5) Persist audit
  const emailSendId = await insertEmailSend(db, {
    actorId,
    recipients,
    lists,
    subject,
    mode,
    providerMessageId: providerResp.messageId,
  });

  for (const d of decisions) {
    await insertEmailSendAttachment(db, {
      emailSendId,
      docId: d.ref.docId,
      versionId: d.ref.versionId || null,
      fileKey: d.meta.storageKey,
      deliveryMode: d.deliveryMode,
      signedUrl: d.signedUrl || null,
      expiresAt: d.expiresAt || null,
      sizeBytes: d.meta.sizeBytes,
    });
  }

  return {
    status: 'ok',
    emailSendId,
    providerMessageId: providerResp.messageId,
    attachments: attachmentsForProvider.map(a => ({ filename: a.filename, contentType: a.contentType })),
    links: linkItems,
    mode,
  };
}

export { sendEmail };
