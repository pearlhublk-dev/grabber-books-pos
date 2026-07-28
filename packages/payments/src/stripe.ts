export interface StripeCheckoutParams {
  lineItems: {
    name: string;
    description?: string;
    amountUSD: number;
    quantity: number;
  }[];
  successUrl: string;
  cancelUrl: string;
  customerEmail?: string;
  metadata?: Record<string, string>;
}

/**
 * Creates Stripe Checkout session payload structure for Edge Function invocation.
 */
export function formatStripeCheckoutPayload(params: StripeCheckoutParams) {
  return {
    payment_method_types: ["card"],
    mode: "payment",
    customer_email: params.customerEmail,
    line_items: params.lineItems.map((item) => ({
      price_data: {
        currency: "usd",
        product_data: {
          name: item.name,
          description: item.description,
        },
        unit_amount: Math.round(item.amountUSD * 100), // convert dollars to cents
      },
      quantity: item.quantity,
    })),
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
    metadata: params.metadata,
  };
}
