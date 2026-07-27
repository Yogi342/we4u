import { NextResponse } from "next/server";

const PAYPAL_API_BASE = process.env.PAYPAL_MODE === "live" || process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID?.startsWith("A")
  ? "https://api-m.paypal.com"
  : "https://api-m.sandbox.paypal.com";

async function getPayPalAccessToken(clientId: string, secretKey: string): Promise<string> {
  const auth = Buffer.from(`${clientId}:${secretKey}`).toString("base64");
  const response = await fetch(`${PAYPAL_API_BASE}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      "Authorization": `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  const data = await response.json();
  if (!response.ok || !data.access_token) {
    throw new Error(data.error_description || "Failed to obtain PayPal OAuth token");
  }
  return data.access_token;
}

export async function POST(request: Request) {
  try {
    const { amount, currency } = await request.json() as { amount: number; currency: string };

    if (!amount || amount <= 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
    const secretKey = process.env.PAYPAL_SECRET_KEY;

    if (!clientId || !secretKey) {
      return NextResponse.json({ error: "PayPal server credentials missing" }, { status: 500 });
    }

    const accessToken = await getPayPalAccessToken(clientId, secretKey);
    const paypalCurrency = currency === "INR" ? "USD" : currency;
    const formattedAmount = amount.toFixed(2);

    const orderResponse = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [
          {
            amount: {
              currency_code: paypalCurrency,
              value: formattedAmount,
            },
            description: "WE4U Store Order Payment",
          },
        ],
      }),
    });

    const orderData = await orderResponse.json();

    if (!orderResponse.ok || !orderData.id) {
      console.error("PayPal Create Order API Error:", orderData);
      return NextResponse.json({ error: orderData.message || "Failed to create PayPal order" }, { status: 500 });
    }

    const approveUrl = orderData.links?.find((link: any) => link.rel === "approve")?.href || "";

    return NextResponse.json({
      success: true,
      orderId: orderData.id,
      status: orderData.status,
      approveUrl,
    });
  } catch (err) {
    console.error("PayPal order creation endpoint error:", err);
    const msg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
