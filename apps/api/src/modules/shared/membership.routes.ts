import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../../middleware/auth';
import * as membershipService from './membership.service';

const subscribeSchema = z.object({
  membershipId: z.string().min(1),
});

export const membershipRouter = Router();

membershipRouter.get('/plans', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const plans = await membershipService.listMembershipPlans();
    res.json({ plans });
  } catch (err) {
    next(err);
  }
});

membershipRouter.post(
  '/subscribe',
  authMiddleware,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { membershipId } = subscribeSchema.parse(req.body);
      const subscription = await membershipService.subscribeMembership(
        req.user!.userId,
        membershipId
      );
      res.status(201).json({ subscription });
    } catch (err) {
      next(err);
    }
  }
);

membershipRouter.get(
  '/me',
  authMiddleware,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const membership = await membershipService.getActiveMembership(req.user!.userId);
      res.json({ membership });
    } catch (err) {
      next(err);
    }
  }
);
