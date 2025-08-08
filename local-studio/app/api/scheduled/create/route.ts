import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  PrivateKey,
  ScheduleCreateTransaction,
  TransferTransaction,
  Hbar,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../lib/hedera-client';

export async function POST(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const {
      operatorAccountId,
      operatorPrivateKey,
      scheduledTransaction,
      adminKey,
      memo
    } = body;

    if (!operatorAccountId || !operatorPrivateKey) {
      return NextResponse.json(
        { error: 'operatorAccountId and operatorPrivateKey are required' },
        { status: 400 }
      );
    }

    if (!scheduledTransaction) {
      return NextResponse.json(
        { error: 'scheduledTransaction is required' },
        { status: 400 }
      );
    }

    // Set up client with operator credentials
    const operatorAccount = AccountId.fromString(operatorAccountId);
    const operatorKey = PrivateKey.fromStringECDSA(operatorPrivateKey);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(operatorAccount, operatorKey);

    // Create the inner transaction based on the type
    let innerTransaction;

    if (scheduledTransaction.type === 'TRANSFER_HBAR') {
      const { fromAccountId, toAccountId, amount } = scheduledTransaction;

      if (!fromAccountId || !toAccountId || !amount) {
        return NextResponse.json(
          { error: 'fromAccountId, toAccountId, and amount are required for HBAR transfer' },
          { status: 400 }
        );
      }

      innerTransaction = new TransferTransaction()
        .addHbarTransfer(AccountId.fromString(fromAccountId), new Hbar(-amount))
        .addHbarTransfer(AccountId.fromString(toAccountId), new Hbar(amount));

    } else if (scheduledTransaction.type === 'TRANSFER_TOKEN') {
      const { tokenId, fromAccountId, toAccountId, amount } = scheduledTransaction;

      if (!tokenId || !fromAccountId || !toAccountId || !amount) {
        return NextResponse.json(
          { error: 'tokenId, fromAccountId, toAccountId, and amount are required for token transfer' },
          { status: 400 }
        );
      }

      innerTransaction = new TransferTransaction()
        .addTokenTransfer(tokenId, AccountId.fromString(fromAccountId), -amount)
        .addTokenTransfer(tokenId, AccountId.fromString(toAccountId), amount);

    } else {
      return NextResponse.json(
        { error: 'Unsupported scheduled transaction type. Supported types: TRANSFER_HBAR, TRANSFER_TOKEN' },
        { status: 400 }
      );
    }

    // Create the schedule create transaction
    let txCreateSchedule = new ScheduleCreateTransaction()
      .setScheduledTransaction(innerTransaction);

    // Add optional parameters
    if (memo) {
      txCreateSchedule = txCreateSchedule.setScheduleMemo(memo);
    }

    if (adminKey) {
      const adminPrivateKey = PrivateKey.fromStringECDSA(adminKey);
      txCreateSchedule = txCreateSchedule.setAdminKey(adminPrivateKey.publicKey);
    }

    // Execute the schedule create transaction
    const txResponse = await txCreateSchedule.execute(client);
    const receipt = await txResponse.getReceipt(client);

    const status = receipt.status;
    const scheduleId = receipt.scheduleId;
    const transactionId = txResponse.transactionId.toString();

    const result = {
      status: status.toString(),
      transactionId,
      scheduleId: scheduleId?.toString(),
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error creating scheduled transaction:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create scheduled transaction' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
