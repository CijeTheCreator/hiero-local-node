import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  PrivateKey,
  TokenUnpauseTransaction,
  TokenId,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../lib/hedera-client';

export async function POST(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const { operatorAccountId, operatorPrivateKey, tokenId, pausePrivateKey } = body;

    if (!operatorAccountId || !operatorPrivateKey) {
      return NextResponse.json(
        { error: 'operatorAccountId and operatorPrivateKey are required' },
        { status: 400 }
      );
    }

    if (!tokenId) {
      return NextResponse.json(
        { error: 'tokenId is required' },
        { status: 400 }
      );
    }

    if (!pausePrivateKey) {
      return NextResponse.json(
        { error: 'pausePrivateKey is required for unpause operations' },
        { status: 400 }
      );
    }

    // Set up client with operator credentials
    const operatorAccount = AccountId.fromString(operatorAccountId);
    const operatorKey = parsePrivateKey(operatorPrivateKey);
    const pauseKey = parsePrivateKey(pausePrivateKey);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(operatorAccount, operatorKey);

    // Create the unpause transaction
    const txUnpause = await new TokenUnpauseTransaction()
      .setTokenId(TokenId.fromString(tokenId))
      .freezeWith(client);

    // Sign with pause key
    const signedTx = await txUnpause.sign(pauseKey);

    // Submit the transaction to a Hedera network
    const txResponse = await signedTx.execute(client);
    const receipt = await txResponse.getReceipt(client);

    const status = receipt.status;
    const transactionId = txResponse.transactionId.toString();

    const result = {
      status: status.toString(),
      transactionId,
      tokenId,
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error unpausing token:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to unpause token' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
