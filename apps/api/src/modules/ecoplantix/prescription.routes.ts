import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Role } from '@bijjam/db';
import { Domain } from '@bijjam/core';
import { authMiddleware, authorize } from '../../middleware/auth';
import { AppError } from '../../middleware/error-handler';
import * as prescriptionService from './prescription.service';

const uploadRxSchema = z.object({
  imageUrl: z.string().min(1),
});

const reviewRxSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  notes: z.string().optional(),
});

export const prescriptionRouter = Router();
prescriptionRouter.use(authMiddleware);
prescriptionRouter.use((req: Request, _res: Response, next: NextFunction) => {
  if (req.storeDomain !== Domain.ECOPLANTIX) {
    return next(
      new AppError('Prescriptions are only available on ECOPLANTIX domain', 403)
    );
  }
  next();
});

prescriptionRouter.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { imageUrl } = uploadRxSchema.parse(req.body);
    const prescription = await prescriptionService.uploadPrescription(
      req.user!.userId,
      imageUrl
    );
    res.status(201).json({ prescription });
  } catch (err) {
    next(err);
  }
});

prescriptionRouter.get('/me', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const prescriptions = await prescriptionService.listUserPrescriptions(req.user!.userId);
    res.json({ prescriptions });
  } catch (err) {
    next(err);
  }
});

prescriptionRouter.get('/my', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const prescriptions = await prescriptionService.listUserPrescriptions(req.user!.userId);
    res.json({ prescriptions });
  } catch (err) {
    next(err);
  }
});

prescriptionRouter.get(
  '/queue',
  authorize(Role.PHARMACIST, Role.ADMIN),
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const prescriptions = await prescriptionService.listAllPrescriptionsForReview();
      res.json({ prescriptions });
    } catch (err) {
      next(err);
    }
  }
);

prescriptionRouter.patch(
  '/:id/review',
  authorize(Role.PHARMACIST, Role.ADMIN),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const input = reviewRxSchema.parse(req.body);
      const prescription = await prescriptionService.reviewPrescription(
        req.user!.userId,
        req.params.id,
        input
      );
      res.json({ prescription });
    } catch (err) {
      next(err);
    }
  }
);
