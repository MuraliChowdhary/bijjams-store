import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../../middleware/auth';
import * as addressService from './address.service';

const createAddressSchema = z.object({
  type: z.enum(['SHIPPING', 'BILLING']),
  fullName: z.string().min(2),
  phone: z.string().min(8),
  addressLine1: z.string().min(3),
  addressLine2: z.string().optional(),
  city: z.string().min(2),
  state: z.string().min(2),
  postalCode: z.string().min(4),
  country: z.string().optional(),
  isDefault: z.boolean().optional(),
});

export const addressRouter = Router();
addressRouter.use(authMiddleware);

addressRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const addresses = await addressService.listAddresses(req.user!.userId);
    res.json({ addresses });
  } catch (err) {
    next(err);
  }
});

addressRouter.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = createAddressSchema.parse(req.body);
    const address = await addressService.createAddress(req.user!.userId, input);
    res.status(201).json({ address });
  } catch (err) {
    next(err);
  }
});

addressRouter.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await addressService.deleteAddress(req.user!.userId, req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
});
