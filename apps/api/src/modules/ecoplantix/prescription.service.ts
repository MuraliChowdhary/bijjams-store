import { prisma } from '@bijjam/db';
import { AppError } from '../../middleware/error-handler';

export async function uploadPrescription(userId: string, imageUrl: string) {
  return prisma.prescription.create({
    data: {
      userId,
      imageUrl,
      status: 'PENDING_REVIEW',
    },
  });
}

export async function listUserPrescriptions(userId: string) {
  return prisma.prescription.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
}

export async function listAllPrescriptionsForReview() {
  return prisma.prescription.findMany({
    include: {
      user: { select: { id: true, email: true, fullName: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function reviewPrescription(
  pharmacistId: string,
  prescriptionId: string,
  input: { status: 'APPROVED' | 'REJECTED'; notes?: string }
) {
  const existing = await prisma.prescription.findUnique({
    where: { id: prescriptionId },
  });
  if (!existing) {
    throw new AppError('Prescription not found', 404);
  }

  const updated = await prisma.prescription.update({
    where: { id: prescriptionId },
    data: {
      status: input.status,
      reviewedBy: pharmacistId,
      notes: input.notes ?? existing.notes,
    },
    include: {
      user: { select: { id: true, email: true, fullName: true } },
    },
  });

  return {
    ...updated,
    reviewNotes: updated.notes ?? null,
    rejectionReason: updated.status === 'REJECTED' ? (updated.notes ?? null) : null,
  };
}
