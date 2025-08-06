// Hybrid Email Service - Database + Storage Buckets
// Implements smart content storage based on size thresholds

import { getSupabase } from '../common/js/auth/00175-supabase-client.js';

let supabasePromise = getSupabase();

class HybridEmailService {
  constructor() {
    // Size thresholds for hybrid storage
    this.htmlSizeThreshold = 100 * 1024; // 100KB
    this.textSizeThreshold = 50 * 1024;  // 50KB
    this.maxAttachmentSize = 50 * 1024 * 1024; // 50MB
    
    // Storage buckets
    this.buckets = {
      attachments: 'email-attachments',
      content: 'email-content',
      exports: 'email-exports'
    };
  }

  // =====================================================
  // EMAIL CONTENT MANAGEMENT
  // =====================================================

  /**
   * Store email content using hybrid approach
   * Small content goes to database, large content goes to storage buckets
   */
  async storeEmailContent(email) {
    try {
      const supabase = await supabasePromise;
      const result = {
        body_text: null,
        body_html: null,
        content_references: []
      };

      // Handle text content
      if (email.body_text) {
        if (email.body_text.length < this.textSizeThreshold) {
          // Store small text content inline in database
          result.body_text = email.body_text;
        } else {
          // Store large text content in bucket
          const path = this.generateContentStoragePath(email.user_id, email.id, 'text');
          const { error: uploadError } = await supabase.storage
            .from(this.buckets.content)
            .upload(path, new Blob([email.body_text], { type: 'text/plain' }));

          if (uploadError) throw uploadError;

          // Store reference in email_content_storage table
          const { error: dbError } = await supabase
            .from('email_content_storage')
            .insert({
              email_id: email.id,
              user_id: email.user_id,
              content_type: 'text',
              original_size: email.body_text.length,
              storage_bucket: this.buckets.content,
              storage_path: path,
              encoding: 'utf-8'
            });

          if (dbError) throw dbError;
          result.content_references.push({ type: 'text', storage_path: path });
        }
      }

      // Handle HTML content
      if (email.body_html) {
        if (email.body_html.length < this.htmlSizeThreshold) {
          // Store small HTML content inline in database
          result.body_html = email.body_html;
        } else {
          // Store large HTML content in bucket
          const path = this.generateContentStoragePath(email.user_id, email.id, 'html');
          const { error: uploadError } = await supabase.storage
            .from(this.buckets.content)
            .upload(path, new Blob([email.body_html], { type: 'text/html' }));

          if (uploadError) throw uploadError;

          // Store reference in email_content_storage table
          const { error: dbError } = await supabase
            .from('email_content_storage')
            .insert({
              email_id: email.id,
              user_id: email.user_id,
              content_type: 'html',
              original_size: email.body_html.length,
              storage_bucket: this.buckets.content,
              storage_path: path,
              encoding: 'utf-8'
            });

          if (dbError) throw dbError;
          result.content_references.push({ type: 'html', storage_path: path });
        }
      }

      return result;
    } catch (error) {
      console.error('Error storing email content:', error);
      throw error;
    }
  }

  /**
   * Retrieve email content from hybrid storage
   */
  async getEmailContent(emailId, userId) {
    try {
      const supabase = await supabasePromise;
      // Get email from database
      const { data: email, error: emailError } = await supabase
        .from('emails')
        .select('*')
        .eq('id', emailId)
        .eq('user_id', userId)
        .single();

      if (emailError) throw emailError;

      // Check for content stored in buckets
      const { data: contentRefs, error: refsError } = await supabase
        .from('email_content_storage')
        .select('*')
        .eq('email_id', emailId)
        .eq('user_id', userId);

      if (refsError) throw refsError;

      // Retrieve content from buckets if needed
      for (const ref of contentRefs) {
        const { data: content, error: downloadError } = await supabase.storage
          .from(ref.storage_bucket)
          .download(ref.storage_path);

        if (downloadError) throw downloadError;

        const contentText = await content.text();
        
        if (ref.content_type === 'text') {
          email.body_text = contentText;
        } else if (ref.content_type === 'html') {
          email.body_html = contentText;
        }

        // Update access tracking
        await supabase
          .from('email_content_storage')
          .update({
            access_count: ref.access_count + 1,
            last_accessed_at: new Date().toISOString()
          })
          .eq('id', ref.id);
      }

      return email;
    } catch (error) {
      console.error('Error retrieving email content:', error);
      throw error;
    }
  }

