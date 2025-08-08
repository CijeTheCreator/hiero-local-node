import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  PrivateKey,
  TransferTransaction,
  Hbar,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../lib/hedera-client';

export async function POST(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const { fromAccountId, toAccountId, amount, privateKey } = body;

    if (!fromAccountId || !privateKey) {
      return NextResponse.json(
        { error: 'fromAccountId and privateKey are required' },
        { status: 400 }
      );
    }

    if (!toAccountId) {
      return NextResponse.json(
        { error: 'toAccountId is required' },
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
    const myAccountId = AccountId.fromString(fromAccountId);
    const myPrivateKey = PrivateKey.fromStringDer(privateKey);
    const receiverAccountId = AccountId.fromString(toAccountId);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(myAccountId, myPrivateKey);

    // Create a transaction to transfer HBAR
    const txTransfer = new TransferTransaction()
      .addHbarTransfer(myAccountId, new Hbar(-amount))
      .addHbarTransfer(receiverAccountId, new Hbar(amount));

    // Submit the transaction to a Hedera network
    const txTransferResponse = await txTransfer.execute(client);
    const receiptTransferTx = await txTransferResponse.getReceipt(client);

    const statusTransferTx = receiptTransferTx.status;
    const txIdTransfer = txTransferResponse.transactionId.toString();

    const result = {
      status: statusTransferTx.toString(),
      transactionId: txIdTransfer,
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error transferring HBAR:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to transfer HBAR' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
