import { Router } from 'express';
import authRoutes from './modules/auth/auth.routes.js';
import categoryRoutes from './modules/categories/categories.routes.js';
import productRoutes from './modules/products/products.routes.js';
import customerRoutes from './modules/customers/customers.routes.js';
import orderRoutes from './modules/orders/orders.routes.js';
import reportRoutes from './modules/reports/reports.routes.js';
import testimonialRoutes from './modules/testimonials/testimonials.routes.js';
import chatRoutes from './modules/chat/chat.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/categories', categoryRoutes);
router.use('/products', productRoutes);
router.use('/customers', customerRoutes);
router.use('/orders', orderRoutes);
router.use('/reports', reportRoutes);
router.use('/testimonials', testimonialRoutes);
router.use('/chat', chatRoutes);

export default router;