  // =====================================================
  // ATTACHMENT MANAGEMENT
  // =====================================================

  /**
   * Upload email attachment to storage bucket
   */
  async uploadAttachment(emailId, file, userId) {
    try {
      const supabase = await supabasePromise;
      // Validate file size
      if (file.size > this.maxAttachmentSize) {
        throw new Error(`File too large. Maximum size is ${this.maxAttachmentSize / 1024 / 1024}MB`);
      }

      // Generate storage path
      const path = await this.generateAttachmentStoragePath(userId, emailId, file.name);

      // Upload to storage bucket
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from(this.buckets.attachments)
        .upload(path, file);

      if (uploadError) throw uploadError;

      // Store metadata in database
      const { data: attachment, error: dbError } = await supabase
        .from('email_attachments')
        .insert({
          email_id: emailId,
          user_id: userId,
          filename: file.name,
          content_type: file.type,
          file_size: file.size,
          storage_bucket: this.buckets.attachments,
          storage_path: path,
          is_safe: true // Will be updated after virus scan
        })
        .select()
        .single();

      if (dbError) throw dbError;

      // Update email attachment count
      await this.updateEmailAttachmentCount(emailId);

      return attachment;
    } catch (error) {
      console.error('Error uploading attachment:', error);
      throw error;
    }
  }

  /**
   * Download email attachment from storage bucket
   */
  async downloadAttachment(attachmentId, userId) {
    try {
      const supabase = await supabasePromise;
      // Get attachment metadata
      const { data: attachment, error: metaError } = await supabase
        .from('email_attachments')
        .select('*')
        .eq('id', attachmentId)
        .eq('user_id', userId)
        .single();

      if (metaError) throw metaError;

      // Download from storage bucket
      const { data: file, error: downloadError } = await supabase.storage
        .from(attachment.storage_bucket)
        .download(attachment.storage_path);

      if (downloadError) throw downloadError;

      // Update download tracking
      await supabase
        .from('email_attachments')
        .update({
          download_count: attachment.download_count + 1,
          last_downloaded_at: new Date().toISOString()
        })
        .eq('id', attachmentId);

      return {
        file,
        filename: attachment.filename,
        contentType: attachment.content_type,
        size: attachment.file_size
      };
    } catch (error) {
      console.error('Error downloading attachment:', error);
      throw error;
    }
  }

  /**
   * Delete email attachment from storage bucket
   */
  async deleteAttachment(attachmentId, userId) {
    try {
      const supabase = await supabasePromise;
      // Get attachment metadata
      const { data: attachment, error: metaError } = await supabase
        .from('email_attachments')
        .select('*')
        .eq('id', attachmentId)
        .eq('user_id', userId)
        .single();

      if (metaError) throw metaError;

      // Delete from storage bucket
      const { error: deleteError } = await supabase.storage
        .from(attachment.storage_bucket)
        .remove([attachment.storage_path]);

      if (deleteError) throw deleteError;

      // Delete metadata from database
      const { error: dbError } = await supabase
        .from('email_attachments')
        .delete()
        .eq('id', attachmentId);

      if (dbError) throw dbError;

      // Update email attachment count
      await this.updateEmailAttachmentCount(attachment.email_id);

      return true;
    } catch (error) {
      console.error('Error deleting attachment:', error);
      throw error;
    }
  }

