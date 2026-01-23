import { Request, Response } from 'express';
import { GeneratorService } from '../services/generator.service';
import { generateSchema } from '../validators';
import { logger } from '../utils/logger';
import path from 'path';
import { config } from '../config';

export class ApiController {

    static async listTemplates(req: Request, res: Response) {
        try {
            const templates = await GeneratorService.listTemplates();
            // Parse schemaJson strings back to JSON objects for the API response
            const response = templates.map(t => ({
                ...t,
                schemaJson: JSON.parse(t.schemaJson)
            }));
            res.json(response);
        } catch (e: any) {
            logger.error(e);
            res.status(500).json({ error: 'Failed to fetch templates' });
        }
    }

    static async getTemplate(req: Request, res: Response) {
        try {
            const template = await GeneratorService.getTemplate(req.params.slug);
            if (!template) return res.status(404).json({ error: 'Template not found' });

            res.json({
                ...template,
                schemaJson: JSON.parse(template.schemaJson)
            });
        } catch (e: any) {
            logger.error(e);
            res.status(500).json({ error: e.message });
        }
    }

    static async generate(req: Request, res: Response) {
        // 1. Validate Input
        const result = generateSchema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({ error: 'Invalid input', details: result.error.errors });
        }

        const { templateSlug, inputData } = result.data;

        try {
            const doc = await GeneratorService.createDocument(templateSlug, inputData);

            const shareUrl = `/d/${doc.shareToken}`;
            const downloadUrl = `/download/${doc.shareToken}`;

            res.status(201).json({
                success: true,
                shareToken: doc.shareToken,
                shareUrl,
                downloadUrl
            });
        } catch (e: any) {
            logger.error('Generation failed', e);
            res.status(500).json({ error: 'Document generation failed' });
        }
    }

    static async getSharedDoc(req: Request, res: Response) {
        try {
            const doc = await GeneratorService.getDocumentByToken(req.params.token);
            if (!doc) return res.status(404).json({ error: 'Document not found' });

            res.json({
                title: doc.template.title,
                createdAt: doc.createdAt,
                downloadUrl: `/download/${doc.shareToken}`
            });
        } catch (e: any) {
            res.status(500).json({ error: e.message });
        }
    }

    static async downloadPdf(req: Request, res: Response) {
        try {
            const doc = await GeneratorService.getDocumentByToken(req.params.token);
            if (!doc || !doc.pdfPath) return res.status(404).json({ error: 'Document not found' });

            const filePath = path.resolve(config.rootDir, config.uploadDir, doc.pdfPath);
            res.download(filePath, `${doc.template.slug}-docsverse.pdf`);
        } catch (e: any) {
            logger.error(e);
            res.status(500).send('Error downloading file');
        }
    }
}
