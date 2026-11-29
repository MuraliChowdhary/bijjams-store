import { Request, Response, NextFunction } from 'express';
import { Domain } from '@bijjam/core';

declare global {
  namespace Express {
    interface Request {
      storeDomain: Domain;
    }
  }
}


export const storeContextMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const rawHeader = req.headers['x-store-domain'];
  const domainHeader = typeof rawHeader === 'string' ? rawHeader.toUpperCase() : undefined;
  const host = req.headers.host || '';

  let domain: Domain;

  if (domainHeader) {
    if (domainHeader === Domain.ORGANIC) {
      domain = Domain.ORGANIC;
    } else if (domainHeader === Domain.ECOPLANTIX) {
      domain = Domain.ECOPLANTIX;
    } else {
      return res.status(400).json({ error: 'Invalid x-store-domain header' });
    }
  } else if (host.includes('ecoplantix')) {
    domain = Domain.ECOPLANTIX;
  } else {
    domain = Domain.ORGANIC;
  }

  req.storeDomain = domain;
  next();
};
