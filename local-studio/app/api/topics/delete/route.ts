import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  PrivateKey,
  TopicDeleteTransaction,
  TopicId,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../lib/hedera-client';

export async function DELETE(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const { accountId, privateKey, topicId, adminPrivateKey } = body;

    if (!accountId || !privateKey) {
      return NextResponse.json(
        { error: 'accountId and privateKey are required' },
        { status: 400 }
      );
    }

    if (!topicId) {
      return NextResponse.json(
        { error: 'topicId is required' },
        { status: 400 }
      );
    }

    if (!adminPrivateKey) {
      return NextResponse.json(
        { error: 'adminPrivateKey is required for topic deletion' },
        { status: 400 }
      );
    }

    // Set up client with account credentials
    const myAccountId = AccountId.fromString(accountId);
    const myPrivateKey = PrivateKey.fromStringECDSA(privateKey);
    const adminKey = PrivateKey.fromStringECDSA(adminPrivateKey);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(myAccountId, myPrivateKey);

    // Create the topic delete transaction
    const txDeleteTopic = await new TopicDeleteTransaction()
      .setTopicId(TopicId.fromString(topicId))
      .freezeWith(client);

    // Sign with admin key
    const signedTx = await txDeleteTopic.sign(adminKey);

    // Submit the transaction to a Hedera network
    const txResponse = await signedTx.execute(client);
    const receipt = await txResponse.getReceipt(client);

    const status = receipt.status;
    const transactionId = txResponse.transactionId.toString();

    const result = {
      status: status.toString(),
      transactionId,
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error deleting topic:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete topic' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
