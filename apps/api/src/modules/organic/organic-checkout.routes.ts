import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Domain } from '@bijjam/core';
import { authMiddleware } from '../../middleware/auth';
import { AppError } from '../../middleware/error-handler';
import * as checkoutService from './organic-checkout.service';

const checkoutSchema = z.object({
  shippingAddressId: z.string().min(1),
  couponCode: z.string().min(1).optional(),
});

export const organicCheckoutRouter = Router();
organicCheckoutRouter.use(authMiddleware);
organicCheckoutRouter.use((req: Request, _res: Response, next: NextFunction) => {
  if (req.storeDomain !== Domain.ORGANIC) {
    return next(new AppError('Organic checkout is only available on ORGANIC domain', 403));
  }
  next();
});

organicCheckoutRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const orders = await checkoutService.listOrganicOrders(req.user!.userId);
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

organicCheckoutRouter.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = checkoutSchema.parse(req.body);
    const order = await checkoutService.checkoutOrganicCart(req.user!.userId, input);
    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
});
