import express from 'express';
import TenderIntegrationService from '../services/tender-integration-service.js';

const router = express.Router();

// Initialize tender monitoring service
const tenderService = new TenderIntegrationService();

// Start monitoring when server starts (would be moved to server init in production)
setTimeout(() => {
  tenderService.startMonitoring().catch(console.error);
}, 5000); // Start 5 seconds after server boot

// GET /api/tender-integration/health - Health check
router.get('/health', async (req, res) => {
  try {
    const status = {
      service: 'tender-integration',
      status: 'running',
      active_monitors: tenderService.activeMonitors.size,
     cached_tenders: tenderService.tenderCache.size,
      uptime: process.uptime()
    };
    res.json(status);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/tender-integration/sources - Get available tender sources
router.get('/sources', async (req, res) => {
  try {
    res.json({
      sources: [
        {
          id: 'etenders.gov.za',
          name: 'Electronic Tenders Portal',
          country: 'South Africa',
          type: 'government',
          coverage: 'national'
        },
        {
          id: 'cidb.org.za',
          name: 'Construction Industry Development Board',
          country: 'South Africa',
          type: 'government',
          coverage: 'construction'
        },
        {
          id: 'national-treasury.gov.za',
          name: 'National Treasury Portal',
          country: 'South Africa',
          type: 'government',
          coverage: 'national'
        }
      ]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/tender-integration/monitors - Create a new tender monitor
router.post('/monitors', async (req, res) => {
  try {
    const monitorData = req.body;
    monitorData.created_by_user_id = req.headers['x-user-id'] || req.user?.id || 'anonymous';

    const monitor = await tenderService.createMonitor(monitorData);

    res.status(201).json({
      success: true,
      data: monitor,
      message: 'Tender monitor created successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/tender-integration/monitors - Get all monitors for user
router.get('/monitors', async (req, res) => {
  try {
    const userId = req.headers['x-user-id'] || req.user?.id || 'anonymous';
    const monitors = Array.from(tenderService.activeMonitors.values())
      .filter(m => m.created_by_user_id === userId || m.user_ids.includes(userId));

    res.json({
      success: true,
      data: monitors,
      count: monitors.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/tender-integration/monitors/:id - Update a monitor
router.put('/monitors/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const monitor = await tenderService.updateMonitor(id, updates);

    res.json({
      success: true,
      data: monitor,
      message: 'Tender monitor updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// DELETE /api/tender-integration/monitors/:id - Delete a monitor
router.delete('/monitors/:id', async (req, res) => {
  try {
    const { id } = req.params;

    await tenderService.deleteMonitor(id);

    res.json({
      success: true,
      message: 'Tender monitor deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/tender-integration/notifications - Get notifications for user
router.get('/notifications', async (req, res) => {
  try {
    const supabase = (await import('../utils/supabase-server-client.js')).getSupabase();
    const userId = req.headers['x-user-id'] || req.user?.id || 'anonymous';

    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) throw error;

    res.json({
      success: true,
      data: data || [],
      unread: data ? data.filter(n => !n.is_read).length : 0
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUT /api/tender-integration/notifications/:id/read - Mark notification as read
router.put('/notifications/:id/read', async (req, res) => {
  try {
    const supabase = (await import('../utils/supabase-server-client.js')).getSupabase();
    const { id } = req.params;

    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('id', id);

    if (error) throw error;

    res.json({
      success: true,
      message: 'Notification marked as read'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/tender-integration/sync-history - Get sync history
router.get('/sync-history', async (req, res) => {
  try {
    const supabase = (await import('../utils/supabase-server-client.js')).getSupabase();

    const { data, error } = await supabase
      .from('tender_sync_history')
      .select('*')
      .order('sync_completed_at', { ascending: false })
      .limit(50);

    if (error) throw error;

    res.json({
      success: true,
      data: data || [],
      count: data ? data.length : 0
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/tender-integration/metrics - Get monitoring metrics
router.get('/metrics', async (req, res) => {
  try {
    const metrics = {
      active_monitors: tenderService.activeMonitors.size,
      cached_tenders: tenderService.tenderCache.size,
      pending_notifications: tenderService.notificationQueue.length,
      uptime: Math.floor(process.uptime()),
      memory_usage: process.memoryUsage(),
      monitor_statistics: {
        hourly: Array.from(tenderService.activeMonitors.values()).filter(m => m.frequency === 'hourly').length,
        daily: Array.from(tenderService.activeMonitors.values()).filter(m => m.frequency === 'daily').length,
        weekly: Array.from(tenderService.activeMonitors.values()).filter(m => m.frequency === 'weekly').length
      }
    };

    res.json({
      success: true,
      data: metrics
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/tender-integration/test-monitor - Test a monitor configuration
router.post('/test-monitor', async (req, res) => {
  try {
    console.log('[TestMonitor] Received request with config:', req.body);
    const { monitorConfig } = req.body;
    console.log('[TestMonitor] Calling fetchTendersWithFilters with:', monitorConfig.filters);

    let testResults = [];
    let note = '';

    try {
      // FORCED WEB SCRAPING TEST - Comment out this line for normal operation:
      throw new Error('FORCED WEB SCRAPING TEST');
      /* First try OCDS API
      testResults = await tenderService.fetchTendersWithFilters(monitorConfig.filters);
      note = testResults.length > 0 ? 'Real OCDS data retrieved successfully' : 'OCDS API returned no results'; */
    } catch (apiError) {
      console.log('[TestMonitor] OCDS API failed, attempting web scraping fallback...');

      try {
        // Fallback to web scraping using browser automation
        testResults = await tenderService.scrapeEtendersWebsite(monitorConfig.filters);
        note = `Web scraping successful - found ${testResults.length} tenders (OCDS API unavailable)`;
        console.log('[TestMonitor] Web scraping completed:', testResults.length, 'tenders found');

        if (testResults.length === 0) {
          note = 'Both OCDS API and web scraping found no results for your search criteria';
        }
      } catch (scrapeError) {
        console.warn('[TestMonitor] Web scraping also failed:', scrapeError.message);
        note = 'Both OCDS API and web scraping methods failed. Government portals may be down or filters are too restrictive.';
      }
    }

    console.log('[TestMonitor] Final results:', {
      total: testResults.length,
      hasResults: testResults.length > 0,
      method: note.includes('Web scraping') ? 'Web Scraping' : 'OCDS API',
      firstTender: testResults[0] || null
    });

    // Return results with appropriate note
    res.json({
      success: true,
      data: {
        tenders_found: testResults.length,
        sample_tenders: testResults.slice(0, 3),
        filter_matches: tenderService.matchesFilters,
        monitor_config: monitorConfig,
        search_method: note.includes('Web scraping') ? 'Web Scraping (Browser Automation)' : 'OCDS API',
        note: note
      },
      message: `Search completed - found ${testResults.length} matching tenders using ${note.includes('Web scraping') ? 'web scraping' : 'OCDS API'}`
    });
  } catch (error) {
    console.error('[TestMonitor] Critical error:', error);
    res.status(500).json({
      success: false,
      error: `All search methods failed: ${error.message}`,
      note: 'Both OCDS API and web scraping failed. This could indicate: 1) Government systems are down, 2) Network connectivity issues, or 3) Search filters are too restrictive.'
    });
  }
});

import { getSupabase } from '../utils/supabase-server-client.js';

// POST /api/tender-integration/import-tenders - Import tenders via API
router.post('/import-tenders', async (req, res) => {
  try {
    const { tenders } = req.body;

    console.log(`[ImportTenders] Importing ${tenders?.length || 0} tenders`);

    if (!tenders || !Array.isArray(tenders) || tenders.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No tenders provided for import'
      });
    }

    const supabase = getSupabase();

    // Transform tenders for database insertion
    const transformedTenders = tenders.map(tender => ({
      tender_number: `GT-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      title: tender.title,
      description: tender.description,
      tender_type: 'services', // Default classification
      procurement_method: 'open',
      status: 'draft',
      priority: 'medium',
      estimated_value: tender.estimated_value,
      currency: tender.currency || 'ZAR',
      location: tender.location,
      bid_submission_deadline: tender.bid_submission_deadline,
      created_by: null,
      created_at: new Date().toISOString(),
      is_active: true,
    }));

    console.log(`[ImportTenders] Transformed ${transformedTenders.length} tenders for insertion`);

    // Insert tenders
    const { data: insertedData, error: insertError } = await supabase
      .from('tenders')
      .insert(transformedTenders)
      .select();

    if (insertError) {
      console.error('[ImportTenders] Database insert error:', insertError);
      return res.status(500).json({
        success: false,
        error: `Database error: ${insertError.message}`
      });
    }

    console.log(`[ImportTenders] Successfully imported ${insertedData?.length || 0} tenders`);

    // Queue document downloads for each imported tender
    if (insertedData && insertedData.length > 0) {
      try {
        const documentPromises = insertedData.map(async (importedTender, index) => {
          const originalTender = tenders[index];
          const documentsToQueue = [];

          // Extract documents from original tender data
          if (originalTender.documents && Array.isArray(originalTender.documents)) {
            originalTender.documents.forEach((doc, idx) => {
              documentsToQueue.push({
                url: doc.url || doc.external_url,
                type: doc.type || 'main',
                source: doc.source || 'government_api',
                name: doc.name || doc.title || `Document ${idx + 1}`,
                priority: idx === 0 ? 2 : 1
              });
            });
          }

          // If no documents, create fallback URLs
          if (documentsToQueue.length === 0) {
            documentsToQueue.push({
              url: `https://etenders.gov.za/docs/${importedTender.tender_number}/tender-document.pdf`,
              type: 'main',
              source: 'government_api',
              name: 'Tender Document',
              priority: 2
            });
          }

          // Queue documents via the document queue API
          await fetch(`${req.protocol}://${req.get('host')}/api/documents/queue`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              tenderId: importedTender.id,
              documents: documentsToQueue,
              options: { source: 'government_api', priority: 1 }
            })
          });
        });

        await Promise.allSettled(documentPromises);
        console.log('[ImportTenders] Document queuing initiated');

      } catch (docError) {
        console.warn('[ImportTenders] Document queuing error (non-fatal):', docError);
      }
    }

    res.json({
      success: true,
      data: {
        imported_count: insertedData?.length || 0,
        tenders: insertedData
      },
      message: `Successfully imported ${insertedData?.length || 0} tenders with document queuing initiated`
    });

  } catch (error) {
    console.error('[ImportTenders] Critical error:', error);
    res.status(500).json({
      success: false,
      error: `Import failed: ${error.message}`
    });
  }
});

// POST /api/tender-integration/webhooks/:source - Webhook endpoint for external notifications
router.post('/webhooks/:source', async (req, res) => {
  try {
    const { source } = req.params;
    const webhookData = req.body;

    console.log(`[WEBHOOK] Received notification from ${source}:`, webhookData);

    // Process webhook data and trigger notifications
    // This would integrate with external tender platforms

    res.json({
      success: true,
      message: `Webhook processed from ${source}`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
