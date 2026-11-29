import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Role } from '@bijjam/db';
import { Domain } from '@bijjam/core';
import { authMiddleware, authorize } from '../../middleware/auth';
import { AppError } from '../../middleware/error-handler';
import * as ecoCatalogService from './eco-catalog.service';

const stockStatusSchema = z.object({
  stockStatus: z.enum(['IN_STOCK', 'PRE_LAUNCH', 'OUT_OF_STOCK']),
});

const addBatchSchema = z.object({
  batchNumber: z.string().min(2),
  mfdDate: z.string().min(4),
  expiryDate: z.string().min(4),
  stockQuantity: z.number().int().positive(),
});

export const ecoCatalogRouter = Router();

ecoCatalogRouter.use((req: Request, _res: Response, next: NextFunction) => {
  if (req.storeDomain !== Domain.ECOPLANTIX) {
    return next(
      new AppError('Ecoplantix catalog is only available on ECOPLANTIX domain', 403)
    );
  }
  next();
});

ecoCatalogRouter.get('/medicines', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const rxParam = req.query.requiresPrescription;
    const requiresPrescription =
      rxParam === 'true' ? true : rxParam === 'false' ? false : undefined;
    const medicines = await ecoCatalogService.listMedicines({ requiresPrescription });
    res.json({ medicines });
  } catch (err) {
    next(err);
  }
});

ecoCatalogRouter.get('/medicines/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const medicine = await ecoCatalogService.getMedicineById(req.params.id);
    res.json({ medicine });
  } catch (err) {
    next(err);
  }
});

ecoCatalogRouter.patch(
  '/medicines/:id/stock-status',
  authMiddleware,
  authorize(Role.ADMIN),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { stockStatus } = stockStatusSchema.parse(req.body);
      const medicine = await ecoCatalogService.updateMedicineStockStatus(
        req.params.id,
        stockStatus
      );
      res.json({ medicine });
    } catch (err) {
      next(err);
    }
  }
);

ecoCatalogRouter.post(
  '/medicines/:id/batches',
  authMiddleware,
  authorize(Role.ADMIN),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const input = addBatchSchema.parse(req.body);
      const batch = await ecoCatalogService.addMedicineBatch(req.params.id, input);
      res.status(201).json({ batch });
    } catch (err) {
      next(err);
    }
  }
);
