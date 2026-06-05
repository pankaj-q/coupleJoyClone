import { Router } from 'express';
import { ideaController } from '../controllers/idea.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/categories', (req, res, next) => ideaController.categories(req, res, next));
router.get('/', (req, res, next) => ideaController.list(req, res, next));
router.get('/:id', (req, res, next) => ideaController.getById(req, res, next));

export default router;
