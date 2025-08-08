import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  TransferTransaction,
  TokenId,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../lib/hedera-client';
import { parsePrivateKey } from '../../../lib/key-utils';

export async function POST(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const { fromAccountId, fromPrivateKey, toAccountId, tokenId, amount } = body;

    if (!fromAccountId || !fromPrivateKey) {
      return NextResponse.json(
        { error: 'fromAccountId and fromPrivateKey are required' },
        { status: 400 }
      );
    }

    if (!toAccountId) {
      return NextResponse.json(
        { error: 'toAccountId is required' },
        { status: 400 }
      );
    }

    if (!tokenId) {
      return NextResponse.json(
        { error: 'tokenId is required' },
        { status: 400 }
      );
    }

    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: 'amount must be a positive number' },
        { status: 400 }
      );
    }

    // Set up client with sender account credentials
    const fromAccount = AccountId.fromString(fromAccountId);
    const fromKey = parsePrivateKey(fromPrivateKey);
    const toAccount = AccountId.fromString(toAccountId);
    const token = TokenId.fromString(tokenId);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(fromAccount, fromKey);

    // Create the token transfer transaction
    const txTransferToken = new TransferTransaction()
      .addTokenTransfer(token, fromAccount, -amount)
      .addTokenTransfer(token, toAccount, amount);

    // Submit the transaction to a Hedera network
    const txResponse = await txTransferToken.execute(client);
    const receipt = await txResponse.getReceipt(client);

    const status = receipt.status;
    const transactionId = txResponse.transactionId.toString();

    const result = {
      status: status.toString(),
      transactionId,
      transferredAmount: amount,
      from: fromAccountId,
      to: toAccountId,
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error transferring token:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to transfer token' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
