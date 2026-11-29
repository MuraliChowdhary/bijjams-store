import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { storeContextMiddleware } from './middleware/store-context';
import { errorHandler } from './middleware/error-handler';
import { authRouter } from './modules/shared/auth.routes';
import { addressRouter } from './modules/shared/address.routes';
import { membershipRouter } from './modules/shared/membership.routes';
import { paymentRouter } from './modules/shared/payment.routes';
import { adminOrdersRouter } from './modules/shared/admin-orders.routes';
import { favoriteRouter } from './modules/shared/favorite.routes';
import { organicCatalogRouter } from './modules/organic/organic-catalog.routes';
import { organicCartRouter } from './modules/organic/organic-cart.routes';
import { organicCheckoutRouter } from './modules/organic/organic-checkout.routes';
import { ecoCatalogRouter } from './modules/ecoplantix/eco-catalog.routes';
import { prescriptionRouter } from './modules/ecoplantix/prescription.routes';
import { ecoCheckoutRouter } from './modules/ecoplantix/eco-checkout.routes';

export const createApp = () => {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json());
  app.use(storeContextMiddleware);

  app.get('/health', (req, res) => {
    res.json({
      status: 'ok',
      domain: req.storeDomain,
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/addresses', addressRouter);
  app.use('/api/memberships', membershipRouter);
  app.use('/api/payments', paymentRouter);
  app.use('/api/admin/orders', adminOrdersRouter);
  app.use('/api/favorites', favoriteRouter);

  app.use('/api/organic', organicCatalogRouter);
  app.use('/api/organic/cart', organicCartRouter);
  app.use('/api/organic/checkout', organicCheckoutRouter);

  app.use('/api/ecoplantix', ecoCatalogRouter);
  app.use('/api/ecoplantix/prescriptions', prescriptionRouter);
  app.use('/api/ecoplantix/checkout', ecoCheckoutRouter);

  app.use(errorHandler);

  return app;
};
