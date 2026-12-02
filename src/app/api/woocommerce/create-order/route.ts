import { NextResponse } from 'next/server';
import { createWoocommerceOrder } from '@/lib/woocommerce';
import { sendShopOrderConfirmationEmail } from '@/lib/booking-notifications';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { items, form, razorpayPaymentId, razorpayOrderId } = body;

    if (!items || !form) {
      return NextResponse.json({ error: 'Missing order details' }, { status: 400 });
    }

    // Map cart items to WooCommerce line items
    const lineItems = items.map((item: { id: number | string; quantity: number }) => ({
      product_id: item.id,
      quantity: item.quantity
    }));

    const orderData = {
      payment_method: 'razorpay',
      payment_method_title: 'Razorpay',
      set_paid: true,
      transaction_id: razorpayPaymentId,
      billing: {
        first_name: form.firstName,
        last_name: form.lastName,
        address_1: form.address,
        city: form.city,
        state: form.state,
        postcode: form.pinCode,
        country: 'IN',
        email: form.email,
        phone: form.phone
      },
      shipping: {
        first_name: form.firstName,
        last_name: form.lastName,
        address_1: form.address,
        city: form.city,
        state: form.state,
        postcode: form.pinCode,
        country: 'IN',
        phone: form.phone
      },
      shipping_lines: [
        {
          method_id: 'flat_rate',
          method_title: 'Flat Rate',
          total: '40.00'
        }
      ],
      line_items: lineItems,
      meta_data: [
        {
          key: 'razorpay_order_id',
          value: razorpayOrderId
        }
      ]
    };

    let wcOrder: { id?: string | number } | null = null;
    let wcError: string | null = null;
    try {
      wcOrder = await createWoocommerceOrder(orderData);
    } catch (err: unknown) {
      wcError = err instanceof Error ? err.message : 'Failed to create WooCommerce order';
      console.error('API Error creating WooCommerce order:', err);
    }

    // Send immediate payment confirmation email to the customer right after successful payment
    const customerName = `${form.firstName || ''} ${form.lastName || ''}`.trim() || 'Customer';
    const shippingAddress = [form.address, form.city, form.state, form.pinCode]
      .filter((part: unknown) => typeof part === 'string' && part.trim())
      .join(', ');
    const emailResult = await sendShopOrderConfirmationEmail({
      customerName,
      customerEmail: String(form.email || '').trim(),
      paymentId: String(razorpayPaymentId || '').trim(),
      orderId: wcOrder?.id ? `#${wcOrder.id}` : String(razorpayOrderId || razorpayPaymentId || '').trim(),
      items: Array.isArray(items) ? items : [],
      shippingAddress,
    });

    if (wcError && !wcOrder) {
      return NextResponse.json({ success: false, error: wcError, email: emailResult }, { status: 500 });
    }

    return NextResponse.json({ success: true, order: wcOrder, email: emailResult });
  } catch (error: unknown) {
    console.error('API Error creating WooCommerce order:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create WooCommerce order' },
      { status: 500 }
    );
  }
}
