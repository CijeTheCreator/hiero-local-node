import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  PrivateKey,
  ScheduleSignTransaction,
  ScheduleId,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../lib/hedera-client';

export async function POST(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const { signerAccountId, signerPrivateKey, scheduleId } = body;

    if (!signerAccountId || !signerPrivateKey) {
      return NextResponse.json(
        { error: 'signerAccountId and signerPrivateKey are required' },
        { status: 400 }
      );
    }

    if (!scheduleId) {
      return NextResponse.json(
        { error: 'scheduleId is required' },
        { status: 400 }
      );
    }

    // Set up client with signer credentials
    const signerAccount = AccountId.fromString(signerAccountId);
    const signerKey = PrivateKey.fromStringECDSA(signerPrivateKey);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(signerAccount, signerKey);

    // Create the schedule sign transaction
    const txSignSchedule = new ScheduleSignTransaction()
      .setScheduleId(ScheduleId.fromString(scheduleId));

    // Execute the schedule sign transaction
    const txResponse = await txSignSchedule.execute(client);
    const receipt = await txResponse.getReceipt(client);

    const status = receipt.status;
    const transactionId = txResponse.transactionId.toString();

    const result = {
      status: status.toString(),
      transactionId,
      signedScheduleId: scheduleId,
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error signing scheduled transaction:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to sign scheduled transaction' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
