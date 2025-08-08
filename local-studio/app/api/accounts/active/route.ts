import { NextRequest, NextResponse } from 'next/server';

// In-memory storage for demo purposes
// In production, this should be replaced with proper session management or database
let activeAccount: {
  accountId: string;
  privateKey: string;
  publicKey?: string;
  balance?: string;
} | null = null;

const accountsList: Array<{
  accountId: string;
  privateKey: string;
  publicKey?: string;
  balance?: string;
  name?: string;
}> = [];

export async function GET() {
  try {
    return NextResponse.json({
      activeAccount,
      success: true,
    });
  } catch (error) {
    console.error('Error getting active account:', error);
    return NextResponse.json(
      { error: 'Failed to get active account' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { accountId, privateKey, publicKey, balance, name } = body;

    if (!accountId || !privateKey) {
      return NextResponse.json(
        { error: 'accountId and privateKey are required' },
        { status: 400 }
      );
    }

    // Set as active account
    activeAccount = {
      accountId,
      privateKey,
      publicKey,
      balance,
    };

    // Add to accounts list if not already present
    const existingAccountIndex = accountsList.findIndex(acc => acc.accountId === accountId);
    
    if (existingAccountIndex >= 0) {
      // Update existing account
      accountsList[existingAccountIndex] = {
        ...accountsList[existingAccountIndex],
        accountId,
        privateKey,
        publicKey,
        balance,
        name,
      };
    } else {
      // Add new account
      accountsList.push({
        accountId,
        privateKey,
        publicKey,
        balance,
        name: name || `Account ${accountsList.length + 1}`,
      });
    }

    return NextResponse.json({
      activeAccount,
      success: true,
    });
  } catch (error) {
    console.error('Error setting active account:', error);
    return NextResponse.json(
      { error: 'Failed to set active account' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { accountId } = body;

    if (!accountId) {
      return NextResponse.json(
        { error: 'accountId is required' },
        { status: 400 }
      );
    }

    // Find account in list
    const account = accountsList.find(acc => acc.accountId === accountId);
    
    if (!account) {
      return NextResponse.json(
        { error: 'Account not found in accounts list' },
        { status: 404 }
      );
    }

    // Set as active account
    activeAccount = {
      accountId: account.accountId,
      privateKey: account.privateKey,
      publicKey: account.publicKey,
      balance: account.balance,
    };

    return NextResponse.json({
      activeAccount,
      success: true,
    });
  } catch (error) {
    console.error('Error switching active account:', error);
    return NextResponse.json(
      { error: 'Failed to switch active account' },
      { status: 500 }
    );
  }
}