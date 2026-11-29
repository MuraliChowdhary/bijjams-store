import { prisma } from '@bijjam/db';
import { AppError } from '../../middleware/error-handler';

const DEFAULT_PLANS = [
  { name: '3 Months', durationDays: 90, pricePaise: 14900, discountPct: 15 },
  { name: '6 Months', durationDays: 180, pricePaise: 24900, discountPct: 15 },
  { name: '12 Months', durationDays: 365, pricePaise: 49900, discountPct: 15 },
];

export async function listMembershipPlans() {
  const plans = await prisma.membership.findMany({
    where: { active: true },
    orderBy: { durationDays: 'asc' },
  });

  if (plans.length > 0) return plans;

  await prisma.membership.createMany({ data: DEFAULT_PLANS });
  return prisma.membership.findMany({
    where: { active: true },
    orderBy: { durationDays: 'asc' },
  });
}

export async function subscribeMembership(userId: string, membershipId: string) {
  const plan = await prisma.membership.findFirst({
    where: { id: membershipId, active: true },
  });
  if (!plan) {
    throw new AppError('Membership plan not found', 404);
  }

  const startDate = new Date();
  const endDate = new Date(startDate.getTime() + plan.durationDays * 86400000);

  return prisma.userMembership.create({
    data: {
      userId,
      membershipId: plan.id,
      startDate,
      endDate,
      status: 'ACTIVE',
    },
    include: { membership: true },
  });
}

export async function getActiveMembership(userId: string) {
  return prisma.userMembership.findFirst({
    where: {
      userId,
      status: 'ACTIVE',
      endDate: { gt: new Date() },
    },
    include: { membership: true },
    orderBy: { endDate: 'desc' },
  });
}
