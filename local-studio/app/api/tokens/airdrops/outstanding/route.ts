import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get('limit') || '10';
    const order = searchParams.get('order') || 'desc';
    const accountId = searchParams.get('account.id');

    let url = `https://testnet.mirrornode.hedera.com/api/v1/accounts/airdrops/outstanding?limit=${limit}&order=${order}`;
    
    if (accountId) {
      url += `&account.id=${accountId}`;
    }
    
    const response = await fetch(url);
    
    if (!response.ok) {
      return NextResponse.json(
        { error: `Mirror Node API error: ${response.status} ${response.statusText}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    console.error('Error fetching outstanding airdrops:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch outstanding airdrops' },
      { status: 500 }
    );
  }
}