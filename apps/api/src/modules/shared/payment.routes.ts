import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../../middleware/auth';
import * as paymentService from './payment.service';

const createOrderSchema = z.object({
  orderId: z.string().min(1),
  amountPaise: z.number().int().positive(),
});

const webhookSchema = z.object({
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});

export const paymentRouter = Router();

paymentRouter.post(
  '/razorpay/order',
  authMiddleware,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const input = createOrderSchema.parse(req.body);
      const payment = await paymentService.createRazorpayTestOrder({
        ...input,
        domain: req.storeDomain,
      });
      res.status(201).json({ payment });
    } catch (err) {
      next(err);
    }
  }
);

paymentRouter.post(
  '/razorpay/webhook',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const input = webhookSchema.parse(req.body);
      const payment = await paymentService.handleRazorpayWebhook(input);
      res.json({ payment });
    } catch (err) {
      next(err);
    }
  }
);
