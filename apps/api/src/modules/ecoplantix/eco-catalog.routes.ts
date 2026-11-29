import { Router, Request, Response, NextFunction } from 'express';
import { Domain } from '@bijjam/core';
import { AppError } from '../../middleware/error-handler';
import * as ecoCatalogService from './eco-catalog.service';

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
