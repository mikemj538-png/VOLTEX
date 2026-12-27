import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateReferenceCode } from "@/lib/utils";

const OrderItemSchema = z.object({
  productId: z.string().uuid(),
  size: z.string().min(1).max(20),
  color: z.string().min(1).max(40),
  quantity: z.number().int().positive().max(25),
});

const CreateOrderSchema = z.object({
  items: z.array(OrderItemSchema).min(1).max(50),
  discountCode: z.string().trim().max(40).optional().nullable(),
  shippingName: z.string().trim().min(2).max(120),
  shippingEmail: z.string().email(),
  shippingPhone: z.string().trim().min(6).max(40),
  shippingAddress: z.string().trim().min(5).max(250),
  shippingCity: z.string().trim().min(2).max(100),
  shippingPostalCode: z.string().trim().min(3).max(30),
  shippingCountry: z.string().trim().min(2).max(80).default("Brazil"),
  notes: z.string().trim().max(500).optional(),
});

const checkoutErrors: Record<string, { message: string; status: number }> = {
  PRODUCT_UNAVAILABLE: { message: "One or more products are unavailable.", status: 400 },
  INSUFFICIENT_STOCK: { message: "The requested quantity is no longer available. Please update your bag.", status: 409 },
  INVALID_PRODUCT_VARIANT: { message: "A selected size or color is no longer available.", status: 400 },
  DISCOUNT_INVALID: { message: "Discount code not found or inactive.", status: 400 },
  DISCOUNT_EXPIRED: { message: "This discount code has expired.", status: 400 },
  DISCOUNT_LIMIT_REACHED: { message: "Discount usage limit reached.", status: 400 },
  DISCOUNT_MINIMUM_NOT_MET: { message: "The order does not meet this discount's minimum spend.", status: 400 },
};

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

    const parsed = CreateOrderSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Please check all shipping fields.", details: parsed.error.flatten() }, { status: 400 });
    }

    const admin = createAdminClient();
    const { data, error } = await admin.rpc("create_voltex_order", {
      p_user_id: user.id,
      p_order_number: generateReferenceCode("VTX"),
      p_items: parsed.data.items,
      p_discount_code: parsed.data.discountCode?.trim() || null,
      p_shipping: {
        shippingName: parsed.data.shippingName,
        shippingEmail: parsed.data.shippingEmail,
        shippingPhone: parsed.data.shippingPhone,
        shippingAddress: parsed.data.shippingAddress,
        shippingCity: parsed.data.shippingCity,
        shippingPostalCode: parsed.data.shippingPostalCode,
        shippingCountry: parsed.data.shippingCountry,
        notes: parsed.data.notes ?? "",
      },
    });

    if (error) {
      const match = Object.entries(checkoutErrors).find(([code]) => error.message.includes(code));
      if (match) return NextResponse.json({ error: match[1].message }, { status: match[1].status });
      return NextResponse.json({ error: "Could not create the order. Please retry." }, { status: 500 });
    }

    return NextResponse.json({
      order: data,
      message: "Order recorded as pending_payment. No payment has been charged because a payment provider is not connected.",
    }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unexpected server error." }, { status: 500 });
  }
}
