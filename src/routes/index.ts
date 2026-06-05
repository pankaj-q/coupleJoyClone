import { Router } from 'express';
import authRoutes from './auth.routes';
import coupleRoutes from './couple.routes';
import postRoutes from './post.routes';
import messageRoutes from './message.routes';
import eventRoutes from './event.routes';
import questionRoutes from './question.routes';
import ideaRoutes from './idea.routes';
import memoryRoutes from './memory.routes';
import widgetRoutes from './widget.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/couple', coupleRoutes);
router.use('/posts', postRoutes);
router.use('/messages', messageRoutes);
router.use('/events', eventRoutes);
router.use('/questions', questionRoutes);
router.use('/ideas', ideaRoutes);
router.use('/memories', memoryRoutes);
router.use('/widget', widgetRoutes);

export default router;
