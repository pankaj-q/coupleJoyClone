import { Router } from 'express';
import { eventController } from '../controllers/event.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', (req, res, next) => eventController.list(req, res, next));
router.post('/', (req, res, next) => eventController.create(req, res, next));
router.get('/:id', (req, res, next) => eventController.getById(req, res, next));
router.put('/:id', (req, res, next) => eventController.update(req, res, next));
router.delete('/:id', (req, res, next) => eventController.delete(req, res, next));

export default router;
