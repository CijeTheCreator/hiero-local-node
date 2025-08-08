import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  TokenDissociateTransaction,
  TokenId,
  Client,
  PrivateKey,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../lib/hedera-client';
import { parsePrivateKey } from '../../../lib/key-utils';

export async function POST(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const { accountId, privateKey, tokenIds } = body;

    if (!accountId || !privateKey) {
      return NextResponse.json(
        { error: 'accountId and privateKey are required' },
        { status: 400 }
      );
    }

    if (!tokenIds || !Array.isArray(tokenIds) || tokenIds.length === 0) {
      return NextResponse.json(
        { error: 'tokenIds must be a non-empty array' },
        { status: 400 }
      );
    }

    // Set up client with account credentials
    const myAccountId = AccountId.fromString(accountId);
    const myPrivateKey = PrivateKey.fromStringDer(privateKey);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(myAccountId, myPrivateKey);

    // Convert tokenIds to TokenId objects
    const tokens = tokenIds.map(id => TokenId.fromString(id));

    // Dissociate tokens from the account
    const txTokenDissociate = await new TokenDissociateTransaction()
      .setAccountId(myAccountId)
      .setTokenIds(tokens)
      .freezeWith(client);

    // Sign with the private key of the account being dissociated
    const signedTx = await txTokenDissociate.sign(myPrivateKey);

    // Submit the transaction to a Hedera network
    const txResponse = await signedTx.execute(client);
    const receipt = await txResponse.getReceipt(client);

    const status = receipt.status;
    const transactionId = txResponse.transactionId.toString();

    const result = {
      status: status.toString(),
      transactionId,
      dissociatedTokens: tokenIds,
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error dissociating tokens:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to dissociate tokens' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
