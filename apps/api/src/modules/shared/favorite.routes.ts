import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Domain } from '@bijjam/core';
import { authMiddleware } from '../../middleware/auth';
import * as favoriteService from './favorite.service';

const toggleSchema = z.object({
  itemId: z.string().min(1),
  domain: z.nativeEnum(Domain).optional(),
});

export const favoriteRouter = Router();
favoriteRouter.use(authMiddleware);

favoriteRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await favoriteService.listUserFavorites(req.user!.userId);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

favoriteRouter.post('/toggle', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { itemId, domain } = toggleSchema.parse(req.body);
    const targetDomain = domain ?? req.storeDomain;
    const result = await favoriteService.toggleFavorite(
      req.user!.userId,
      targetDomain,
      itemId
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
});

favoriteRouter.delete('/:itemId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const rawDomain =
      typeof req.query.domain === 'string'
        ? req.query.domain.toUpperCase()
        : undefined;
    const targetDomain =
      rawDomain === Domain.ECOPLANTIX
        ? Domain.ECOPLANTIX
        : rawDomain === Domain.ORGANIC
          ? Domain.ORGANIC
          : req.storeDomain;
    const result = await favoriteService.removeFavorite(
      req.user!.userId,
      targetDomain,
      req.params.itemId
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
});
