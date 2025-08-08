import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  PrivateKey,
  AccountUpdateTransaction,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../lib/hedera-client';

export async function POST(request: NextRequest) {
  let client: Client | null = null;
  
  try {
    const body = await request.json();
    const { accountId, privateKey, memo, key } = body;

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

    // Set up client with account credentials
    const myAccountId = AccountId.fromString(accountId);
    const myPrivateKey = PrivateKey.fromStringECDSA(privateKey);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(myAccountId, myPrivateKey);

    // Create the transaction to update the account
    let txUpdate = new AccountUpdateTransaction()
      .setAccountId(accountId);

    // Add memo if provided
    if (memo) {
      txUpdate = txUpdate.setAccountMemo(memo);
    }

    // Add key if provided
    if (key) {
      const newAccountPrivateKey = PrivateKey.fromStringECDSA(key);
      const newAccountPublicKey = newAccountPrivateKey.publicKey;
      txUpdate = txUpdate.setKey(newAccountPublicKey);
    }

    // Submit to a Hedera network
    const txUpdateResponse = await txUpdate.execute(client);
    const receiptUpdateTx = await txUpdateResponse.getReceipt(client);

    const statusUpdateTx = receiptUpdateTx.status;
    const txIdAccountUpdated = txUpdateResponse.transactionId.toString();

    const result = {
      status: statusUpdateTx.toString(),
      transactionId: txIdAccountUpdated,
    };

    // If a new key was set, include it in the result
    if (key) {
      const newAccountPrivateKey = PrivateKey.fromStringECDSA(key);
      result.newPrivateKey = newAccountPrivateKey.toString();
      result.newPublicKey = newAccountPrivateKey.publicKey.toString();
    }

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error updating account:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update account' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}