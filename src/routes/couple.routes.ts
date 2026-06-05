import { Router } from 'express';
import { coupleController } from '../controllers/couple.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/create', (req, res, next) => coupleController.create(req, res, next));
router.post('/join', (req, res, next) => coupleController.join(req, res, next));
router.get('/', (req, res, next) => coupleController.get(req, res, next));
router.put('/', (req, res, next) => coupleController.update(req, res, next));
router.delete('/', (req, res, next) => coupleController.end(req, res, next));
router.get('/partner', (req, res, next) => coupleController.partner(req, res, next));

export default router;
