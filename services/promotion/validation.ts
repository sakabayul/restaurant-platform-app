import "server-only";

import { Prisma } from "@prisma/client";
import type { PrismaClient } from "@prisma/client";

type DatabaseClient = PrismaClient | Prisma.TransactionClient;

export type PromotionDiscount = {
  promotionId: string;
  code: string;
  discountCents: number;
};

export async function validatePromotion(
  prisma: DatabaseClient,
  restaurantId: string,
  code: string | undefined,
  subtotalCents: number,
  now = new Date(),
): Promise<PromotionDiscount | null> {
  const normalizedCode = code?.trim().toUpperCase();
  if (!normalizedCode) return null;

  const promotion = await prisma.promotion.findFirst({
    where: { restaurantId, code: normalizedCode, isActive: true },
  });
  if (!promotion) throw new Error("PROMOTION_INVALID");
  if (now < promotion.startDate || now > promotion.endDate) throw new Error("PROMOTION_EXPIRED");
  if (promotion.usageLimit !== null && promotion.usageCount >= promotion.usageLimit) throw new Error("PROMOTION_USAGE_LIMIT");
  if (promotion.minOrderAmount && subtotalCents < new Prisma.Decimal(promotion.minOrderAmount).mul(100).toNumber()) {
    throw new Error("PROMOTION_MINIMUM_NOT_MET");
  }

  const rawDiscount = promotion.discountType === "PERCENTAGE"
    ? Math.round(subtotalCents * new Prisma.Decimal(promotion.discountValue).toNumber() / 100)
    : new Prisma.Decimal(promotion.discountValue).mul(100).toNumber();
  const maxDiscount = promotion.maxDiscountAmount
    ? new Prisma.Decimal(promotion.maxDiscountAmount).mul(100).toNumber()
    : rawDiscount;

  return {
    promotionId: promotion.id,
    code: promotion.code,
    discountCents: Math.max(0, Math.min(subtotalCents, rawDiscount, maxDiscount)),
  };
}