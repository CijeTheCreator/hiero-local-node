import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get('limit') || '10';
    const order = searchParams.get('order') || 'asc';
    const type = searchParams.get('type') || 'crypto'; // crypto, tokens, nfts

    let endpoint = '';
    switch (type) {
      case 'crypto':
        endpoint = `/allowances/crypto`;
        break;
      case 'tokens':
        endpoint = `/allowances/tokens`;
        break;
      case 'nfts':
        endpoint = `/allowances/nfts`;
        break;
      default:
        return NextResponse.json(
          { error: 'Invalid allowance type. Must be: crypto, tokens, or nfts' },
          { status: 400 }
        );
    }

    const url = `https://testnet.mirrornode.hedera.com/api/v1/accounts/${id}${endpoint}?limit=${limit}&order=${order}`;
    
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
    console.error('Error fetching account allowances:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch allowances' },
      { status: 500 }
    );
  }
}