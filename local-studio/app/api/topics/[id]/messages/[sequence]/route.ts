import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string, sequence: string }> }
) {
  try {
    const { id, sequence } = await params;

    const url = `https://testnet.mirrornode.hedera.com/api/v1/topics/${id}/messages/${sequence}`;
    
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
    console.error('Error fetching message by sequence:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch message' },
      { status: 500 }
    );
  }
}