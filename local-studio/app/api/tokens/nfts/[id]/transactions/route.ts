import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get('limit') || '10';
    const order = searchParams.get('order') || 'desc';
    const serialNumber = searchParams.get('serialnumber');

    let url = `https://testnet.mirrornode.hedera.com/api/v1/tokens/${id}/nfts`;
    
    if (serialNumber) {
      url += `/${serialNumber}/transactions?limit=${limit}&order=${order}`;
    } else {
      url += `/transactions?limit=${limit}&order=${order}`;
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
    console.error('Error fetching NFT transactions:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch NFT transactions' },
      { status: 500 }
    );
  }
}