import { Router } from 'express';
import { ApiController } from '../controllers/api.controller';
import { generationLimiter } from '../middleware/security';

const router = Router();

router.get('/templates', ApiController.listTemplates);
router.get('/templates/:slug', ApiController.getTemplate);
router.post('/generate', generationLimiter, ApiController.generate);
router.get('/share/:token', ApiController.getSharedDoc);
router.get('/:token', ApiController.downloadPdf); // Mounts to /download/:token in server.ts

export default router;
