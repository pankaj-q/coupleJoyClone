import { Router } from 'express';
import { memoryController } from '../controllers/memory.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', (req, res, next) => memoryController.list(req, res, next));
router.post('/', (req, res, next) => memoryController.create(req, res, next));
router.get('/random', (req, res, next) => memoryController.random(req, res, next));
router.get('/:id', (req, res, next) => memoryController.getById(req, res, next));
router.delete('/:id', (req, res, next) => memoryController.delete(req, res, next));

export default router;
