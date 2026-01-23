import { chromium } from 'playwright';
import Handlebars from 'handlebars';
import path from 'path';
import fs from 'fs/promises';
import { config } from '../config';
import { logger } from '../utils/logger';
import { formatCurrency } from '../utils/helpers';

// Register Handlebars helpers
Handlebars.registerHelper('formatCurrency', formatCurrency);
Handlebars.registerHelper('formatDate', (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-IN', {
        day: 'numeric', month: 'long', year: 'numeric'
    });
});

export class PdfService {
    /**
     * Generates a PDF from an HTML template and data
     */
    static async generate(templateHtml: string, data: any, filename: string): Promise<string> {
        logger.info(`Starting PDF generation for ${filename}`);

        try {
            // 1. Compile Template
            const template = Handlebars.compile(templateHtml);
            const htmlContent = template(data);

            // Wrapper HTML for styling (A4 size, fonts)
            const fullHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');
            body { font-family: 'Inter', sans-serif; font-size: 12px; line-height: 1.5; color: #111; margin: 0; padding: 0; }
            .page-container { padding: 40px 50px; }
            h1 { font-size: 24px; text-align: center; margin-bottom: 30px; text-transform: uppercase; }
            h2 { font-size: 16px; margin-top: 20px; border-bottom: 1px solid #eee; padding-bottom: 5px; }
            p { margin-bottom: 12px; text-align: justify; }
            .footer { position: fixed; bottom: 20px; left: 0; right: 0; text-align: center; font-size: 10px; color: #888; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f9f9f9; }
          </style>
        </head>
        <body>
          <div class="page-container">
            ${htmlContent}
          </div>
          <div class="footer">Generated via DocsVerse</div>
        </body>
        </html>
      `;

            // 2. Launch Browser
            const browser = await chromium.launch({ headless: true });
            const context = await browser.newContext();
            const page = await context.newPage();

            // 3. Render PDF
            await page.setContent(fullHtml, { waitUntil: 'load' });

            const outputDir = path.resolve(config.rootDir, config.uploadDir);

            // Ensure dir exists
            await fs.mkdir(outputDir, { recursive: true });

            const filePath = path.join(outputDir, `${filename}.pdf`);

            await page.pdf({
                path: filePath,
                format: 'A4',
                margin: { top: '20px', bottom: '20px', left: '20px', right: '20px' },
                printBackground: true
            });

            await browser.close();
            logger.info(`PDF generated successfully at ${filePath}`);

            // Return relative path for storage
            return `${filename}.pdf`;

        } catch (error) {
            logger.error('PDF Generation failed', error);
            throw new Error('Failed to generate PDF');
        }
    }
}
