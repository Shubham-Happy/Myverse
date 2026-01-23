import { Router } from 'express';
import { ViewController } from '../controllers/view.controller';

const router = Router();

router.get('/', ViewController.landing);
router.get('/templates', ViewController.listTemplates);
router.get('/templates/:slug', ViewController.generatorPage);
router.get('/d/:token', ViewController.sharePage);

export default router;
