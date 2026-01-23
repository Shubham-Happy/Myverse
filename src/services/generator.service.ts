import { prisma } from '../lib/prisma';
import { PdfService } from './pdf.service';
import { generateToken } from '../utils/helpers';
import { logger } from '../utils/logger';

export class GeneratorService {

    static async listTemplates() {
        return prisma.documentTemplate.findMany({
            where: { isActive: true },
            select: {
                id: true,
                slug: true,
                title: true,
                description: true,
                category: true,
                riskLevel: true,
                schemaJson: true, // Only needed for form rendering
            }
        });
    }

    static async getTemplate(slug: string) {
        return prisma.documentTemplate.findUnique({
            where: { slug, isActive: true }
        });
    }

    static async createDocument(slug: string, inputData: any) {
        const template = await this.getTemplate(slug);
        if (!template) throw new Error('Template not found');

        const shareToken = generateToken();

        // 1. Create DB Record (Pending)
        const doc = await prisma.generatedDocument.create({
            data: {
                templateId: template.id,
                inputDataJson: JSON.stringify(inputData),
                shareToken,
                status: 'GENERATED'
            }
        });

        try {
            // 2. Generate PDF
            const filename = `${slug}-${doc.shareToken}`; // Secure filename
            const pdfPath = await PdfService.generate(template.templateHtml, inputData, filename);

            // 3. Update DB
            return await prisma.generatedDocument.update({
                where: { id: doc.id },
                data: { pdfPath, status: 'GENERATED' }
            });

        } catch (error) {
            await prisma.generatedDocument.update({
                where: { id: doc.id },
                data: { status: 'FAILED', errorMessage: 'PDF Generation failed' }
            });
            throw error;
        }
    }

    static async getDocumentByToken(token: string) {
        return prisma.generatedDocument.findUnique({
            where: { shareToken: token },
            include: { template: true }
        });
    }
}
