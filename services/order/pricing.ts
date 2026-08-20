import "server-only";

import { Prisma, PrismaClient } from "@prisma/client";

type DatabaseClient = PrismaClient | Prisma.TransactionClient;

const DEFAULT_MAX_QUANTITY = 20;

export type OrderPricingItemInput = {
  productId: string;
  quantity: number;
  modifierOptionIds?: string[];
};

export type OrderPricingInput = {
  items: OrderPricingItemInput[];
};

export type OrderPricingRules = {
  discountCents?: number;
  taxRate?: number;
  deliveryFeeCents?: number;
  maxQuantityPerItem?: number;
};

export type VerifiedOrderPricing = {
  items: Array<{
    productId: string;
    productName: string;
    quantity: number;
    unitPriceCents: number;
    modifierPriceCents: number;
    subtotalCents: number;
    modifierOptionIds: string[];
  }>;
  subtotalCents: number;
  discountCents: number;
  taxCents: number;
  deliveryFeeCents: number;
  totalCents: number;
};

function toCents(value: Prisma.Decimal | number | string): number {
  const decimal = new Prisma.Decimal(value);
  return decimal.mul(100).toNumber();
}

function invalid(message: string): never {
  throw new Error(`ORDER_VALIDATION_FAILED: ${message}`);
}

export async function calculateVerifiedOrderPricing(
  prisma: DatabaseClient,
  restaurantId: string,
  input: OrderPricingInput,
  rules: OrderPricingRules = {},
): Promise<VerifiedOrderPricing> {
  if (input.items.length === 0) {
    invalid("Cart cannot be empty");
  }

  const maxQuantity = rules.maxQuantityPerItem ?? DEFAULT_MAX_QUANTITY;
  const productIds = [...new Set(input.items.map((item) => item.productId))];
  const products = await prisma.product.findMany({
    where: { restaurantId, id: { in: productIds } },
    include: {
      modifierGroups: {
        where: { restaurantId },
        include: {
          modifierGroup: {
            include: { options: { where: { restaurantId } } },
          },
        },
      },
    },
  });
  const productById = new Map(products.map((product) => [product.id, product]));

  const verifiedItems = input.items.map((item) => {
    if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > maxQuantity) {
      invalid(`Invalid quantity for product ${item.productId}`);
    }

    const product = productById.get(item.productId);
    if (!product) {
      invalid(`Product ${item.productId} does not belong to this restaurant`);
    }
    if (!product.isAvailable) {
      invalid(`Product ${product.name} is unavailable`);
    }

    const selectedIds = item.modifierOptionIds ?? [];
    if (new Set(selectedIds).size !== selectedIds.length) {
      invalid(`Duplicate modifiers for product ${product.name}`);
    }

    const availableGroups = product.modifierGroups.map((relation) => relation.modifierGroup);
    const availableOptions = new Map(
      availableGroups.flatMap((group) => group.options.map((option) => [option.id, { option, group }] as const)),
    );
    const selectedOptions = selectedIds.map((id) => {
      const selected = availableOptions.get(id);
      if (!selected || !selected.option.isAvailable) {
        invalid(`Invalid modifier ${id} for product ${product.name}`);
      }
      return selected;
    });

    for (const group of availableGroups) {
      const selectedCount = selectedOptions.filter(({ group: selectedGroup }) => selectedGroup.id === group.id).length;
      if (selectedCount < group.minSelect || (group.isRequired && selectedCount === 0)) {
        invalid(`Required modifier group ${group.name} is incomplete`);
      }
      if (selectedCount > group.maxSelect) {
        invalid(`Too many modifiers selected for group ${group.name}`);
      }
    }

    const unitPriceCents = toCents(product.price);
    const modifierPriceCents = selectedOptions.reduce(
      (sum, { option }) => sum + toCents(option.price),
      0,
    );
    const subtotalCents = (unitPriceCents + modifierPriceCents) * item.quantity;

    return {
      productId: product.id,
      productName: product.name,
      quantity: item.quantity,
      unitPriceCents,
      modifierPriceCents,
      subtotalCents,
      modifierOptionIds: selectedIds,
    };
  });

  const subtotalCents = verifiedItems.reduce((sum, item) => sum + item.subtotalCents, 0);
  const discountCents = Math.max(0, Math.min(rules.discountCents ?? 0, subtotalCents));
  const taxableCents = subtotalCents - discountCents;
  const taxCents = Math.max(0, Math.round(taxableCents * (rules.taxRate ?? 0)));
  const deliveryFeeCents = Math.max(0, rules.deliveryFeeCents ?? 0);

  return {
    items: verifiedItems,
    subtotalCents,
    discountCents,
    taxCents,
    deliveryFeeCents,
    totalCents: taxableCents + taxCents + deliveryFeeCents,
  };
}