import { NextRequest, NextResponse } from 'next/server';

// Import the accounts list from active route
// In production, this should be replaced with proper session management or database
let accountsList: Array<{
  accountId: string;
  privateKey: string;
  publicKey?: string;
  balance?: string;
  name?: string;
}> = [];

export async function GET() {
  try {
    return NextResponse.json({
      accounts: accountsList,
      count: accountsList.length,
      success: true,
    });
  } catch (error) {
    console.error('Error getting accounts list:', error);
    return NextResponse.json(
      { error: 'Failed to get accounts list' },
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

    // Check if account already exists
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
      accounts: accountsList,
      count: accountsList.length,
      success: true,
    });
  } catch (error) {
    console.error('Error adding account to list:', error);
    return NextResponse.json(
      { error: 'Failed to add account to list' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { accountId } = body;

    if (!accountId) {
      return NextResponse.json(
        { error: 'accountId is required' },
        { status: 400 }
      );
    }

    // Remove account from list
    const initialLength = accountsList.length;
    accountsList = accountsList.filter(acc => acc.accountId !== accountId);

    if (accountsList.length === initialLength) {
      return NextResponse.json(
        { error: 'Account not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      accounts: accountsList,
      count: accountsList.length,
      success: true,
      removed: accountId,
    });
  } catch (error) {
    console.error('Error removing account from list:', error);
    return NextResponse.json(
      { error: 'Failed to remove account from list' },
      { status: 500 }
    );
  }
}