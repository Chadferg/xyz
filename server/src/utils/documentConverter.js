/**
 * Document Conversion Utilities
 * Handles PDF and DWG file conversion to images for Vision API processing
 */

import pkg from 'pdf2pic';
const { pdf2pic } = pkg;
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

/**
 * Convert PDF file to PNG image
 * @param {string} inputPath - Path to input PDF file
 * @param {number} pageNumber - Page number to convert (default: 1)
 * @returns {Promise<string>} - Base64 encoded PNG image
 */
export async function convertPdfToPng(inputPath, pageNumber = 1) {
  try {
    console.log(`📄 [DocumentConverter] Converting PDF page ${pageNumber} to PNG: ${inputPath}`);

    // Configure pdf2pic with high quality settings
    const convert = pdf2pic.fromPath(inputPath, {
      density: 300,           // DPI for high quality
      saveFilename: `page-${pageNumber}`,
      savePath: '/tmp',       // Temp directory
      format: 'png',
      width: 2000,            // High resolution width
      height: 2000,           // High resolution height (will be scaled)
      compression: 'jpeg'     // Good compression balance
    });

    // Convert the specific page
    const result = await convert(pageNumber);

    if (!result || !result.base64) {
      throw new Error(`PDF conversion failed for page ${pageNumber}`);
    }

    console.log(`✅ [DocumentConverter] Successfully converted PDF page ${pageNumber} to PNG`);
    return result.base64;
  } catch (error) {
    console.error(`❌ [DocumentConverter] PDF conversion error:`, error);
    throw new Error(`Failed to convert PDF page ${pageNumber}: ${error.message}`);
  }
}

/**
 * Handle DWG to PNG conversion (placeholder - needs DWG library)
 * @param {string} inputPath - Path to DWG file
 * @returns {Promise<string>} - Base64 encoded PNG (placeholder)
 */
export async function convertDwgToPng(inputPath) {
  try {
    console.log(`🏗️ [DocumentConverter] DWG conversion requested: ${inputPath}`);

    // TODO: Implement DWG to PNG conversion
    // This would require a library like:
    // - ODA File Converter SDK
    // - Teigha libraries
    // - AutoCAD libraries
    // - Or a conversion service

    // For now, return a placeholder error
    throw new Error('DWG conversion not yet implemented. Please convert DWG files to PDF or PNG manually.');

  } catch (error) {
    console.error(`❌ [DocumentConverter] DWG conversion error:`, error);
    throw error;
  }
}

/**
 * Convert file to image format suitable for Vision API
 * @param {string} inputPath - Path to input file
 * @param {string} fileType - File extension/type (pdf, dwg, png, jpg, etc.)
 * @returns {Promise<string>} - Base64 encoded PNG image
 */
export async function convertFileToImage(inputPath, fileType) {
  try {
    console.log(`🔄 [DocumentConverter] Converting file: ${path.basename(inputPath)} (${fileType})`);

    const lowerType = fileType.toLowerCase();

    switch (lowerType) {
      case 'pdf':
        // Convert PDF to PNG (first page only for now)
        return await convertPdfToPng(inputPath, 1);

      case 'dwg':
        // DWG conversion (placeholder for now)
        return await convertDwgToPng(inputPath);

      case 'png':
      case 'jpg':
      case 'jpeg':
      case 'gif':
      case 'webp':
        // Already image files - just read as base64
        console.log(`🖼️ [DocumentConverter] Reading existing image: ${path.basename(inputPath)}`);
        const buffer = await fs.readFile(inputPath);
        return buffer.toString('base64');

      default:
        throw new Error(`Unsupported file type: ${fileType}. Supported: PDF, DWG, PNG, JPG, JPEG, GIF, WEBP`);
    }

  } catch (error) {
    console.error(`❌ [DocumentConverter] File conversion error:`, error);
    throw error;
  }
}

/**
 * Process temporary file upload and conversion
 * @param {Buffer} fileBuffer - File buffer data
 * @param {string} originalName - Original filename
 * @param {string} mimeType - MIME type
 * @returns {Promise<string>} - Base64 encoded PNG image
 */
export async function processUploadedFile(fileBuffer, originalName, mimeType) {
  try {
    console.log(`📁 [DocumentConverter] Processing uploaded file: ${originalName} (${mimeType})`);

    // Create temporary file path
    const tempDir = '/tmp/document-converter';
    await fs.mkdir(tempDir, { recursive: true });

    const extension = path.extname(originalName);
    const tempFilename = `temp-${crypto.randomUUID()}${extension}`;
    const tempPath = path.join(tempDir, tempFilename);

    // Write file to temp location
    await fs.writeFile(tempPath, fileBuffer);
    console.log(`💾 [DocumentConverter] Saved to temp file: ${tempPath}`);

    try {
      // Get file type from extension
      const fileType = extension.replace('.', '');

      // Convert to image
      const base64Image = await convertFileToImage(tempPath, fileType);

      // Clean up temp file
      await fs.unlink(tempPath);
      console.log(`🗑️ [DocumentConverter] Cleaned up temp file: ${tempPath}`);

      return base64Image;

    } catch (conversionError) {
      // Clean up on error
      await fs.unlink(tempPath).catch(() => {});
      throw conversionError;
    }

  } catch (error) {
    console.error(`❌ [DocumentConverter] Upload processing error:`, error);
    throw error;
  }
}
