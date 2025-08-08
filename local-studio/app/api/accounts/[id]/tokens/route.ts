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

    const url = `https://testnet.mirrornode.hedera.com/api/v1/accounts/${id}/tokens?limit=${limit}&order=${order}`;
    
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
    console.error('Error fetching account token relationships:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch token relationships' },
      { status: 500 }
    );
  }
}