import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { amount, success_url, failure_url, abonnement_id, user_id } = body;

    // Use the real secret key for the test mode
    const secretKey = 'test_sk_XV3iT3PQs3wmvSPPJHrg6VTP6OmWKxwlxRiUOScZ';

    const response = await fetch('https://pay.chargily.net/test/api/v2/checkouts', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount,
        currency: 'dzd',
        success_url,
        failure_url,
        metadata: {
          abonnement_id,
          user_id
        }
      })
    });

    const data = await response.json();
    
    if (response.ok) {
        return NextResponse.json(data);
    } else {
        return NextResponse.json({ error: 'Chargily Error', details: data }, { status: response.status });
    }
  } catch (error: any) {
    console.error("Chargily Proxy Error:", error);
    return NextResponse.json({ error: 'Internal Server Error', message: error.message }, { status: 500 });
  }
}
