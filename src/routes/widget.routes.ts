import { Router } from 'express';
import { widgetController } from '../controllers/widget.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/data', (req, res, next) => widgetController.getData(req, res, next));

export default router;
