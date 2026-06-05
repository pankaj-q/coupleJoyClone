import { Router } from 'express';
import { postController } from '../controllers/post.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', (req, res, next) => postController.list(req, res, next));
router.post('/', (req, res, next) => postController.create(req, res, next));
router.get('/:id', (req, res, next) => postController.getById(req, res, next));
router.delete('/:id', (req, res, next) => postController.delete(req, res, next));
router.post('/:id/reactions', (req, res, next) => postController.react(req, res, next));
router.post('/:id/comments', (req, res, next) => postController.comment(req, res, next));

export default router;
