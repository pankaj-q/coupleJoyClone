import { Router } from 'express';
import { messageController } from '../controllers/message.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', (req, res, next) => messageController.list(req, res, next));
router.post('/', (req, res, next) => messageController.send(req, res, next));
router.put('/read-all', (req, res, next) => messageController.markAllRead(req, res, next));
router.put('/:id/read', (req, res, next) => messageController.markRead(req, res, next));
router.delete('/:id', (req, res, next) => messageController.delete(req, res, next));

export default router;
