const puppeteer = require('puppeteer');
const path = require('path');

/**
 * Converts an HTML string to a PDF file.
 * @param {string} htmlString - The HTML string to convert.
 * @param {string} outputPath - The path to save the PDF file.
 */
async function convertHTMLToPDF(htmlString, outputPath) {
  try {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();

    await page.setContent(htmlString);

    // Generate PDF
    await page.pdf({
      path: outputPath,
      format: 'A4',
      margin: {
        top: '20px',
        right: '20px',
        bottom: '20px',
        left: '20px'
      }
    });

    await browser.close();
    console.log('PDF generated successfully');
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
}

// Export the function
module.exports = { convertHTMLToPDF };