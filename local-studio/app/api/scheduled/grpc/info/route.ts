import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  PrivateKey,
  ScheduleInfoQuery,
  ScheduleId,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../../lib/hedera-client';

export async function POST(request: NextRequest) {
  let client: Client | null = null;
  
  try {
    const body = await request.json();
    const { operatorAccountId, operatorPrivateKey, scheduleId } = body;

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

    // Set up client with operator credentials
    const operatorAccount = AccountId.fromString(operatorAccountId);
    const operatorKey = PrivateKey.fromStringECDSA(operatorPrivateKey);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(operatorAccount, operatorKey);

    // Create and execute the schedule info query
    const scheduleInfoQuery = new ScheduleInfoQuery()
      .setScheduleId(ScheduleId.fromString(scheduleId));

    const scheduleInfo = await scheduleInfoQuery.execute(client);

    const result = {
      scheduleId: scheduleInfo.scheduleId.toString(),
      creatorAccountId: scheduleInfo.creatorAccountId?.toString(),
      payerAccountId: scheduleInfo.payerAccountId?.toString(),
      adminKey: scheduleInfo.adminKey?.toString(),
      memo: scheduleInfo.scheduleMemo,
      executed: scheduleInfo.executed,
      deleted: scheduleInfo.deleted,
      expirationTime: scheduleInfo.expirationTime?.toDate().toISOString(),
      signatories: scheduleInfo.signatories?.map(key => key.toString()) || [],
      scheduledTransactionId: scheduleInfo.scheduledTransactionId?.toString(),
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error querying scheduled transaction info:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to query scheduled transaction info' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}