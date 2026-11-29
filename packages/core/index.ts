export enum Domain {
  ORGANIC = 'ORGANIC',
  ECOPLANTIX = 'ECOPLANTIX',
}

export interface StoreContext {
  domain: Domain;
}

export const CONSTANTS = {
  FREE_SHIPPING_THRESHOLD_PAISE: 149900,
  TIER_DISCOUNT_THRESHOLD_PAISE: 300000,
  TIER_DISCOUNT_PERCENT: 10,
  MEMBER_DISCOUNT_PERCENT: 15,
};

export * from './redis';
