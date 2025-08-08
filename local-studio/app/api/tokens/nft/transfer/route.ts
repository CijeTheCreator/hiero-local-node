import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  PrivateKey,
  TransferTransaction,
  TokenId,
  NftId,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../../lib/hedera-client';

export async function POST(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const { fromAccountId, fromPrivateKey, toAccountId, tokenId, serialNumber } = body;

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

    if (serialNumber === undefined || serialNumber < 1) {
      return NextResponse.json(
        { error: 'serialNumber is required and must be positive' },
        { status: 400 }
      );
    }

    // Set up client with sender account credentials
    const fromAccount = AccountId.fromString(fromAccountId);
    const fromKey = parsePrivateKey(fromPrivateKey);
    const toAccount = AccountId.fromString(toAccountId);
    const token = TokenId.fromString(tokenId);
    const nftId = new NftId(token, serialNumber);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(fromAccount, fromKey);

    // Create the NFT transfer transaction
    const txTransferNft = new TransferTransaction()
      .addNftTransfer(nftId, fromAccount, toAccount);

    // Submit the transaction to a Hedera network
    const txResponse = await txTransferNft.execute(client);
    const receipt = await txResponse.getReceipt(client);

    const status = receipt.status;
    const transactionId = txResponse.transactionId.toString();

    const result = {
      status: status.toString(),
      transactionId,
      tokenId,
      serialNumber,
      from: fromAccountId,
      to: toAccountId,
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error transferring NFT:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to transfer NFT' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
