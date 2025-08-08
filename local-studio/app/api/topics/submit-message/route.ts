import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  PrivateKey,
  TopicMessageSubmitTransaction,
  TopicId,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../lib/hedera-client';

export async function POST(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const { accountId, privateKey, topicId, message, submitPrivateKey } = body;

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

    if (!message) {
      return NextResponse.json(
        { error: 'message is required' },
        { status: 400 }
      );
    }

    // Set up client with account credentials
    const myAccountId = AccountId.fromString(accountId);
    const myPrivateKey = PrivateKey.fromStringECDSA(privateKey);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(myAccountId, myPrivateKey);

    // Create the message submit transaction
    const txSubmitMessage = new TopicMessageSubmitTransaction()
      .setTopicId(TopicId.fromString(topicId))
      .setMessage(message);

    // If topic has a submit key, sign with it
    if (submitPrivateKey) {
      const submitKey = PrivateKey.fromStringECDSA(submitPrivateKey);
      const frozenTx = await txSubmitMessage.freezeWith(client);
      const signedTx = await frozenTx.sign(submitKey);

      // Submit the transaction to a Hedera network
      const txResponse = await signedTx.execute(client);
      const receipt = await txResponse.getReceipt(client);

      const status = receipt.status;
      const transactionId = txResponse.transactionId.toString();

      const result = {
        status: status.toString(),
        transactionId,
        message,
      };

      return NextResponse.json(result);
    } else {
      // Submit without additional signing (topic has no submit key)
      const txResponse = await txSubmitMessage.execute(client);
      const receipt = await txResponse.getReceipt(client);

      const status = receipt.status;
      const transactionId = txResponse.transactionId.toString();

      const result = {
        status: status.toString(),
        transactionId,
        message,
      };

      return NextResponse.json(result);
    }

  } catch (error) {
    console.error('Error submitting message to topic:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to submit message' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
