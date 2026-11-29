import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Role } from '@bijjam/db';
import { authMiddleware, authorize } from '../../middleware/auth';
import { AppError } from '../../middleware/error-handler';
import * as adminOrdersService from './admin-orders.service';

const listOrdersQuerySchema = z.object({
  domain: z.enum(['ALL', 'ORGANIC', 'ECOPLANTIX']).optional(),
  status: z.string().optional(),
  orderNumber: z.string().optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
});

const updateStatusSchema = z.object({
  status: z.string().min(2),
  trackingNumber: z.string().optional(),
  courierPartner: z.string().optional(),
  dispatchNotes: z.string().optional(),
});

export const adminOrdersRouter = Router();
adminOrdersRouter.use(authMiddleware);
adminOrdersRouter.use(authorize(Role.ADMIN, Role.OPS_MANAGER));

adminOrdersRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = listOrdersQuerySchema.parse(req.query);
    const result = await adminOrdersService.listAdminOrders(query);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

adminOrdersRouter.patch(
  '/:domain/:orderId/status',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const rawDomain = req.params.domain.toUpperCase();
      if (rawDomain !== 'ORGANIC' && rawDomain !== 'ECOPLANTIX') {
        throw new AppError('Domain must be ORGANIC or ECOPLANTIX', 400);
      }
      const input = updateStatusSchema.parse(req.body);
      const order = await adminOrdersService.updateAdminOrderStatus(
        rawDomain,
        req.params.orderId,
        input
      );
      res.json({ order });
    } catch (err) {
      next(err);
    }
  }
);
