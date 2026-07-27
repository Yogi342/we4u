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
    const { orderId } = await request.json() as { orderId: string };

    if (!orderId) {
      return NextResponse.json({ error: "Missing PayPal order ID" }, { status: 400 });
    }

    const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
    const secretKey = process.env.PAYPAL_SECRET_KEY;

    if (!clientId || !secretKey) {
      return NextResponse.json({ error: "PayPal server credentials missing" }, { status: 500 });
    }

    const accessToken = await getPayPalAccessToken(clientId, secretKey);

    const captureResponse = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders/${orderId}/capture`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    const captureData = await captureResponse.json();

    if (!captureResponse.ok || captureData.status !== "COMPLETED") {
      console.error("PayPal Capture Error:", captureData);
      return NextResponse.json({ error: captureData.message || "Failed to capture PayPal payment" }, { status: 500 });
    }

    const transactionId = captureData.purchase_units?.[0]?.payments?.captures?.[0]?.id || captureData.id;

    return NextResponse.json({
      success: true,
      status: captureData.status,
      paymentId: transactionId,
      orderId: captureData.id,
    });
  } catch (err) {
    console.error("PayPal capture endpoint error:", err);
    const msg = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
