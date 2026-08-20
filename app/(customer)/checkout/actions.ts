"use server";

import { createGuestOrder, type GuestCheckoutInput } from "@/services/order/guest-checkout";

type CheckoutActionResult = { success: true; orderNumber: string } | { success: false; error: string };

const errorMessages: Record<string, string> = {
  CHECKOUT_INVALID_IDEMPOTENCY_KEY: "Checkout session is invalid. Please refresh and try again.",
  CHECKOUT_CUSTOMER_INFO_REQUIRED: "Name and phone number are required.",
  CHECKOUT_ADDRESS_REQUIRED: "A delivery address is required for delivery orders.",
  RESTAURANT_NOT_FOUND: "The restaurant is not available right now.",
  ORDER_VALIDATION_FAILED: "One of the items changed. Please review your cart.",
  PROMOTION_INVALID: "That promo code is not valid.",
  PROMOTION_EXPIRED: "That promo code is not active today.",
  PROMOTION_USAGE_LIMIT: "That promo code has reached its usage limit.",
  PROMOTION_MINIMUM_NOT_MET: "Your order does not meet the minimum for that promo.",
};

export async function submitGuestCheckout(formData: FormData): Promise<CheckoutActionResult> {
  try {
    const rawItems = formData.get("items");
    if (typeof rawItems !== "string") return { success: false, error: "Your cart is empty." };
    const items = JSON.parse(rawItems) as GuestCheckoutInput["items"];
    const input: GuestCheckoutInput = {
      idempotencyKey: String(formData.get("idempotencyKey") ?? ""),
      customerName: String(formData.get("customerName") ?? ""),
      customerPhone: String(formData.get("customerPhone") ?? ""),
      customerEmail: String(formData.get("customerEmail") ?? ""),
      orderType: String(formData.get("orderType") ?? "PICKUP") as GuestCheckoutInput["orderType"],
      deliveryAddress: String(formData.get("deliveryAddress") ?? ""),
      notes: String(formData.get("notes") ?? ""),
      promotionCode: String(formData.get("promotionCode") ?? ""),
      items,
    };
    const result = await createGuestOrder(input);
    return { success: true, orderNumber: result.orderNumber };
  } catch (error) {
    const message = error instanceof Error ? error.message : "CHECKOUT_FAILED";
    const knownMessage = message.startsWith("ORDER_VALIDATION_FAILED") ? errorMessages.ORDER_VALIDATION_FAILED : errorMessages[message];
    return { success: false, error: knownMessage ?? "We could not place that order. Please try again." };
  }
}
