import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Role } from '@bijjam/db';
import { Domain } from '@bijjam/core';
import { authMiddleware, authorize } from '../../middleware/auth';
import { AppError } from '../../middleware/error-handler';
import * as catalogService from './organic-catalog.service';

const stockStatusSchema = z.object({
  stockStatus: z.enum(['IN_STOCK', 'PRE_LAUNCH', 'OUT_OF_STOCK']),
});

export const organicCatalogRouter = Router();

organicCatalogRouter.use((req: Request, _res: Response, next: NextFunction) => {
  if (req.storeDomain !== Domain.ORGANIC) {
    return next(new AppError('Organic catalog is only available on ORGANIC domain', 403));
  }
  next();
});

organicCatalogRouter.get('/products', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const concern = typeof req.query.concern === 'string' ? req.query.concern : undefined;
    const products = await catalogService.listOrganicProducts({ category, concern });
    res.json({ products });
  } catch (err) {
    next(err);
  }
});

organicCatalogRouter.get('/products/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const product = await catalogService.getOrganicProductById(req.params.id);
    res.json({ product });
  } catch (err) {
    next(err);
  }
});

organicCatalogRouter.patch(
  '/products/:id/stock-status',
  authMiddleware,
  authorize(Role.ADMIN),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { stockStatus } = stockStatusSchema.parse(req.body);
      const product = await catalogService.updateOrganicProductStockStatus(
        req.params.id,
        stockStatus
      );
      res.json({ product });
    } catch (err) {
      next(err);
    }
  }
);
