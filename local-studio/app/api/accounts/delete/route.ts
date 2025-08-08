import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  PrivateKey,
  AccountDeleteTransaction,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../lib/hedera-client';

export async function POST(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const { accountId, privateKey, transferAccountId } = body;

    if (!accountId) {
      return NextResponse.json(
        { error: 'accountId is required' },
        { status: 400 }
      );
    }

    if (!privateKey) {
      return NextResponse.json(
        { error: 'privateKey is required for signing' },
        { status: 400 }
      );
    }

    if (!transferAccountId) {
      return NextResponse.json(
        { error: 'transferAccountId is required for balance transfer' },
        { status: 400 }
      );
    }

    // Set up client with account credentials
    const myAccountId = AccountId.fromString(accountId);
    const myPrivateKey = PrivateKey.fromStringECDSA(privateKey);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(myAccountId, myPrivateKey);

    // Create the transaction to delete an account
    const txDelete = new AccountDeleteTransaction()
      .setAccountId(accountId)
      .setTransferAccountId(transferAccountId);

    // Submit to a Hedera network
    const txDeleteResponse = await txDelete.execute(client);
    const receiptDeleteTx = await txDeleteResponse.getReceipt(client);

    const statusDeleteTx = receiptDeleteTx.status;
    const txIdAccountDeleted = txDeleteResponse.transactionId.toString();

    const result = {
      status: statusDeleteTx.toString(),
      transactionId: txIdAccountDeleted,
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error deleting account:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete account' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
