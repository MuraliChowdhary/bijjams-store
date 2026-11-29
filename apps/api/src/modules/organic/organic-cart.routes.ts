import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Domain } from '@bijjam/core';
import { authMiddleware } from '../../middleware/auth';
import { AppError } from '../../middleware/error-handler';
import * as cartService from './organic-cart.service';

const upsertItemSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.number().int().min(0),
});

export const organicCartRouter = Router();
organicCartRouter.use(authMiddleware);
organicCartRouter.use((req: Request, _res: Response, next: NextFunction) => {
  if (req.storeDomain !== Domain.ORGANIC) {
    return next(new AppError('Organic cart is only available on ORGANIC domain', 403));
  }
  next();
});

organicCartRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const cart = await cartService.getOrganicCartSummary(req.user!.userId);
    res.json(cart);
  } catch (err) {
    next(err);
  }
});

organicCartRouter.post('/items', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { variantId, quantity } = upsertItemSchema.parse(req.body);
    const cart = await cartService.upsertCartItem(req.user!.userId, variantId, quantity);
    res.json(cart);
  } catch (err) {
    next(err);
  }
});

organicCartRouter.delete('/items/:variantId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const cart = await cartService.removeCartItem(req.user!.userId, req.params.variantId);
    res.json(cart);
  } catch (err) {
    next(err);
  }
});
