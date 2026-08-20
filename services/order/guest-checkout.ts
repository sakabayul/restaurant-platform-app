import "server-only";

import { OrderType, Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { calculateVerifiedOrderPricing, type OrderPricingItemInput } from "@/services/order/pricing";
import { validatePromotion } from "@/services/promotion/validation";

const RESTAURANT_SLUG = "nusa-table";
const TAX_RATE = 0.11;
const DELIVERY_FEE_CENTS = 12000;

type CheckoutItemInput = OrderPricingItemInput & { notes?: string };

export type GuestCheckoutInput = {
  idempotencyKey: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  orderType: "DINE_IN" | "PICKUP" | "DELIVERY";
  deliveryAddress?: string;
  notes?: string;
  promotionCode?: string;
  items: CheckoutItemInput[];
};

export type GuestCheckoutResult = {
  orderNumber: string;
  totalCents: number;
};

function money(cents: number) {
  return new Prisma.Decimal(cents).div(100);
}

function orderNumberPrefix(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `ORD-${year}${month}${day}`;
}

async function nextOrderNumber(tx: Prisma.TransactionClient, restaurantId: string, date: Date) {
  const prefix = orderNumberPrefix(date);
  const latest = await tx.order.findFirst({
    where: { restaurantId, orderNumber: { startsWith: `${prefix}-` } },
    orderBy: { orderNumber: "desc" },
    select: { orderNumber: true },
  });
  const latestSequence = latest ? Number(latest.orderNumber.slice(-3)) : 0;
  return `${prefix}-${String(latestSequence + 1).padStart(3, "0")}`;
}

function isUniqueConflict(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

export async function createGuestOrder(input: GuestCheckoutInput): Promise<GuestCheckoutResult> {
  if (!input.idempotencyKey || input.idempotencyKey.length > 100) throw new Error("CHECKOUT_INVALID_IDEMPOTENCY_KEY");
  if (!input.customerName.trim() || !input.customerPhone.trim()) throw new Error("CHECKOUT_CUSTOMER_INFO_REQUIRED");
  if (input.orderType === "DELIVERY" && !input.deliveryAddress?.trim()) throw new Error("CHECKOUT_ADDRESS_REQUIRED");

  const restaurant = await db.restaurant.findUnique({ where: { slug: RESTAURANT_SLUG }, select: { id: true } });
  if (!restaurant) throw new Error("RESTAURANT_NOT_FOUND");

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await db.$transaction(async (tx) => {
        const existing = await tx.order.findUnique({
          where: { restaurantId_idempotencyKey: { restaurantId: restaurant.id, idempotencyKey: input.idempotencyKey } },
          select: { orderNumber: true, total: true },
        });
        if (existing) return { orderNumber: existing.orderNumber, totalCents: new Prisma.Decimal(existing.total).mul(100).toNumber() };

        const basePricing = await calculateVerifiedOrderPricing(tx, restaurant.id, { items: input.items }, {
          taxRate: TAX_RATE,
          deliveryFeeCents: input.orderType === "DELIVERY" ? DELIVERY_FEE_CENTS : 0,
        });
        const promotion = await validatePromotion(tx, restaurant.id, input.promotionCode, basePricing.subtotalCents);
        const discountCents = promotion?.discountCents ?? 0;
        const taxableCents = basePricing.subtotalCents - discountCents;
        const taxCents = Math.max(0, Math.round(taxableCents * TAX_RATE));
        const totalCents = taxableCents + taxCents + basePricing.deliveryFeeCents;
        const now = new Date();
        const order = await tx.order.create({
          data: {
            restaurantId: restaurant.id,
            orderNumber: await nextOrderNumber(tx, restaurant.id, now),
            idempotencyKey: input.idempotencyKey,
            orderType: input.orderType as OrderType,
            customerName: input.customerName.trim(),
            customerPhone: input.customerPhone.trim(),
            customerEmail: input.customerEmail?.trim() || null,
            promotionId: promotion?.promotionId,
            deliveryAddress: input.deliveryAddress?.trim() || null,
            notes: input.notes?.trim() || null,
            subtotal: money(basePricing.subtotalCents),
            discount: money(discountCents),
            tax: money(taxCents),
            deliveryFee: money(basePricing.deliveryFeeCents),
            total: money(totalCents),
          },
        });

        for (const item of basePricing.items) {
          const sourceItem = input.items.find((candidate) => candidate.productId === item.productId);
          const options = await tx.modifierOption.findMany({
            where: { restaurantId: restaurant.id, id: { in: item.modifierOptionIds } },
            select: { id: true, name: true, price: true },
          });
          const orderItem = await tx.orderItem.create({
            data: {
              restaurantId: restaurant.id,
              orderId: order.id,
              productId: item.productId,
              productName: item.productName,
              unitPrice: money(item.unitPriceCents),
              quantity: item.quantity,
              subtotal: money(item.subtotalCents),
              notes: sourceItem?.notes?.trim() || null,
            },
          });
          if (options.length > 0) {
            await tx.orderItemModifier.createMany({
              data: options.map((option) => ({
                restaurantId: restaurant.id,
                orderItemId: orderItem.id,
                modifierOptionId: option.id,
                name: option.name,
                price: option.price,
              })),
            });
          }
        }

        if (promotion) {
          await tx.promotion.update({ where: { id: promotion.promotionId }, data: { usageCount: { increment: 1 } } });
          await tx.promotionUsage.create({ data: { restaurantId: restaurant.id, promotionId: promotion.promotionId, orderId: order.id } });
        }

        return { orderNumber: order.orderNumber, totalCents };
      });
    } catch (error) {
      if (!isUniqueConflict(error) || attempt === 2) throw error;
    }
  }

  throw new Error("CHECKOUT_RETRY_EXHAUSTED");
}
