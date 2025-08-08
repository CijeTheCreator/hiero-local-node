import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  TokenUnfreezeTransaction,
  TokenId,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../lib/hedera-client';
import { parsePrivateKey } from '../../../lib/key-utils';

export async function POST(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const { operatorAccountId, operatorPrivateKey, tokenId, accountIdToUnfreeze, freezePrivateKey } = body;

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

    if (!accountIdToUnfreeze) {
      return NextResponse.json(
        { error: 'accountIdToUnfreeze is required' },
        { status: 400 }
      );
    }

    if (!freezePrivateKey) {
      return NextResponse.json(
        { error: 'freezePrivateKey is required for unfreeze operations' },
        { status: 400 }
      );
    }

    // Set up client with operator credentials
    const operatorAccount = AccountId.fromString(operatorAccountId);
    const operatorKey = parsePrivateKey(operatorPrivateKey);
    const freezeKey = parsePrivateKey(freezePrivateKey);
    const accountToUnfreeze = AccountId.fromString(accountIdToUnfreeze);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(operatorAccount, operatorKey);

    // Create the unfreeze transaction
    const txUnfreeze = await new TokenUnfreezeTransaction()
      .setTokenId(TokenId.fromString(tokenId))
      .setAccountId(accountToUnfreeze)
      .freezeWith(client);

    // Sign with freeze key
    const signedTx = await txUnfreeze.sign(freezeKey);

    // Submit the transaction to a Hedera network
    const txResponse = await signedTx.execute(client);
    const receipt = await txResponse.getReceipt(client);

    const status = receipt.status;
    const transactionId = txResponse.transactionId.toString();

    const result = {
      status: status.toString(),
      transactionId,
      unfrozenAccount: accountIdToUnfreeze,
      tokenId,
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error unfreezing account:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to unfreeze account' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
