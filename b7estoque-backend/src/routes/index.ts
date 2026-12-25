import { Router, Request, Response } from 'express';
import userRoutes from './user.routes.js';
import authRoutes from './auth.routes.js';
import categoriesRoutes from './categories.routes.js';
import productsRoutes from './products.routes.js';
import movesRoutes from './moves.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/ping', (req: Request, res: Response) => {
    res.json({ pong: true });
});

router.use('/auth', authRoutes);

router.use(authMiddleware);

router.use('/users', userRoutes);
router.use('/categories', categoriesRoutes);
router.use('/products', productsRoutes);
router.use('/moves', movesRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;