  // =====================================================
  // EMAIL OPERATIONS
  // =====================================================

  /**
   * Create new email with hybrid storage
   */
  async createEmail(emailData) {
    try {
      const supabase = await supabasePromise;
      // First create the email record
      const { data: email, error: emailError } = await supabase
        .from('emails')
        .insert({
          user_id: emailData.user_id,
          account_id: emailData.account_id,
          thread_id: emailData.thread_id,
          message_id: emailData.message_id,
          subject: emailData.subject,
          sender_email: emailData.sender_email,
          sender_name: emailData.sender_name,
          recipient_email: emailData.recipient_email,
          recipient_name: emailData.recipient_name,
          cc_emails: emailData.cc_emails || [],
          bcc_emails: emailData.bcc_emails || [],
          sent_date: emailData.sent_date,
          is_read: emailData.is_read || false,
          priority: emailData.priority || 'normal',
          snippet: emailData.snippet
        })
        .select()
        .single();

      if (emailError) throw emailError;

      // Store content using hybrid approach
      const contentResult = await this.storeEmailContent({
        ...emailData,
        id: email.id
      });

      // Update email with inline content
      if (contentResult.body_text || contentResult.body_html) {
        const { error: updateError } = await supabase
          .from('emails')
          .update({
            body_text: contentResult.body_text,
            body_html: contentResult.body_html
          })
          .eq('id', email.id);

        if (updateError) throw updateError;
      }

      return email;
    } catch (error) {
      console.error('Error creating email:', error);
      throw error;
    }
  }

  /**
   * Send email by creating a record and marking it as sent
   */
  async sendEmail(emailData) {
    try {
      // TODO: Implement the actual email sending logic here.
      // This could be an API call to a backend service that uses an email
      // service like SendGrid, AWS SES, or Nodemailer.
      //
      // Example:
      // await fetch('/api/send-email', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(emailData),
      // });

      const emailToSend = {
        ...emailData,
        is_sent: true,
        is_read: true, // Mark as read for the sender
        sent_date: new Date().toISOString()
      };
      
      // Use createEmail to store the email in the database
      const sentEmail = await this.createEmail(emailToSend);
      
      console.log('Email sent and stored successfully:', sentEmail);
      return sentEmail;
    } catch (error) {
      console.error('Error sending email:', error);
      throw error;
    }
  }

  /**
   * Get emails with pagination and filtering
   */
  async getEmails(userId, options = {}) {
    try {
      const supabase = await supabasePromise;
      const {
        page = 1,
        pageSize = 50,
        folder = 'inbox',
        search = '',
        sortBy = 'sent_date',
        sortOrder = 'desc'
      } = options;

      let query = supabase
        .from('emails')
        .select(`
          *,
          email_attachments(count),
          email_content_storage(content_type, original_size)
        `)
        .eq('user_id', userId);

      // Apply folder filters
      switch (folder) {
        case 'inbox':
          query = query.eq('is_sent', false).eq('is_archived', false).eq('is_deleted', false);
          break;
        case 'sent':
          query = query.eq('is_sent', true).eq('is_deleted', false);
          break;
        case 'archived':
          query = query.eq('is_archived', true).eq('is_deleted', false);
          break;
        case 'flagged':
          query = query.eq('is_flagged', true).eq('is_deleted', false);
          break;
        case 'drafts':
          query = query.eq('is_draft', true).eq('is_deleted', false);
          break;
        default:
          query = query.eq('is_deleted', false);
      }

      // Apply search
      if (search) {
        query = query.textSearch('search_vector', search);
      }

      // Apply sorting
      query = query.order(sortBy, { ascending: sortOrder === 'asc' });

      // Apply pagination
      const offset = (page - 1) * pageSize;
      query = query.range(offset, offset + pageSize - 1);

      const { data: emails, error } = await query;

      if (error) throw error;

      return emails;
    } catch (error) {
      console.error('Error getting emails:', error);
      throw error;
    }
  }

