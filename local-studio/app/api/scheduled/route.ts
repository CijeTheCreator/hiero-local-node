import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const accountId = searchParams.get('account.id');
    const limit = searchParams.get('limit') || '25';
    const order = searchParams.get('order') || 'desc';

    let url = 'https://testnet.mirrornode.hedera.com/api/v1/schedules';
    const params = new URLSearchParams();

    if (accountId) {
      params.append('account.id', accountId);
    }
    params.append('limit', limit);
    params.append('order', order);

    if (params.toString()) {
      url += `?${params.toString()}`;
    }

    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Mirror Node API error: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    console.error('Error fetching scheduled transactions:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch scheduled transactions' },
      { status: 500 }
    );
  }
}