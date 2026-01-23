import { Request, Response } from 'express';
import { GeneratorService } from '../services/generator.service';
import { logger } from '../utils/logger';

export class ViewController {
    static async landing(req: Request, res: Response) {
        try {
            const templates = await GeneratorService.listTemplates();
            res.render('home', {
                title: 'DocsVerse - Startup Document Generator',
                templates
            });
        } catch (e) {
            logger.error(e);
            res.render('home', {
                title: 'DocsVerse - Startup Document Generator',
                templates: [] // Fallback
            });
        }
    }

    static async listTemplates(req: Request, res: Response) {
        try {
            const templates = await GeneratorService.listTemplates();
            res.render('templates/list', {
                templates: templates.map(t => ({ ...t, categoryDisplay: t.category })),
                title: 'Browse Templates'
            });
        } catch (e) {
            res.status(500).send('Error loading templates');
        }
    }

    static async generatorPage(req: Request, res: Response) {
        try {
            const template = await GeneratorService.getTemplate(req.params.slug);
            if (!template) return res.status(404).send('Template not found');

            res.render('templates/generator', {
                template,
                schema: JSON.parse(template.schemaJson),
                title: `Generate ${template.title}`
            });
        } catch (e) {
            res.status(500).send('Error loading generator');
        }
    }

    static async sharePage(req: Request, res: Response) {
        try {
            const doc = await GeneratorService.getDocumentByToken(req.params.token);
            if (!doc) return res.status(404).send('Document not found');

            res.render('templates/share', {
                doc,
                title: 'Your Document is Ready'
            });
        } catch (e) {
            res.status(500).send('Error loading share page');
        }
    }
}
