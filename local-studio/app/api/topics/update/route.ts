import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  PrivateKey,
  TopicUpdateTransaction,
  TopicId,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../lib/hedera-client';

export async function POST(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const { accountId, privateKey, topicId, adminPrivateKey, memo, newAdminKey, newSubmitKey } = body;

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
        { error: 'adminPrivateKey is required for topic updates' },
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

    // Create the topic update transaction
    let txUpdateTopic = new TopicUpdateTransaction()
      .setTopicId(TopicId.fromString(topicId));

    // Add optional updates
    if (memo !== undefined) {
      txUpdateTopic = txUpdateTopic.setTopicMemo(memo);
    }

    if (newAdminKey) {
      const newAdminPrivateKey = PrivateKey.fromStringECDSA(newAdminKey);
      txUpdateTopic = txUpdateTopic.setAdminKey(newAdminPrivateKey.publicKey);
    }

    if (newSubmitKey) {
      const newSubmitPrivateKey = PrivateKey.fromStringECDSA(newSubmitKey);
      txUpdateTopic = txUpdateTopic.setSubmitKey(newSubmitPrivateKey.publicKey);
    } else {
      // Generate a new submit key if none provided
      const generateSubmitKey = PrivateKey.generateECDSA();
      txUpdateTopic = txUpdateTopic.setSubmitKey(generateSubmitKey.publicKey);
    }

    // Freeze the transaction and sign with admin key
    const frozenTx = await txUpdateTopic.freezeWith(client);
    const signedTx = await frozenTx.sign(adminKey);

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
    console.error('Error updating topic:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update topic' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
