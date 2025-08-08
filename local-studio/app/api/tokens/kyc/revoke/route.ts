import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  PrivateKey,
  TokenRevokeKycTransaction,
  TokenId,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../../lib/hedera-client';

export async function POST(request: NextRequest) {
  let client: Client | null = null;

  try {
    const body = await request.json();
    const { operatorAccountId, operatorPrivateKey, tokenId, accountIdForKyc, kycPrivateKey } = body;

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

    if (!accountIdForKyc) {
      return NextResponse.json(
        { error: 'accountIdForKyc is required' },
        { status: 400 }
      );
    }

    if (!kycPrivateKey) {
      return NextResponse.json(
        { error: 'kycPrivateKey is required for KYC operations' },
        { status: 400 }
      );
    }

    // Set up client with operator credentials
    const operatorAccount = AccountId.fromString(operatorAccountId);
    const operatorKey = parsePrivateKey(operatorPrivateKey);
    const kycKey = parsePrivateKey(kycPrivateKey);
    const accountForKyc = AccountId.fromString(accountIdForKyc);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(operatorAccount, operatorKey);

    // Create the revoke KYC transaction
    const txRevokeKyc = await new TokenRevokeKycTransaction()
      .setTokenId(TokenId.fromString(tokenId))
      .setAccountId(accountForKyc)
      .freezeWith(client);

    // Sign with KYC key
    const signedTx = await txRevokeKyc.sign(kycKey);

    // Submit the transaction to a Hedera network
    const txResponse = await signedTx.execute(client);
    const receipt = await txResponse.getReceipt(client);

    const status = receipt.status;
    const transactionId = txResponse.transactionId.toString();

    const result = {
      status: status.toString(),
      transactionId,
      kycRevokedAccount: accountIdForKyc,
      tokenId,
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error revoking KYC:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to revoke KYC' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}
