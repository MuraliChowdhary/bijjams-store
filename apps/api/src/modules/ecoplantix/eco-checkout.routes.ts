import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Domain } from '@bijjam/core';
import { authMiddleware } from '../../middleware/auth';
import { AppError } from '../../middleware/error-handler';
import * as ecoCheckoutService from './eco-checkout.service';

const ecoCheckoutSchema = z.object({
  shippingAddressId: z.string().min(1),
  prescriptionId: z.string().min(1).optional(),
  items: z
    .array(
      z.object({
        medicineId: z.string().min(1),
        quantity: z.number().int().positive(),
      })
    )
    .min(1),
});

export const ecoCheckoutRouter = Router();
ecoCheckoutRouter.use(authMiddleware);
ecoCheckoutRouter.use((req: Request, _res: Response, next: NextFunction) => {
  if (req.storeDomain !== Domain.ECOPLANTIX) {
    return next(
      new AppError('Ecoplantix checkout is only available on ECOPLANTIX domain', 403)
    );
  }
  next();
});

ecoCheckoutRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const orders = await ecoCheckoutService.listEcoplantixOrders(req.user!.userId);
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

ecoCheckoutRouter.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = ecoCheckoutSchema.parse(req.body);
    const order = await ecoCheckoutService.checkoutEcoplantixOrder(req.user!.userId, input);
    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
});
