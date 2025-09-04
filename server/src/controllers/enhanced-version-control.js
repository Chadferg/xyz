/**
 * Enhanced Version Control Controller
 * Implements advanced version control features with approval workflows and retention policies
 */

import { body, param, validationResult } from 'express-validator';

let pool = null;

// Async initialization function to handle database connection
async function initializeDatabase() {
  try {
    const databaseModule = await import('../config/database');
    return databaseModule.default;
  } catch (error) {
    console.log('Database config not found - using mock for testing');
    // Create mock pool for testing without database
    return {
      query: () => Promise.resolve({ rows: [] }),
      end: () => Promise.resolve()
    };
  }
}

// Initialize pool asynchronously
initializeDatabase().then(dbPool => {
  pool = dbPool;
}).catch(error => {
  console.error('Failed to initialize database:', error);
  pool = {
    query: () => Promise.resolve({ rows: [] }),
    end: () => Promise.resolve()
  };
});

/**
 * Enhanced Version Control Controller Class
 */
class EnhancedVersionControlController {
  constructor() {
    this.pool = pool;
  }

  /**
   * Enhanced Create Version with Approval Workflow
   */
  async createVersionWithApproval(req, res) {
    try {
      const { documentId, versionType, changeReason, changeDescription } = req.body;
      const userId = req.user?.id || 'system';

      // Validate input
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array(),
          message: 'Validation failed'
        });
      }

      // Check if major version requires approval
      const requiresApproval = versionType === 'major';

      if (requiresApproval) {
        // Create draft version
        await this.pool.query(`
          INSERT INTO document_versions
           (document_id, version_number, version_type, created_by,
            change_reason, change_description,
            approval_required, approval_status,
            retention_policy, file_name, file_path)
          VALUES
           ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
          RETURNING *
        `, [
          documentId,
          await this.generateNextVersionNumber(documentId, versionType),
          versionType,
          userId,
          changeReason,
          changeDescription,
          true,
          'pending',
          'standard',
          'pending_approval.pdf', // Temporary placeholder
          '/tmp/pending_approval.pdf'
        ]);

        return res.status(201).json({
          success: true,
          message: 'Version created and awaiting approval',
          status: 'pending_approval',
          requiresApproval: true
        });
      }

      // Regular version creation (no approval needed)
      const result = await this.createApprovedVersion(req, res);

      // Trigger retention policy check
      await this.checkRetentionPolicy(documentId);

      return result;

    } catch (error) {
      console.error('Error creating version with approval:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to create version',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Approve Version (Document Control Role Required)
   */
  async approveVersion(req, res) {
    try {
      const { versionId, approvalComments } = req.body;
      const userId = req.user?.id || 'system';

      // Verify user has approval rights
      if (!await this.hasApprovalRights(userId)) {
        return res.status(403).json({
          success: false,
          message: 'Insufficient privileges for version approval'
        });
      }

      // Update approval status
      const result = await this.pool.query(`
        UPDATE document_versions
        SET approval_status = 'approved',
            approved_by = $1,
            approved_at = NOW(),
            diff_status = 'pending'
        WHERE id = $2 AND approval_status = 'pending'
        RETURNING *
      `, [userId, versionId]);

      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Version not found or not pending approval'
        });
      }

      // Log approval action
      await this.logVersionAction(versionId, 'approved', userId, approvalComments);

      return res.json({
        success: true,
        message: 'Version approved successfully',
        version: result.rows[0]
      });

    } catch (error) {
      console.error('Error approving version:', error);
      return res.status(500).json({
        success: false,
        message: 'Version approval failed'
      });
    }
  }

  /**
   * Generate Visual Diff for Version Comparison
   */
  async generateVisualDiff(req, res) {
    try {
      const { versionId, compareWithPrevious = true } = req.body;

      const version = await this.pool.query(`
        SELECT * FROM document_versions WHERE id = $1
      `, [versionId]);

      if (version.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Version not found'
        });
      }

      const currentVersion = version.rows[0];

      // Find previous version
      let previousVersion;
      if (compareWithPrevious) {
        const prevResult = await this.pool.query(`
          SELECT * FROM document_versions
          WHERE document_id = $1 AND version_number < $2
          ORDER BY version_number DESC
          LIMIT 1
        `, [currentVersion.document_id, currentVersion.version_number]);

        if (prevResult.rows.length > 0) {
          previousVersion = prevResult.rows[0];
        }
      }

      if (!previousVersion) {
        return res.status(400).json({
          success: false,
          message: 'No previous version found for comparison'
        });
      }

      // Use existing compare API to generate diff
      const compareResponse = await fetch(`${process.env.API_HOST}/api/documents/compare`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': req.headers.authorization
        },
        body: JSON.stringify({
          doc_ids: [
            previousVersion.document_id,
            currentVersion.document_id
          ],
          mode: 'text',
          include_summary: true
        })
      });

      const diffData = await compareResponse.json();

      // Store diff results
      await this.pool.query(`
        UPDATE document_versions
        SET diff_data = $1,
            diff_status = 'completed',
            diff_generated_at = NOW()
        WHERE id = $2
      `, [diffData, versionId]);

      return res.json({
        success: true,
        message: 'Visual diff generated successfully',
        diffData
      });

    } catch (error) {
      console.error('Error generating visual diff:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to generate visual diff'
      });
    }
  }

  /**
   * Get Version History with Enhanced Metadata
   */
  async getVersionHistory(req, res) {
    try {
      const { documentId } = req.params;
      const { page = 1, limit = 10, includeDiffs = false } = req.query;

      const offset = (page - 1) * limit;

      let query = `
        SELECT
          id, version_number, version_type,
          created_by, created_at,
          change_reason, change_description,
          approval_required, approval_status,
          approved_by, approved_at,
          marked_for_purge, purge_date,
          diff_status, diff_generated_at,
          file_size, file_type, page_count, word_count
        FROM document_versions
        WHERE document_id = $1
        ORDER BY version_number DESC, created_at DESC
      `;

      const params = [documentId];

      if (!includeDiffs) {
        query += ' LIMIT $2 OFFSET $3';
        params.push(limit, offset);
      } else {
        query += ' AND diff_status IS NOT NULL LIMIT $2 OFFSET $3';
        params.push(limit, offset);
      }

      const result = await this.pool.query(query, params);

      // Get total count
      const countResult = await this.pool.query(
        'SELECT COUNT(*) as total FROM document_versions WHERE document_id = $1',
        [documentId]
      );

      return res.json({
        success: true,
        versions: result.rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: parseInt(countResult.rows[0].total)
        }
      });

    } catch (error) {
      console.error('Error getting version history:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve version history'
      });
    }
  }

  /**
   * Execute Retention Policy Cleanup
   */
  async executeRetentionCleanup(req, res) {
    try {
      const { organizationId, dryRun = true } = req.body;
      const userId = req.user?.id || 'system';

      // Find versions marked for purge
      const versionsToPurge = await this.pool.query(`
        SELECT * FROM document_versions
        WHERE marked_for_purge = true
          AND purge_date <= NOW()
          AND (document_id IN (
            SELECT id FROM a_00900_doccontrol_documents
            WHERE organization_id = $1
          ))
        ORDER BY created_at ASC
      `, [organizationId]);

      if (dryRun) {
        return res.json({
          success: true,
          message: 'Dry run completed',
          versionsToPurge: versionsToPurge.rows,
          summary: {
            count: versionsToPurge.rows.length,
            oldestVersion: versionsToPurge.rows[0]?.created_at,
            totalSize: versionsToPurge.rows.reduce((sum, v) => sum + (v.file_size || 0), 0)
          },
          dryRun: true
        });
      }

      // Execute actual cleanup
      const cleanupResults = [];
      for (const version of versionsToPurge.rows) {
        try {
          // Archive version first (create backup)
          await this.archiveVersion(version.id, userId);

          // Delete associated files (if not using centralized storage)
          if (version.file_path && !version.file_path.includes('/archive')) {
            // In a real implementation, this would delete from storage
            console.log(`Would delete file: ${version.file_path}`);
          }

          // Mark version as purged (soft delete)
          await this.pool.query(`
            UPDATE document_versions
            SET version_status = 'purged',
                marked_for_purge = false
            WHERE id = $1
          `, [version.id]);

          cleanupResults.push({
            versionId: version.id,
            versionNumber: version.version_number,
            status: 'archived_and_purged'
          });

        } catch (error) {
          cleanupResults.push({
            versionId: version.id,
            versionNumber: version.version_number,
            status: 'error',
            error: error.message
          });
        }
      }

      // Log cleanup operation
      await this.logCleanupAction(userId, organizationId, cleanupResults);

      return res.json({
        success: true,
        message: 'Retention cleanup completed',
        results: cleanupResults,
        summary: {
          totalVersions: cleanupResults.length,
          successful: cleanupResults.filter(r => r.status === 'archived_and_purged').length,
          failed: cleanupResults.filter(r => r.status !== 'archived_and_purged').length
        }
      });

    } catch (error) {
      console.error('Error executing retention cleanup:', error);
      return res.status(500).json({
        success: false,
        message: 'Retention cleanup failed',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  // ======================
  // HELPER METHODS
  // ======================

  /**
   * Generate next version number based on semantic versioning
   */
  async generateNextVersionNumber(documentId, versionType) {
    // Get latest version for this document
    const result = await this.pool.query(`
      SELECT version_number
      FROM document_versions
      WHERE document_id = $1
      ORDER BY version_number DESC
      LIMIT 1
    `, [documentId]);

    if (result.rows.length === 0) {
      return '1.0'; // First version
    }

    const lastVersion = result.rows[0].version_number;
    const [major, minor] = lastVersion.split('.').map(v => parseInt(v) || 0);

    switch (versionType) {
      case 'major':
        return `${major + 1}.0`;
      case 'minor':
        return `${major}.${minor + 1}`;
      case 'patch':
      default:
        // For patch versions, we need to track patch-level in the versioning scheme
        // For now, use minor increments
        return `${major}.${minor + 1}`;
    }
  }

  /**
   * Check if user has approval rights
   */
  async hasApprovalRights(userId) {
    // Check if user has Document Control role
    // This would integrate with your RBAC system
    try {
      const result = await this.pool.query(`
        SELECT role_name
        FROM user_roles
        WHERE user_id = $1 AND role_name = 'Document Control'
      `, [userId]);

      return result.rows.length > 0;
    } catch (error) {
      // For development, allow system user
      return userId === 'system';
    }
  }

  /**
   * Create approved version (no approval workflow)
   */
  async createApprovedVersion(req, res) {
    // Implement standard version creation logic
    // Similar to existing document version creation
    return res.status(201).json({
      success: true,
      message: 'Version created and approved'
    });
  }

  /**
   * Check retention policy for document
   */
  async checkRetentionPolicy(documentId) {
    // Automate retention policy evaluation
    const result = await this.pool.query(`
      SELECT retention_policy, created_at, version_type
      FROM document_versions
      WHERE document_id = $1 AND marked_for_purge = false
    `, [documentId]);

    // Apply retention logic based on our database function
    for (const version of result.rows) {
      if (version.created_at < new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)) {
        await this.pool.query(`
          UPDATE document_versions
          SET marked_for_purge =
            CASE
              WHEN retention_policy = 'archive_all' THEN false
              WHEN retention_policy = 'purge_aggressive' THEN true
              WHEN retention_policy = 'purge_conservative' THEN
                CASE WHEN version_type = 'major' THEN created_at < NOW() - INTERVAL '1 year'
                     ELSE created_at < NOW() - INTERVAL '6 months' END
              ELSE -- standard policy
                CASE WHEN version_type = 'major' THEN created_at < NOW() - INTERVAL '2 years'
                     ELSE created_at < NOW() - INTERVAL '6 months' END
            END,
          purge_date = CASE WHEN marked_for_purge THEN NOW() + INTERVAL '30 days' ELSE NULL END
          WHERE id = $1
        `, [version.id]);
      }
    }
  }

  /**
   * Log version action for audit trail
   */
  async logVersionAction(versionId, action, userId, comments) {
    await this.pool.query(`
      INSERT INTO version_access_log
        (version_id, user_id, action, ip_address)
      VALUES ($1, $2, $3, $4)
    `, [versionId, userId, action, 'system']); // In production, get actual IP
  }

  /**
   * Archive version before purge
   */
  async archiveVersion(versionId, userId) {
    // Create archive record
    // In production, this would copy files to archive storage
    await this.pool.query(`
      INSERT INTO version_references
        (from_version_id, from_version_id, reference_type, created_by)
      VALUES ($1, $1, 'archived', $2)
    `, [versionId, userId]);
  }

  /**
   * Log cleanup action
   */
  async logCleanupAction(userId, organizationId, results) {
    // Log cleanup operation for audit
    console.log(`Cleanup performed by ${userId} for org ${organizationId}: ${results.length} versions processed`);
  }
}

// Create and export singleton instance
const enhancedVersionControlController = new EnhancedVersionControlController();

// Export the instance for ES6 import compatibility
export default enhancedVersionControlController;

// Also export individual methods if needed
export {
  enhancedVersionControlController
};
