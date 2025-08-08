import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  PrivateKey,
  ScheduleDeleteTransaction,
  ScheduleId,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../lib/hedera-client';

export async function DELETE(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const { operatorAccountId, operatorPrivateKey, scheduleId, adminPrivateKey } = body;

    if (!operatorAccountId || !operatorPrivateKey) {
      return NextResponse.json(
        { error: 'operatorAccountId and operatorPrivateKey are required' },
        { status: 400 }
      );
    }

    if (!scheduleId) {
      return NextResponse.json(
        { error: 'scheduleId is required' },
        { status: 400 }
      );
    }

    if (!adminPrivateKey) {
      return NextResponse.json(
        { error: 'adminPrivateKey is required for deleting scheduled transactions' },
        { status: 400 }
      );
    }

    // Set up client with operator credentials
    const operatorAccount = AccountId.fromString(operatorAccountId);
    const operatorKey = PrivateKey.fromStringECDSA(operatorPrivateKey);
    const adminKey = PrivateKey.fromStringECDSA(adminPrivateKey);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(operatorAccount, operatorKey);

    // Create the schedule delete transaction
    const txDeleteSchedule = await new ScheduleDeleteTransaction()
      .setScheduleId(ScheduleId.fromString(scheduleId))
      .freezeWith(client);

    // Sign with admin key
    const signedTx = await txDeleteSchedule.sign(adminKey);

    // Execute the schedule delete transaction
    const txResponse = await signedTx.execute(client);
    const receipt = await txResponse.getReceipt(client);

    const status = receipt.status;
    const transactionId = txResponse.transactionId.toString();

    const result = {
      status: status.toString(),
      transactionId,
      deletedScheduleId: scheduleId,
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error deleting scheduled transaction:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete scheduled transaction' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
