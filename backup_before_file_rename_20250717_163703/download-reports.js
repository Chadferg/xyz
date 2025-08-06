import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const downloadPath = path.join(process.env.HOME, 'Downloads');
const csvPath = path.join(__dirname, 'testing', 'Eco-FaultReports-working.csv');

// Function to sanitize filename
function sanitizeFilename(name) {
  return name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
}

async function downloadAsPDF(url, filepath) {
  let browser = null;
  try {
    browser = await puppeteer.launch({
      executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();
    
    // Set viewport and user agent
    await page.setViewport({ width: 1200, height: 800 });
    await page.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    
    // Add error handling for page requests
    page.on('error', err => {
      console.error('Page error:', err);
    });

    await page.goto(url, { 
      waitUntil: 'networkidle0',
      timeout: 60000 // 60 seconds timeout
    });

    await page.pdf({ 
      path: filepath,
      format: 'A4',
      printBackground: true
    });
  } catch (err) {
    throw err;
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

async function processCSV() {
  const csvContent = fs.readFileSync(csvPath, 'utf-8');
  const records = await new Promise((resolve, reject) => {
    parse(csvContent, {
      columns: true,
      skip_empty_lines: true
    }, (err, records) => {
      if (err) reject(err);
      else resolve(records);
    });
  });

  // Process all records
  for (let i = 0; i < records.length; i++) {
    const record = records[i];
    if (record.URL && record.NAME) {
      const url = record.URL.trim();
      if (url) {
        const filename = `${sanitizeFilename(record.NAME)}.pdf`;
        const filepath = path.join(downloadPath, filename);
        
        try {
          await downloadAsPDF(url, filepath);
          console.log(`Downloaded: ${filename}`);
        } catch (err) {
          console.error(`Error downloading ${url}: ${err.message}`);
        }
      }
    }
  }
}

processCSV().catch(console.error);
