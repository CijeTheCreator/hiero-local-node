import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  TokenWipeTransaction,
  TokenId,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../lib/hedera-client';
import { parsePrivateKey } from '../../../lib/key-utils';

export async function POST(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const { operatorAccountId, operatorPrivateKey, tokenId, accountIdToWipe, amount, serialNumbers, wipePrivateKey } = body;

    if (!operatorAccountId || !operatorPrivateKey) {
      return NextResponse.json(
        { error: 'operatorAccountId and operatorPrivateKey are required' },
        { status: 400 }
      );
    }

    if (!tokenId) {
      return NextResponse.json(
        { error: 'tokenId is required' },
        { status: 400 }
      );
    }

    if (!accountIdToWipe) {
      return NextResponse.json(
        { error: 'accountIdToWipe is required' },
        { status: 400 }
      );
    }

    if (!wipePrivateKey) {
      return NextResponse.json(
        { error: 'wipePrivateKey is required for wipe operations' },
        { status: 400 }
      );
    }

    if (!amount && !serialNumbers) {
      return NextResponse.json(
        { error: 'Either amount (for fungible tokens) or serialNumbers (for NFTs) must be provided' },
        { status: 400 }
      );
    }

    // Set up client with operator credentials
    const operatorAccount = AccountId.fromString(operatorAccountId);
    const operatorKey = parsePrivateKey(operatorPrivateKey);
    const wipeKey = parsePrivateKey(wipePrivateKey);
    const accountToWipe = AccountId.fromString(accountIdToWipe);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(operatorAccount, operatorKey);

    // Create the wipe transaction
    let txWipe = new TokenWipeTransaction()
      .setTokenId(TokenId.fromString(tokenId))
      .setAccountId(accountToWipe);

    // Set amount for fungible tokens or serial numbers for NFTs
    if (amount !== undefined) {
      txWipe = txWipe.setAmount(amount);
    }

    if (serialNumbers && Array.isArray(serialNumbers)) {
      txWipe = txWipe.setSerialNumbers(serialNumbers);
    }

    const frozenTx = await txWipe.freezeWith(client);

    // Sign with wipe key
    const signedTx = await frozenTx.sign(wipeKey);

    // Submit the transaction to a Hedera network
    const txResponse = await signedTx.execute(client);
    const receipt = await txResponse.getReceipt(client);

    const status = receipt.status;
    const transactionId = txResponse.transactionId.toString();

    const result = {
      status: status.toString(),
      transactionId,
      wipedAccount: accountIdToWipe,
      tokenId,
      amount: amount || null,
      serialNumbers: serialNumbers || null,
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error wiping tokens from account:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to wipe tokens' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
