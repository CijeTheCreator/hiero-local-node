import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  PrivateKey,
  TokenFreezeTransaction,
  TokenId,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../lib/hedera-client';

export async function POST(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const { operatorAccountId, operatorPrivateKey, tokenId, accountIdToFreeze, freezePrivateKey } = body;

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

    if (!accountIdToFreeze) {
      return NextResponse.json(
        { error: 'accountIdToFreeze is required' },
        { status: 400 }
      );
    }

    if (!freezePrivateKey) {
      return NextResponse.json(
        { error: 'freezePrivateKey is required for freeze operations' },
        { status: 400 }
      );
    }

    // Set up client with operator credentials
    const operatorAccount = AccountId.fromString(operatorAccountId);
    const operatorKey = parsePrivateKey(operatorPrivateKey);
    const freezeKey = parsePrivateKey(freezePrivateKey);
    const accountToFreeze = AccountId.fromString(accountIdToFreeze);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(operatorAccount, operatorKey);

    // Create the freeze transaction
    const txFreeze = await new TokenFreezeTransaction()
      .setTokenId(TokenId.fromString(tokenId))
      .setAccountId(accountToFreeze)
      .freezeWith(client);

    // Sign with freeze key
    const signedTx = await txFreeze.sign(freezeKey);

    // Submit the transaction to a Hedera network
    const txResponse = await signedTx.execute(client);
    const receipt = await txResponse.getReceipt(client);

    const status = receipt.status;
    const transactionId = txResponse.transactionId.toString();

    const result = {
      status: status.toString(),
      transactionId,
      frozenAccount: accountIdToFreeze,
      tokenId,
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error freezing account:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to freeze account' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
