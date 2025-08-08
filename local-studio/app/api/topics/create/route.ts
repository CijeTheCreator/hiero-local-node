import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  PrivateKey,
  TopicCreateTransaction,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../lib/hedera-client';
import { parsePrivateKey } from '../../../lib/key-utils';

export async function POST(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const { accountId, privateKey, memo, adminKey, submitKey } = body;

    if (!accountId || !privateKey) {
      return NextResponse.json(
        { error: 'accountId and privateKey are required' },
        { status: 400 }
      );
    }

    // Set up client with account credentials
    const myAccountId = AccountId.fromString(accountId);
    const myPrivateKey = PrivateKey.fromStringDer(privateKey);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(myAccountId, myPrivateKey);

    // Create the topic creation transaction
    let txCreateTopic = new TopicCreateTransaction();

    // Add optional parameters
    if (memo) {
      txCreateTopic = txCreateTopic.setTopicMemo(memo);
    }

    if (adminKey) {
      const adminPrivateKey = parsePrivateKey(adminKey);
      txCreateTopic = txCreateTopic.setAdminKey(adminPrivateKey.publicKey);
    }

    if (submitKey) {
      const submitPrivateKey = parsePrivateKey(submitKey);
      txCreateTopic = txCreateTopic.setSubmitKey(submitPrivateKey.publicKey);
    }

    // Submit the transaction to a Hedera network
    const txResponse = await txCreateTopic.execute(client);
    const receipt = await txResponse.getReceipt(client);

    const status = receipt.status;
    const topicId = receipt.topicId;
    const transactionId = txResponse.transactionId.toString();

    const result = {
      status: status.toString(),
      transactionId,
      topicId: topicId?.toString(),
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error creating topic:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create topic' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
