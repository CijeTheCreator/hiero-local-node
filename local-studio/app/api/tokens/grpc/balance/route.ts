import { NextRequest, NextResponse } from 'next/server';
import {
  AccountId,
  AccountBalanceQuery,
  Client,
} from '@hashgraph/sdk';
import { createLocalClient } from '../../../../lib/hedera-client';
import { parsePrivateKey } from '../../../../lib/key-utils';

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
    const myPrivateKey = parsePrivateKey(operatorPrivateKey);

    // Configure for local node
    client = createLocalClient();
    client.setOperator(myAccountId, myPrivateKey);

    // Create the account balance query
    const accountBalanceQuery = new AccountBalanceQuery()
      .setAccountId(queryAccountId);

    // Submit the query to a Hedera network
    const accountBalance = await accountBalanceQuery.execute(client);

    const result = {
      hbars: accountBalance.hbars.toString(),
      tokens: Object.fromEntries(
        Array.from(accountBalance.tokens.entries()).map(([tokenId, balance]) => [
          tokenId.toString(),
          balance.toString()
        ])
      ),
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error querying token balances via gRPC:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to query token balances' },
      { status: 500 }
    );
  } finally {
    if (client) {
      client.close();
    }
  }
}