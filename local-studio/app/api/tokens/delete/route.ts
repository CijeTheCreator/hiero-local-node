import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  TokenDeleteTransaction,
  TokenId,
  Client,
  PrivateKey,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../lib/hedera-client';
import { parsePrivateKey } from '../../../lib/key-utils';

export async function DELETE(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const { accountId, privateKey, tokenId, adminPrivateKey } = body;

    if (!accountId || !privateKey) {
      return NextResponse.json(
        { error: 'accountId and privateKey are required' },
        { status: 400 }
      );
    }

    if (!tokenId) {
      return NextResponse.json(
        { error: 'tokenId is required' },
        { status: 400 }
      );
    }

    if (!adminPrivateKey) {
      return NextResponse.json(
        { error: 'adminPrivateKey is required for deleting tokens' },
        { status: 400 }
      );
    }

    // Set up client with account credentials
    const myAccountId = AccountId.fromString(accountId);
    const myPrivateKey = PrivateKey.fromStringDer(privateKey);
    const adminKey = parsePrivateKey(adminPrivateKey);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(myAccountId, myPrivateKey);

    // Create the token delete transaction
    const txDeleteToken = await new TokenDeleteTransaction()
      .setTokenId(TokenId.fromString(tokenId))
      .freezeWith(client);

    // Sign with admin key
    const signedTx = await txDeleteToken.sign(adminKey);

    // Submit the transaction to a Hedera network
    const txResponse = await signedTx.execute(client);
    const receipt = await txResponse.getReceipt(client);

    const status = receipt.status;
    const transactionId = txResponse.transactionId.toString();

    const result = {
      status: status.toString(),
      transactionId,
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error deleting token:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete token' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
