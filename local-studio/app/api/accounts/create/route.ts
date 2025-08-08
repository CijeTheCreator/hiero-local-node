import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  PrivateKey,
  AccountCreateTransaction,
  Hbar,
} from '@hashgraph/sdk';
import { createLocalClient } from '@/app/lib/hedera-client';
import { parsePrivateKey } from '@/app/lib/key-utils';

export async function POST(request: NextRequest) {
  let client = null;
  
  try {
    const body = await request.json();
    const { initialBalance, accountId, privateKey } = body;

    if (!initialBalance) {
      return NextResponse.json(
        { error: 'initialBalance is required' },
        { status: 400 }
      );
    }

    if (!accountId || !privateKey) {
      return NextResponse.json(
        { error: 'Active account credentials (accountId, privateKey) are required' },
        { status: 400 }
      );
    }

    // Set up client with active account credentials
    const myAccountId = AccountId.fromString(accountId);
    const myPrivateKey = PrivateKey.fromStringDer(privateKey);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(myAccountId, myPrivateKey);

    // Generate a new key for the account
    const accountPrivateKey = PrivateKey.generateECDSA();
    const accountPublicKey = accountPrivateKey.publicKey;

    // Create the account
    const txCreateAccount = new AccountCreateTransaction()
      .setKey(accountPublicKey)
      .setInitialBalance(new Hbar(initialBalance));

    const txCreateAccountResponse = await txCreateAccount.execute(client);
    const receiptCreateAccountTx = await txCreateAccountResponse.getReceipt(client);

    const statusCreateAccountTx = receiptCreateAccountTx.status;
    const newAccountId = receiptCreateAccountTx.accountId;
    const txIdAccountCreated = txCreateAccountResponse.transactionId.toString();

    const result = {
      status: statusCreateAccountTx.toString(),
      transactionId: txIdAccountCreated,
      hashscanUrl: `https://hashscan.io/testnet/tx/${txIdAccountCreated}`,
      accountId: newAccountId?.toString(),
      privateKey: accountPrivateKey.toStringRaw(),
      publicKey: accountPublicKey.toStringRaw(),
      balance: initialBalance,
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error creating account:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create account' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}