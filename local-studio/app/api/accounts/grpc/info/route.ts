import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  PrivateKey,
  AccountInfoQuery,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../../lib/hedera-client';

export async function POST(request: NextRequest) {
  let client: Client | null = null;
  
  try {
    const body = await request.json();
    const { queryAccountId, operatorAccountId, operatorPrivateKey } = body;

    if (!queryAccountId) {
      return NextResponse.json(
        { error: 'queryAccountId is required' },
        { status: 400 }
      );
    }

    if (!operatorAccountId || !operatorPrivateKey) {
      return NextResponse.json(
        { error: 'Operator account credentials (operatorAccountId, operatorPrivateKey) are required' },
        { status: 400 }
      );
    }

    // Set up client with operator account credentials
    const myAccountId = AccountId.fromString(operatorAccountId);
    const myPrivateKey = PrivateKey.fromStringECDSA(operatorPrivateKey);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(myAccountId, myPrivateKey);

    // Create the account info query
    const accountInfoQuery = new AccountInfoQuery()
      .setAccountId(queryAccountId);

    // Submit the query to a Hedera network
    const accountInfoQueryResponse = await accountInfoQuery.execute(client);

    const result = {
      accountId: accountInfoQueryResponse.accountId.toString(),
      balance: accountInfoQueryResponse.balance.toString(),
      key: accountInfoQueryResponse.key.toString(),
      isDeleted: accountInfoQueryResponse.isDeleted,
      tokenRelationships: accountInfoQueryResponse.tokenRelationships,
      expirationTime: accountInfoQueryResponse.expirationTime?.toString(),
      autoRenewPeriod: accountInfoQueryResponse.autoRenewPeriod?.toString(),
      accountMemo: accountInfoQueryResponse.accountMemo,
      maxAutomaticTokenAssociations: accountInfoQueryResponse.maxAutomaticTokenAssociations,
      receiverSignatureRequired: accountInfoQueryResponse.receiverSignatureRequired,
      proxyAccountId: accountInfoQueryResponse.proxyAccountId?.toString(),
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error querying account info via gRPC:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to query account info' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}