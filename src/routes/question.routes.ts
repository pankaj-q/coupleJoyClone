import { Router } from 'express';
import { questionController } from '../controllers/question.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/today', (req, res, next) => questionController.today(req, res, next));
router.get('/history', (req, res, next) => questionController.history(req, res, next));
router.post('/custom', (req, res, next) => questionController.custom(req, res, next));
router.post('/:id/answer', (req, res, next) => questionController.answer(req, res, next));

export default router;