  // =====================================================
  // STORAGE UTILITIES
  // =====================================================

  /**
   * Generate storage path for attachments
   */
  async generateAttachmentStoragePath(userId, emailId, filename) {
    const supabase = await supabasePromise;
    const { data, error } = await supabase.rpc('generate_attachment_storage_path', {
      user_id_param: userId,
      email_id_param: emailId,
      filename_param: filename
    });

    if (error) throw error;
    return data;
  }

  /**
   * Generate storage path for email content
   */
  generateContentStoragePath(userId, emailId, contentType) {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    
    const extension = contentType === 'html' ? '.html' : '.txt';
    return `${userId}/${year}/${month}/${emailId}-${contentType}${extension}`;
  }

  /**
   * Update email attachment count
   */
  async updateEmailAttachmentCount(emailId) {
    try {
      const supabase = await supabasePromise;
      const { data: count, error: countError } = await supabase
        .from('email_attachments')
        .select('id', { count: 'exact' })
        .eq('email_id', emailId);

      if (countError) throw countError;

      const { error: updateError } = await supabase
        .from('emails')
        .update({
          attachment_count: count.length,
          has_attachments: count.length > 0
        })
        .eq('id', emailId);

      if (updateError) throw updateError;
    } catch (error) {
      console.error('Error updating attachment count:', error);
      throw error;
    }
  }

  // =====================================================
  // STORAGE ANALYTICS
  // =====================================================

  /**
   * Get user storage usage statistics
   */
  async getStorageUsage(userId) {
    try {
      const supabase = await supabasePromise;
      const { data: stats, error } = await supabase.rpc('get_user_storage_usage', {
        user_id_param: userId
      });

      if (error) throw error;
      return stats;
    } catch (error) {
      console.error('Error getting storage usage:', error);
      throw error;
    }
  }

  /**
   * Get storage breakdown by content type
   */
  async getStorageBreakdown(userId) {
    try {
      const supabase = await supabasePromise;
      // Get attachment storage
      const { data: attachments, error: attachError } = await supabase
        .from('email_attachments')
        .select('content_type, file_size')
        .eq('user_id', userId);

      if (attachError) throw attachError;

      // Get content storage
      const { data: content, error: contentError } = await supabase
        .from('email_content_storage')
        .select('content_type, original_size')
        .eq('user_id', userId);

      if (contentError) throw contentError;

      // Calculate breakdown
      const breakdown = {
        attachments: {},
        content: {},
        total: 0
      };

      // Process attachments
      attachments.forEach(att => {
        const type = att.content_type || 'unknown';
        breakdown.attachments[type] = (breakdown.attachments[type] || 0) + att.file_size;
        breakdown.total += att.file_size;
      });

      // Process content
      content.forEach(cont => {
        breakdown.content[cont.content_type] = (breakdown.content[cont.content_type] || 0) + cont.original_size;
        breakdown.total += cont.original_size;
      });

      return breakdown;
    } catch (error) {
      console.error('Error getting storage breakdown:', error);
      throw error;
    }
  }

  // =====================================================
  // CLEANUP OPERATIONS
  // =====================================================

  /**
   * Clean up orphaned storage objects
   */
  async cleanupOrphanedStorage(userId) {
    try {
      const supabase = await supabasePromise;
      // This would typically be run as a background job
      const { data, error } = await supabase.rpc('cleanup_orphaned_storage_objects');
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error cleaning up orphaned storage:', error);
      throw error;
    }
  }

  /**
   * Archive old attachments
   */
  async archiveOldAttachments(daysOld = 365) {
    try {
      const supabase = await supabasePromise;
      const { data, error } = await supabase.rpc('archive_old_attachments', {
        days_old: daysOld
      });
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error archiving old attachments:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const hybridEmailService = new HybridEmailService();
export default hybridEmailService;
