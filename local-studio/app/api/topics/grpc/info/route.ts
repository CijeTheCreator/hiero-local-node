import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  TopicInfoQuery,
  TopicId,
  Client,
  PrivateKey,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../../lib/hedera-client';
import { parsePrivateKey } from '../../../../lib/key-utils';

export async function POST(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const { topicId, accountId, privateKey } = body;

    if (!topicId) {
      return NextResponse.json(
        { error: 'topicId is required' },
        { status: 400 }
      );
    }

    if (!accountId || !privateKey) {
      return NextResponse.json(
        { error: 'Operator account credentials (accountId, privateKey) are required' },
        { status: 400 }
      );
    }

    // Set up client with operator account credentials
    const myAccountId = AccountId.fromString(accountId);
    const myPrivateKey = PrivateKey.fromStringDer(privateKey);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(myAccountId, myPrivateKey);

    // Create the topic info query
    const topicInfoQuery = new TopicInfoQuery()
      .setTopicId(TopicId.fromString(topicId));

    // Submit the query to a Hedera network
    const topicInfoQueryResponse = await topicInfoQuery.execute(client);

    const result = {
      topicId: topicInfoQueryResponse.topicId.toString(),
      runningHash: topicInfoQueryResponse.runningHash.toString(),
      sequenceNumber: topicInfoQueryResponse.sequenceNumber.toString(),
      adminKey: topicInfoQueryResponse.adminKey?.toString() || null,
      submitKey: topicInfoQueryResponse.submitKey?.toString() || null,
      topicMemo: topicInfoQueryResponse.topicMemo || '',
      autoRenewPeriod: topicInfoQueryResponse.autoRenewPeriod?.toString(),
      autoRenewAccountId: topicInfoQueryResponse.autoRenewAccountId?.toString() || null,
      expirationTime: topicInfoQueryResponse.expirationTime?.toString(),
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error querying topic info via gRPC:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to query topic info' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
